import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sniffResume } from "@/lib/careers";
import { MAX_RESUME_BYTES } from "@/lib/careers-shared";
import { count, exec, queryOne } from "@/lib/db";

// Job applications from /careers. Stored in "job_applications" (Admin -> Applications).
// The resume is kept in the database and is only downloadable by a signed-in admin.
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("Cross-site request refused.", 403);
  if (Number(request.headers.get("content-length")) > MAX_RESUME_BYTES + 100_000) return fail("The resume must be 4 MB or smaller.", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Could not read the form.");
  }
  if (form.get("_honey")) return NextResponse.json({ ok: true }); // bot trap field

  const text = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const name = text("name", 150);
  const email = text("email", 190);
  const phone = text("phone", 40);
  const location = text("location", 120);
  const profile = text("profile_url", 300);
  const letter = text("cover_letter", 3000);
  const jobId = text("job_id", 36);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) return fail("Please enter your name, a valid email and a phone number.");
  if (profile && !/^https?:\/\//i.test(profile)) return fail("The profile link must start with http:// or https://.");

  const file = form.get("resume");
  if (!(file instanceof File) || file.size === 0) return fail("Please attach your resume.");
  if (file.size > MAX_RESUME_BYTES) return fail("The resume must be 4 MB or smaller.", 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffResume(bytes, file.name);
  if (!mime) return fail("The resume must be a PDF, DOC or DOCX file.", 415);

  const ip = (request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "").slice(0, 64);

  try {
    if (ip && (await count("SELECT COUNT(*) AS n FROM job_applications WHERE ip = ? AND created_at >= ?", [ip, new Date(Date.now() - 3_600_000)])) >= 5) {
      return fail("Too many applications from this connection. Please try again later.", 429);
    }
    let jobTitle = "General application";
    if (jobId) {
      const job = await queryOne<{ title: string }>("SELECT title FROM jobs WHERE id = ? AND status = 'open'", [jobId]);
      if (!job) return fail("This position is no longer open.", 409);
      jobTitle = job.title;
    }
    await exec(
      `INSERT INTO job_applications (id, created_at, job_id, job_title, name, email, phone, location, profile_url, cover_letter, resume_name, resume_mime, resume_size, resume_data, status, ip)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      [randomUUID(), new Date(), jobId || null, jobTitle, name, email, phone, location, profile, letter, file.name.slice(-200), mime, bytes.length, Buffer.from(bytes), ip],
    );
  } catch (err) {
    console.error("[api/careers/apply]", err);
    return fail("We could not save your application. Please try again shortly.", 503);
  }
  return NextResponse.json({ ok: true });
}
