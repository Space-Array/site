// The text of each page is in one markdown file in src/content/pages/.
// The lines below say which fields each file must have at the top.
// If a field is missing, the build stops and names the file and the field.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/pages" }),
  schema: z.object({
    // The small line above the page heading.
    kicker: z.string(),
    // The page heading.
    title: z.string(),
    // SHARP only: the picture under the intro.
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    caption: z.string().optional(),
    // Team only: the cards under "Support and Contributions".
    support: z
      .array(z.object({ years: z.coerce.string(), name: z.string(), text: z.string() }))
      .optional(),
  }),
});

// Each news item is one markdown file in src/content/news/. Its photos sit
// in the same folder. The file name is the item's address: my-item.md is at
// https://spacearray.org/news/my-item.
const news = defineCollection({
  loader: glob({ pattern: "*.md", base: "src/content/news" }),
  schema: ({ image }) =>
    z.object({
      // The heading of the item.
      title: z.string(),
      // The day, as 2026-06-10. It sets the order (newest first) and the date
      // in the RSS feed. The page shows it as "10 June 2026".
      date: z.coerce.date(),
      // Optional: the date text to show instead, for example "November 2026".
      dateLabel: z.string().optional(),
      // One or two sentences for link previews and the RSS feed.
      summary: z.string().max(160, "The summary must be under 160 characters."),
      // Optional: a photo in the same folder, for example ./my-photo.jpg,
      // and what it shows (needed with a photo).
      image: image().optional(),
      imageAlt: z.string().optional(),
      // Optional: the picture for link previews. Without it, the build cuts
      // the photo to 1200 x 630 pixels from its middle.
      shareImage: image().optional(),
      // Optional: true keeps the item off the site until it is ready.
      draft: z.boolean().default(false),
    }).refine((item) => !item.image || item.imageAlt, {
      message: "A photo needs imageAlt: say in a few words what it shows.",
      path: ["imageAlt"],
    }),
});

export const collections = { pages, news };
