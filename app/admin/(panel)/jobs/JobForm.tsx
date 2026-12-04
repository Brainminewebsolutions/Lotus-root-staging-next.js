"use client";

import { useActionState } from "react";
import { JOB_STATUSES, JOB_TYPES, WORK_MODES, type Job } from "@/lib/careers-shared";
import { saveJob } from "../../_actions/careers";
import styles from "../../admin.module.css";
import { useLoadingToast } from "../LoadingToast";

export default function JobForm({ job }: { job?: Job }) {
  const [state, action, pending] = useActionState(saveJob, undefined);
  useLoadingToast(pending, "Saving job…");
  const v = (key: keyof Job, fallback = "") => state?.values[key] ?? (job?.[key] as string | undefined) ?? fallback;

  const input = (name: keyof Job, label: string, max: number, placeholder: string, required = false) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}{required ? " *" : ""}</span>
      <input name={name} className={styles.input} maxLength={max} required={required} placeholder={placeholder} defaultValue={v(name)} />
    </label>
  );
  const select = (name: keyof Job, label: string, options: (readonly [string, string])[], fallback: string) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select key={v(name, fallback)} name={name} className={styles.select} defaultValue={v(name, fallback)}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const area = (name: keyof Job, label: string, rows: number, placeholder: string, required = false) => (
    <label className={styles.field}>
      <span className={styles.label}>{label}{required ? " *" : ""} <span className={styles.hint}>start a line with - for a bullet</span></span>
      <textarea name={name} className={styles.textarea} rows={rows} maxLength={8000} required={required} placeholder={placeholder} defaultValue={v(name)} />
    </label>
  );
  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 } as const;

  return (
    <form action={action} className={styles.card}>
      {state?.error && <p className={styles.error}>{state.error}</p>}
      <input type="hidden" name="id" value={job?.id ?? ""} />
      <div style={grid}>
        {input("title", "Job title", 150, "BIM Modeller", true)}
        {input("location", "Location", 120, "London, UK", true)}
        {input("department", "Department", 100, "Digital Engineering")}
      </div>
      <div style={grid}>
        {select("job_type", "Employment type", JOB_TYPES.map((t) => [t, t] as const), "Full-time")}
        {select("work_mode", "Work mode", WORK_MODES.map((t) => [t, t] as const), "On-site")}
        {select("status", "Status", [...JOB_STATUSES], "open")}
      </div>
      <div style={grid}>
        {input("experience", "Experience", 80, "2-4 years")}
        {input("salary", "Salary (optional)", 80, "Competitive")}
      </div>
      {input("summary", "Short summary (shown in the job list)", 300, "One or two sentences about the role", true)}
      {area("description", "Job description", 9, "What the role involves…", true)}
      {area("requirements", "Requirements", 7, "- Revit experience\n- Good communication")}
      <button type="submit" className={styles.buttonPrimary} disabled={pending}>
        {pending ? "Saving…" : job ? "Save changes" : "Add job"}
      </button>
    </form>
  );
}
