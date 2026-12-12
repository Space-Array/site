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

export const collections = { pages };
