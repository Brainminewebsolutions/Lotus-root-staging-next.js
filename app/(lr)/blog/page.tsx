import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import BlogCard from "@/components/lr-pages/BlogCard";
import BlogCta from "@/components/lr/BlogCta";
import PageHero from "@/components/lr/PageHero";
import { getPublishedPostsPage, type PostCard } from "@/lib/posts";
import "./blog.css";

export const metadata: Metadata = {
  title: "Blog",
  description: "Insights, guides, and updates on BIM, CAD, digital engineering, and technology from the team at Lotus Roots Technologies.",
  alternates: { canonical: "https://www.thelotusroots.co.uk/blog/" },
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The newest post, shown large above the grid. */
function Featured({ post }: { post: PostCard }) {
  return (
    <Link href={`/blog/${post.slug}`} className="blog-feature">
      <div className="blog-feature-img">
        {post.featured_image_url ? (
          <Image src={post.featured_image_url} alt={post.featured_image_alt || post.title} fill sizes="(min-width: 900px) 58vw, 100vw" />
        ) : (
          <span className="post-ph">Lotus Roots</span>
        )}
      </div>
      <div className="blog-feature-body">
        <p className="blog-feature-meta"><b>Latest article</b><span>{formatDate(post.published_at)}</span></p>
        <h2>{post.title}</h2>
        <p className="blog-feature-text">{post.excerpt}</p>
        <span className="textlink">Read article</span>
      </div>
    </Link>
  );
}

// Posts are managed in the admin dashboard (/admin) and read from its database.
async function Posts() {
  await connection(); // read the database at request time, never at build time
  let data: Awaited<ReturnType<typeof getPublishedPostsPage>> | null = null;
  try {
    data = await getPublishedPostsPage(1, 100);
  } catch (err) {
    console.error("[blog] could not load posts", err);
  }

  if (!data) return <p className="blog-empty" role="alert">We couldn&apos;t load the blog right now. Please try again shortly.</p>;
  if (data.posts.length === 0) return <p className="blog-empty">No blog posts found. Check back soon!</p>;

  const [first, ...rest] = data.posts;
  return (
    <>
      <Featured post={first} />
      {rest.length > 0 && (
        <>
          <div className="blog-bar">
            <h2>More articles</h2>
            <p>{rest.length} {rest.length === 1 ? "article" : "articles"}</p>
          </div>
          <div className="blog-grid">
            {rest.map((post) => <BlogCard key={post.id} post={post} reveal={false} />)}
          </div>
        </>
      )}
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="blog-grid" aria-busy="true">
      {[0, 1, 2].map((i) => <div key={i} className="blog-skel" aria-hidden="true" />)}
    </div>
  );
}

export default function BlogPage() {
  return (
    <div className="blog-index">
      <PageHero
        eyebrow="Insights and Resources"
        title="AEC Industry Insights: BIM, CAD & Digital Engineering Blog"
        highlight="BIM, CAD & Digital Engineering Blog"
        crumb="Blog"
        image="towers"
        lead="Stay up to date with the latest insights on BIM, CAD, digital engineering, and technology solutions for the AEC industry."
      />
      <section className="section blog-list" aria-label="Articles">
        <div className="wrap">
          <Suspense fallback={<GridSkeleton />}>
            <Posts />
          </Suspense>
        </div>
      </section>
      <BlogCta />
    </div>
  );
}
