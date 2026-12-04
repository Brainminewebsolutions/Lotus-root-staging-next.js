import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BlogCard from "@/components/lr-pages/BlogCard";
import BlogCta from "@/components/lr/BlogCta";
import Btn from "@/components/lr/Btn";
import { getPublishedPost, getPublishedPostsPage, getRedirectTarget, type Post } from "@/lib/posts";
import { buildPostMetadata } from "@/lib/post-metadata";
import { sanitizePostHtml } from "@/lib/sanitize";
import { buildAllSchemas, schemaTemplate, serializeJsonLd, type SchemaSource } from "@/lib/schema";
import "../blog.css";

interface PageProps {
    params: Promise<{ slug: string }>;
}

// Posts are managed in the admin dashboard (/admin) and read from its database.
async function loadPost(slug: string): Promise<{ post: Post | null; failed: boolean }> {
    try {
        return { post: await getPublishedPost(slug), failed: false };
    } catch (err) {
        console.error("[blog/slug] could not load post", err);
        return { post: null, failed: true };
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const { post } = await loadPost(slug);
    return post ? buildPostMetadata(post) : { title: "Blog" };
}

const plainText = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/** Up to three other recent posts. Renders nothing if there are none or they cannot be loaded. */
async function Related({ slug }: { slug: string }) {
    const posts = await getPublishedPostsPage(1, 4)
        .then((d) => d.posts.filter((p) => p.slug !== slug).slice(0, 3))
        .catch((err) => {
            console.error("[blog/slug] could not load related posts", err);
            return [];
        });
    if (posts.length === 0) return null;
    return (
        <section className="section blog-related" aria-labelledby="related-title">
            <div className="wrap">
                <div className="blog-bar">
                    <h2 id="related-title">Keep reading</h2>
                    <Link href="/blog" className="textlink">View all articles</Link>
                </div>
                <div className="blog-grid">
                    {posts.map((p) => <BlogCard key={p.id} post={p} reveal={false} />)}
                </div>
            </div>
        </section>
    );
}

async function PostContent({ params }: PageProps) {
    const { slug } = await params;
    const { post, failed } = await loadPost(slug);

    if (failed) {
        return (
            <div className="blog-state" role="alert">
                <h1>Temporarily unavailable</h1>
                <p>We couldn&apos;t load this post right now. Please try again shortly.</p>
            </div>
        );
    }
    if (!post) {
        // A renamed post: send the old URL to the new one.
        const target = await getRedirectTarget(slug).catch(() => null);
        if (target) permanentRedirect(target);
        notFound();
    }

    const date = post.published_at ? new Date(post.published_at) : new Date(post.created_at);
    const formattedDate = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const html = sanitizePostHtml(post.content_html);
    const readTime = Math.max(1, Math.round(plainText(html).split(" ").length / 200));

    const source: SchemaSource = {
        post_type: post.post_type,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        meta_description: post.meta_description,
        meta_keywords: post.meta_keywords,
        canonical_url: post.canonical_url,
        author_name: post.author_name,
        featured_image_url: post.featured_image_url,
        published_at: post.published_at,
        updated_at: post.updated_at,
        faqs: post.auto_faq_schema ? post.faqs : [],
    };
    const schemas = [
        ...buildAllSchemas(source, post.custom_schemas),
        ...(post.custom_schemas.some((c) => c.type === "BreadcrumbList") ? [] : [schemaTemplate("BreadcrumbList", source)]),
    ];

    return (
        <>
            <article className="blog-post">
                {schemas.map((s, i) => (
                    <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(s) }} />
                ))}
                <header className="blog-head">
                    <nav className="crumb" aria-label="breadcrumb">
                        <Link href="/">Home</Link><span className="sep">/</span>
                        <Link href="/blog">Blog</Link><span className="sep">/</span>
                        <span className="now">{post.title}</span>
                    </nav>
                    {post.focus_keyphrase && <span className="eyebrow">{post.focus_keyphrase}</span>}
                    <h1 className="title">{post.title}</h1>
                    <p className="blog-by">
                        <span>{formattedDate}</span>
                        <span>{readTime} min read</span>
                        {post.author_name && <span>By {post.author_name}</span>}
                    </p>
                    {post.excerpt && <p className="blog-excerpt">{post.excerpt}</p>}
                </header>

                {post.featured_image_url && (
                    <div className="blog-cover">
                        <Image
                            src={post.featured_image_url}
                            alt={post.featured_image_alt || post.title}
                            fill
                            priority
                            sizes="(min-width: 1100px) 1100px, 100vw"
                        />
                    </div>
                )}

                {/* Content body: HTML written in the admin editor, sanitized */}
                <div className="blog-body" dangerouslySetInnerHTML={{ __html: html }} />

                <div className="blog-foot">
                    <Link href="/blog" className="textlink">Back to Blog</Link>
                    <Btn href="/contact" size="sm">Talk to Our Experts</Btn>
                </div>
            </article>
            <Related slug={post.slug} />
        </>
    );
}

export default function BlogPostPage({ params }: PageProps) {
    return (
        <>
            <Suspense
                fallback={
                    <div className="blog-state" aria-busy="true">Loading…</div>
                }
            >
                <PostContent params={params} />
            </Suspense>
            <BlogCta />
        </>
    );
}
