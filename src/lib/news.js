// Helpers for the news items in src/content/news/.
import { getCollection } from "astro:content";
import { getImage } from "astro:assets";

// All items that are not drafts, newest first.
export async function newsItems() {
  const items = await getCollection("news", (item) => !item.data.draft);
  return items.sort((a, b) => b.data.date - a.data.date);
}

// The date as the page shows it: dateLabel if the item has one, else "10 June 2026".
export function dateText(item) {
  return item.data.dateLabel ?? item.data.date.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

// The address of the item's own page.
export function newsPath(item) {
  return `/news/${item.id}`;
}

// The picture for link previews: 1200 x 630 pixels, as JPEG. It comes from
// shareImage, or else from the photo, cut from its middle. Items without a
// photo have none.
export async function shareImage(item) {
  const src = item.data.shareImage ?? item.data.image;
  if (!src) return undefined;
  const image = await getImage({ src, width: 1200, height: 630, fit: "cover", format: "jpg" });
  return image.src;
}
