import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import ApplyForm from "@/components/careers/ApplyForm";
import Btn from "@/components/lr/Btn";
import PageHero from "@/components/lr/PageHero";
import { getOpenJobs } from "@/lib/careers";
import type { Job } from "@/lib/careers-shared";
import "./careers.css";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join Lotus Roots Technologies. See current openings in digital engineering, BIM, technology and digital business, and apply online.",
  alternates: { canonical: "https://www.thelotusroots.co.uk/careers" },
};

// Jobs are added in the admin dashboard (/admin -> Job listings) and read on each visit.
async function JobList() {
  await connection();
  let jobs: Job[] = [];
  try {
    jobs = await getOpenJobs();
  } catch (err) {
    console.error("[careers] could not load jobs", err);
    return <div className="card jobs-empty"><h3>Openings are temporarily unavailable</h3><p>Please try again shortly.</p></div>;
  }
  if (!jobs.length) {
    return <div className="card jobs-empty"><h3>No open positions right now</h3><p>We are always glad to hear from good people. Send us a general application below.</p></div>;
  }
  return (
    <ul className="jobs">
      {jobs.map((job) => (
        <li key={job.id} className="card job">
          <div>
            <h3><Link href={`/careers/${job.slug}`}>{job.title}</Link></h3>
            <p>{job.summary}</p>
            <ul className="tags">
              {[job.department, job.location, job.job_type, job.work_mode, job.experience].filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
          <Btn href={`/careers/${job.slug}`}>View and Apply</Btn>
        </li>
      ))}
    </ul>
  );
}

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Careers"
        title="Build What Comes Next With Us"
        highlight="With Us"
        crumb="Careers"
        image="team"
        lead="Work with multidisciplinary teams across digital engineering, technology and talent, from the UK to India."
        actions={[{ label: "See Open Roles", href: "#openings" }, { label: "General Application", href: "#apply", variant: "light" }]}
      />
      <section className="section" id="openings">
        <div className="wrap">
          <div className="head center">
            <span className="eyebrow">Open positions</span>
            <h2>Current Openings</h2>
          </div>
          <Suspense fallback={<div className="card jobs-empty"><p>Loading openings...</p></div>}>
            <JobList />
          </Suspense>
        </div>
      </section>
      <section className="section">
        <div className="wrap apply-narrow">
          <ApplyForm heading="Send a General Application" />
        </div>
      </section>
    </>
  );
}
