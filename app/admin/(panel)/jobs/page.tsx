import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import type { Job } from "@/lib/careers-shared";
import { query } from "@/lib/db";
import styles from "../../admin.module.css";
import DeleteButton from "./DeleteButton";
import { loadError } from "./loadError";

type Row = Job & { applications: number | string };

export default async function JobsPage() {
  await requireAdmin();
  let jobs: Row[] = [];
  let error = "";
  try {
    jobs = await query<Row>(
      `SELECT j.id, j.slug, j.title, j.department, j.location, j.job_type, j.status,
              (SELECT COUNT(*) FROM job_applications a WHERE a.job_id = j.id) AS applications
         FROM jobs j ORDER BY j.created_at DESC`,
    );
  } catch (err) {
    error = loadError(err);
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Job listings</h1>
        <Link href="/admin/jobs/new/" className={styles.buttonPrimary}>Add job</Link>
      </div>
      <p className={styles.pageIntro}>Jobs with status &ldquo;open&rdquo; appear on the website Careers page straight away.</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.tableStack}`}>
          <thead>
            <tr><th>Title</th><th>Location</th><th>Type</th><th>Status</th><th>Applications</th><th><span className={styles.srOnly}>Actions</span></th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td data-label="Title">
                  <Link href={`/admin/jobs/${job.id}/`} className={styles.cellTitle}>{job.title}</Link>
                  {job.department && <div className={styles.cellSub}>{job.department}</div>}
                </td>
                <td data-label="Location">{job.location}</td>
                <td data-label="Type">{job.job_type}</td>
                <td data-label="Status">
                  <span className={`${styles.badge} ${job.status === "open" ? styles.badgePublished : styles.badgeDraft}`}>{job.status}</span>
                </td>
                <td data-label="Applications">
                  <Link href={`/admin/applications/?job=${job.id}`} className={styles.cellLink}>{Number(job.applications)}</Link>
                </td>
                <td>
                  <div className={styles.row} style={{ gap: 2, flexWrap: "nowrap" }}>
                    {job.status === "open" && <a href={`/careers/${job.slug}`} target="_blank" rel="noopener" className={styles.buttonLink}>View</a>}
                    <Link href={`/admin/jobs/${job.id}/`} className={styles.buttonLink}>Edit</Link>
                    <DeleteButton kind="job" id={job.id} name={job.title} />
                  </div>
                </td>
              </tr>
            ))}
            {!error && jobs.length === 0 && <tr><td colSpan={6} className={styles.emptyCell}>No jobs yet. Click &ldquo;Add job&rdquo; to create the first one.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
