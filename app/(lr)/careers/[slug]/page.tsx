import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { connection } from "next/server";
import ApplyForm from "@/components/careers/ApplyForm";
import PlainText from "@/components/careers/PlainText";
import { getOpenJob } from "@/lib/careers";
import "../careers.css";

type Props = { params: Promise<{ slug: string }> };

const load = cache(async (slug: string) => {
  await connection();
  return getOpenJob(slug);
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await load(slug).catch(() => null);
  return job
    ? { title: `${job.title} | Careers`, description: job.summary, alternates: { canonical: `https://www.thelotusroots.co.uk/careers/${job.slug}` } }
    : { title: "Careers" };
}

async function JobContent({ params }: Props) {
  const { slug } = await params;
  const job = await load(slug);
  if (!job) notFound();
  const tags = [job.department, job.location, job.job_type, job.work_mode, job.experience, job.salary].filter(Boolean);
  return (
    <>
      <section className="section job-head">
        <div className="wrap">
          <Link className="back" href="/careers">&larr; All openings</Link>
          <h1>{job.title}</h1>
          <ul className="tags">{tags.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap job-grid">
          <article className="card job-body">
            <h2>About the role</h2>
            <PlainText text={job.description} />
            {job.requirements && (
              <>
                <h2>What you bring</h2>
                <PlainText text={job.requirements} />
              </>
            )}
          </article>
          <ApplyForm jobId={job.id} heading="Apply for this Role" />
        </div>
      </section>
    </>
  );
}

export default function JobPage(props: Props) {
  return (
    <Suspense fallback={<section className="section job-head"><div className="wrap" style={{ minHeight: "60vh" }}>Loading...</div></section>}>
      <JobContent {...props} />
    </Suspense>
  );
}
