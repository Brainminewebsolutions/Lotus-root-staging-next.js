import Link from "next/link";
import Image from "next/image";
import type { PostCard } from "@/lib/posts";

// Card for the /blog listing. Data comes from the admin dashboard (lib/posts.ts).
// Pass reveal={false} inside a Suspense boundary that also holds the page's main content: the
// scroll animation can otherwise style the card before React has hydrated it.
export default function BlogCard({ post, reveal = true }: { post: PostCard; reveal?: boolean }) {
  const formattedDate = new Date(post.published_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <Link href={`/blog/${post.slug}`} className="post blog-card" data-reveal={reveal ? true : undefined}>
      <div className="post-img">
        {post.featured_image_url ? (
          <Image
            src={post.featured_image_url}
            alt={post.featured_image_alt || post.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <span className="post-ph">Lotus Roots</span>
        )}
      </div>
      <div className="post-body">
        <p className="post-meta">{formattedDate}</p>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <span className="textlink">Read article</span>
      </div>
    </Link>
  );
}
