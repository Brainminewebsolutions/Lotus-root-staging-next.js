import { html } from "./html";

// Served as its own HTML document so the supplied design is untouched by the site's global styles.
// Not linked from the site or sitemap yet; remove X-Robots-Tag when it is ready to be indexed.
export function GET() {
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}
