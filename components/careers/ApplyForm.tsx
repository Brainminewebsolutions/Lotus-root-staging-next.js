"use client";

import { useState } from "react";
import { Label } from "@/components/lr/Btn";
import { MAX_RESUME_BYTES } from "@/lib/careers-shared";

export default function ApplyForm({ jobId = "", heading }: { jobId?: string; heading: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const data = new FormData(form);
    const file = data.get("resume") as File;
    if (file.size > MAX_RESUME_BYTES) return setError("The resume must be 4 MB or smaller.");
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body: data });
      const out = (await res.json()) as { ok: boolean; error?: string };
      if (out.ok) return setState("done");
      setError(out.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We could not send that just now. Please check your connection and try again.");
    }
    setState("idle");
  }

  if (state === "done") {
    return (
      <div className="card apply-done" id="apply" role="status">
        <h3>Application received</h3>
        <p>Thank you. Our team will review your details and contact you if your profile matches.</p>
      </div>
    );
  }

  return (
    <form className="card apply" id="apply" onSubmit={onSubmit}>
      <h3>{heading}</h3>
      <input type="hidden" name="job_id" value={jobId} />
      <input className="hp" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="field">
        <label htmlFor="a-name">Full Name *</label>
        <input id="a-name" name="name" autoComplete="name" maxLength={150} required />
      </div>
      <div className="field">
        <label htmlFor="a-email">Email Address *</label>
        <input id="a-email" name="email" type="email" autoComplete="email" maxLength={190} required />
      </div>
      <div className="field">
        <label htmlFor="a-phone">Phone Number *</label>
        <input id="a-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required />
      </div>
      <div className="field">
        <label htmlFor="a-location">Current Location</label>
        <input id="a-location" name="location" autoComplete="address-level2" maxLength={120} />
      </div>
      <div className="field full">
        <label htmlFor="a-url">LinkedIn or Portfolio Link</label>
        <input id="a-url" name="profile_url" type="url" placeholder="https://" maxLength={300} />
      </div>
      <div className="field full">
        <label htmlFor="a-resume">Resume * (PDF, DOC or DOCX, up to 4 MB)</label>
        <input id="a-resume" name="resume" type="file" accept=".pdf,.doc,.docx" required />
      </div>
      <div className="field full">
        <label htmlFor="a-letter">Cover Letter</label>
        <textarea id="a-letter" name="cover_letter" maxLength={3000} />
      </div>
      <label className="consent full">
        <input type="checkbox" required /> I agree that Lotus Roots may store these details to process my application.
      </label>
      <p className="err full" role="alert">{error}</p>
      <button type="submit" className="btn full" disabled={state === "sending"}>
        <Label>{state === "sending" ? "Sending..." : "Submit Application"}</Label>
      </button>
    </form>
  );
}
