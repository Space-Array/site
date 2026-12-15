// The RSS feed of the news items, at https://spacearray.org/rss.xml.
// Feed readers read it to show new items. It is built from src/content/news/.
import { newsItems, newsPath } from "../lib/news.js";

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export async function GET({ site }) {
  const items = await newsItems();
  const entries = items.map((item) => {
    const url = new URL(newsPath(item), site).href;
    return `    <item>
      <title>${escape(item.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${item.data.date.toUTCString()}</pubDate>
      <description>${escape(item.data.summary)}</description>
    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Space Array news</title>
    <link>${new URL("/news", site).href}</link>
    <atom:link href="${new URL("/rss.xml", site).href}" rel="self" type="application/rss+xml"/>
    <description>Mission studies, workshops, scientific activities, community events and upcoming talks of the Space Array Initiative.</description>
    <language>en</language>
${entries.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
