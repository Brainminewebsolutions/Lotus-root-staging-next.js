import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { Job } from "@/lib/careers-shared";
import { queryOne } from "@/lib/db";
import { isUuid } from "../../../_actions/validation";
import styles from "../../../admin.module.css";
import DeleteButton from "../DeleteButton";
import JobForm from "../JobForm";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const job = await queryOne<Job>("SELECT * FROM jobs WHERE id = ?", [id]);
  if (!job) notFound();
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Edit job</h1>
        <div className={styles.row}>
          <Link href="/admin/jobs/" className={styles.button}>← All jobs</Link>
          <DeleteButton kind="job" id={job.id} name={job.title} redirectTo="/admin/jobs/" />
        </div>
      </div>
      <JobForm job={job} />
    </>
  );
}
