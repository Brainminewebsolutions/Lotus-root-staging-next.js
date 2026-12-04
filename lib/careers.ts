import "server-only";
import { query, queryOne } from "./db";
import type { Job } from "./careers-shared";

export const getOpenJobs = () => query<Job>("SELECT * FROM jobs WHERE status = 'open' ORDER BY created_at DESC");

export const getOpenJob = (slug: string) => queryOne<Job>("SELECT * FROM jobs WHERE slug = ? AND status = 'open'", [slug]);

// Identify a resume by its first bytes; the browser-supplied type is not trusted.
export function sniffResume(bytes: Uint8Array, filename: string): string | null {
  const ext = filename.toLowerCase().split(".").pop();
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (ext === "pdf" && starts(0x25, 0x50, 0x44, 0x46)) return "application/pdf";
  if (ext === "docx" && starts(0x50, 0x4b, 0x03, 0x04)) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === "doc" && starts(0xd0, 0xcf, 0x11, 0xe0)) return "application/msword";
  return null;
}
