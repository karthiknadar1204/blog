import { getPosts } from "@/lib/posts";

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const origin = escapeXml(new URL(process.env.SITE_URL || `${url.protocol}//${host}`).origin);
  const items = (await getPosts()).map(post => {
    const link = `${origin}/writing/${post.slug}`;
    return `<item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      ${post.description ? `<description>${escapeXml(post.description)}</description>` : ""}
    </item>`;
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Karthik Nadar</title>
    <link>${origin}/</link>
    <description>Writing on software engineering, infrastructure, AI memory, and context engineering.</description>
    ${items.join("\n    ")}
  </channel>
</rss>`, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
