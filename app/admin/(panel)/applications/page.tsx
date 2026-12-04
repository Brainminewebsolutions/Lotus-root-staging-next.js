import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { APPLICATION_STATUSES } from "@/lib/careers-shared";
import { count, query, toIso } from "@/lib/db";
import { isUuid } from "../../_actions/validation";
import styles from "../../admin.module.css";
import DeleteButton from "../jobs/DeleteButton";
import { loadError } from "../jobs/loadError";
import Pagination, { PAGE_SIZE, pageParam } from "../Pagination";

type Search = { q?: string; status?: string; job?: string; page?: string };
type Row = { id: string; created_at: string; job_title: string; name: string; email: string; phone: string; status: string };

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const status = (APPLICATION_STATUSES as readonly string[]).includes(params.status ?? "") ? params.status! : "";
  const job = isUuid(params.job) ? params.job! : "";
  const page = pageParam(params.page);

  const where: string[] = [];
  const args: string[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    where.push("(name LIKE ? OR email LIKE ? OR phone LIKE ? OR job_title LIKE ?)");
    args.push(like, like, like, like);
  }
  if (status) { where.push("status = ?"); args.push(status); }
  if (job) { where.push("job_id = ?"); args.push(job); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  let rows: Row[] = [];
  let total = 0;
  let error = "";
  try {
    rows = await query<Row>(
      `SELECT id, created_at, job_title, name, email, phone, status FROM job_applications ${clause} ORDER BY created_at DESC, id ASC LIMIT ? OFFSET ?`,
      [...args, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    );
    total = await count(`SELECT COUNT(*) AS n FROM job_applications ${clause}`, args);
  } catch (err) {
    error = loadError(err);
  }

  const filtered = Boolean(q || status || job);
  const pageHref = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (job) sp.set("job", job);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return `/admin/applications/${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <div className={styles.pageHeader}><h1>Job applications</h1></div>
      <p className={styles.pageIntro}>Applications sent from the Careers page, newest first.</p>
      <div className={styles.card} style={{ marginBottom: 16 }}>
        <form className={styles.filterGrid} action="/admin/applications/">
          <label className={styles.field}>
            <span className={styles.label}>Search</span>
            <input name="q" type="search" defaultValue={q} placeholder="Name, email, phone or job" className={styles.input} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Status</span>
            <select name="status" defaultValue={status} className={styles.select}>
              <option value="">All</option>
              {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {job && <input type="hidden" name="job" value={job} />}
          <div className={styles.row} style={{ flexWrap: "nowrap" }}>
            <button className={styles.buttonPrimary} type="submit">Filter</button>
            {filtered && <Link href="/admin/applications/" className={styles.button}>Clear</Link>}
          </div>
        </form>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.tableStack}`}>
          <thead>
            <tr><th>Applicant</th><th>Contact</th><th>Job</th><th>Status</th><th>Received</th><th><span className={styles.srOnly}>Actions</span></th></tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td data-label="Applicant"><Link href={`/admin/applications/${a.id}/`} className={styles.cellTitle}>{a.name}</Link></td>
                <td data-label="Contact">
                  <div style={{ minWidth: 0 }}>
                    <div><a href={`mailto:${a.email}`} className={styles.cellLink}>{a.email}</a></div>
                    <div>{a.phone}</div>
                  </div>
                </td>
                <td data-label="Job">{a.job_title}</td>
                <td data-label="Status"><span className={`${styles.badge} ${a.status === "new" ? styles.badgeAdmin : a.status === "rejected" ? styles.badgeFailed : styles.badgePublished}`}>{a.status}</span></td>
                <td data-label="Received" className={`${styles.muted} ${styles.nowrap}`}>
                  {new Date(toIso(a.created_at) ?? "").toLocaleString("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}
                </td>
                <td>
                  <div className={styles.row} style={{ gap: 2, flexWrap: "nowrap" }}>
                    <Link href={`/admin/applications/${a.id}/`} className={styles.buttonLink}>View</Link>
                    <a href={`/admin/applications/${a.id}/resume`} className={styles.buttonLink}>Resume</a>
                    <DeleteButton kind="application" id={a.id} name={a.name} />
                  </div>
                </td>
              </tr>
            ))}
            {!error && rows.length === 0 && <tr><td colSpan={6} className={styles.emptyCell}>{filtered ? "No applications match these filters." : "No applications yet."}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} total={total} noun={["application", "applications"]} hrefFor={pageHref} />
    </>
  );
}
