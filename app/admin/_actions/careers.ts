"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { APPLICATION_STATUSES, JOB_STATUSES, JOB_TYPES, WORK_MODES } from "@/lib/careers-shared";
import { exec, isDuplicateError, isMissingTableError, queryOne } from "@/lib/db";
import { slugify } from "@/lib/slug";
import { isUuid } from "./validation";

type Result = { ok: boolean; error?: string };
export type JobFormState = { error: string; values: Record<string, string> } | undefined;

const LIMITS = { title: 150, department: 100, location: 120, job_type: 30, work_mode: 20, experience: 80, salary: 80, summary: 300, description: 8000, requirements: 8000, status: 10 };
const FIELDS = Object.keys(LIMITS) as (keyof typeof LIMITS)[];

export async function saveJob(_prev: JobFormState, form: FormData): Promise<JobFormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "").trim().slice(0, LIMITS[f])])) as Record<keyof typeof LIMITS, string>;
  const fail = (error: string) => ({ error, values });

  if (!values.title || !values.location || !values.summary || !values.description) return fail("Title, location, short summary and description are required.");
  if (!JOB_TYPES.includes(values.job_type) || !WORK_MODES.includes(values.work_mode) || !JOB_STATUSES.some(([s]) => s === values.status)) return fail("Invalid option selected.");
  if (id && !isUuid(id)) return fail("Invalid job id.");

  const row = FIELDS.map((f) => values[f]);
  try {
    if (id) {
      await exec(`UPDATE jobs SET ${FIELDS.map((f) => `${f} = ?`).join(", ")}, updated_at = ? WHERE id = ?`, [...row, new Date(), id]);
    } else {
      const base = slugify(values.title) || "job";
      const taken = await queryOne("SELECT id FROM jobs WHERE slug = ?", [base]);
      const newId = randomUUID();
      const slug = taken ? `${base}-${newId.slice(0, 6)}` : base;
      const now = new Date();
      await exec(
        `INSERT INTO jobs (id, slug, ${FIELDS.join(", ")}, created_at, updated_at) VALUES (?, ?, ${FIELDS.map(() => "?").join(", ")}, ?, ?)`,
        [newId, slug, ...row, now, now],
      );
    }
  } catch (err) {
    console.error("[admin saveJob]", err);
    if (isMissingTableError(err)) return fail("The careers tables do not exist yet. Run database/migrate-careers.sql (or migrate-careers-postgres.sql) on your database.");
    return fail(isDuplicateError(err) ? "A job with this address already exists. Change the title slightly." : "Could not save the job. Please try again.");
  }

  revalidatePath("/admin/jobs", "layout");
  redirect("/admin/jobs/");
}

async function remove(table: "jobs" | "job_applications", id: string, path: string): Promise<Result> {
  await requireAdmin();
  if (!isUuid(id)) return { ok: false, error: "Invalid id." };
  try {
    await exec(`DELETE FROM ${table} WHERE id = ?`, [id]);
  } catch (err) {
    console.error(`[admin delete ${table}]`, err);
    return { ok: false, error: "Could not delete. Please try again." };
  }
  revalidatePath(path, "layout");
  return { ok: true };
}

export async function deleteJob(id: string): Promise<Result> {
  return remove("jobs", id, "/admin/jobs");
}

export async function deleteApplication(id: string): Promise<Result> {
  return remove("job_applications", id, "/admin/applications");
}

export async function setApplicationStatus(form: FormData): Promise<void> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!isUuid(id) || !(APPLICATION_STATUSES as readonly string[]).includes(status)) return;
  await exec("UPDATE job_applications SET status = ? WHERE id = ?", [status, id]);
  revalidatePath("/admin/applications", "layout");
}
