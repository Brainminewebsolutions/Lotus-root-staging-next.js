// Types and limits shared by the website, the admin and the application API (safe in the browser).
export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
export const WORK_MODES = ["On-site", "Hybrid", "Remote"];
export const JOB_STATUSES = [
  ["open", "Open (visible on website)"],
  ["draft", "Draft (hidden)"],
  ["closed", "Closed (hidden)"],
] as const;
export const APPLICATION_STATUSES = ["new", "reviewing", "shortlisted", "rejected", "hired"] as const;

export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

export type Job = {
  id: string; slug: string; title: string; department: string; location: string; job_type: string; work_mode: string;
  experience: string; salary: string; summary: string; description: string; requirements: string;
  status: "open" | "draft" | "closed"; created_at: string; updated_at: string;
};
