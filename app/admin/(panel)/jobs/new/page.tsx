import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import styles from "../../../admin.module.css";
import JobForm from "../JobForm";

export default async function NewJobPage() {
  await requireAdmin();
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Add job</h1>
        <Link href="/admin/jobs/" className={styles.button}>← All jobs</Link>
      </div>
      <JobForm />
    </>
  );
}
