import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { APPLICATION_STATUSES } from "@/lib/careers-shared";
import { queryOne, toIso } from "@/lib/db";
import { setApplicationStatus } from "../../../_actions/careers";
import { isUuid } from "../../../_actions/validation";
import styles from "../../../admin.module.css";
import DeleteButton from "../../jobs/DeleteButton";

type Row = {
  id: string; created_at: string; job_title: string; name: string; email: string; phone: string; location: string;
  profile_url: string; cover_letter: string; resume_name: string; resume_size: number; status: string; ip: string;
};

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const a = await queryOne<Row>(
    "SELECT id, created_at, job_title, name, email, phone, location, profile_url, cover_letter, resume_name, resume_size, status, ip FROM job_applications WHERE id = ?",
    [id],
  );
  if (!a) notFound();

  const resume = `/admin/applications/${a.id}/resume`;
  const rows: [string, React.ReactNode][] = [
    ["Received", new Date(toIso(a.created_at) ?? "").toLocaleString("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })],
    ["Job", a.job_title],
    ["Name", a.name],
    ["Email", <a key="e" href={`mailto:${a.email}`}>{a.email}</a>],
    ["Phone", <a key="p" href={`tel:${a.phone.replace(/[^0-9+]/g, "")}`}>{a.phone}</a>],
    ["Location", a.location || "—"],
    ["Profile link", /^https?:\/\//i.test(a.profile_url) ? <a key="u" href={a.profile_url} target="_blank" rel="noopener noreferrer">{a.profile_url}</a> : "—"],
    ["Resume", <a key="r" href={resume}>{a.resume_name} ({Math.ceil(Number(a.resume_size) / 1024)} KB)</a>],
    ["Cover letter", a.cover_letter || "—"],
    ["IP address", a.ip || "—"],
  ];

  return (
    <>
      <div className={styles.pageHeader}>
        <h1>{a.name}</h1>
        <div className={styles.row}>
          <Link href="/admin/applications/" className={styles.button}>← All applications</Link>
          <a href={resume} className={styles.buttonPrimary}>Download resume</a>
          <DeleteButton kind="application" id={a.id} name={a.name} redirectTo="/admin/applications/" />
        </div>
      </div>
      <form action={setApplicationStatus} className={styles.card} style={{ marginBottom: 16 }}>
        <input type="hidden" name="id" value={a.id} />
        <div className={styles.row}>
          <label className={styles.label} htmlFor="status">Status</label>
          <select key={a.status} id="status" name="status" defaultValue={a.status} className={styles.select} style={{ width: 200 }}>
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="submit" className={styles.buttonPrimary}>Update</button>
        </div>
      </form>
      <div className={styles.card}>
        <dl className={styles.detailGrid} style={{ margin: 0 }}>
          {rows.map(([label, value]) => (
            <div key={label} style={{ display: "contents" }}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
