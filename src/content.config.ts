import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

import { slugify } from "./utils/vault";

// Obsidian leaves empty properties as null, and a new note has none at all.
// Everything is optional so a quick note can never break the build.
const text = z.string().nullish().transform((v) => v ?? "");
const tags = z.array(z.string()).nullish().transform((v) => v ?? []);
const draft = z.boolean().nullish().transform((v) => v ?? false);
const date = z.coerce.date().nullish();

const fromVault = (folder: string) =>
  glob({
    base: `./vault/${folder}`,
    pattern: "**/[^_]*.md",
    generateId: ({ entry }) => slugify(entry.replace(/\.md$/, "")),
  });

const blog = defineCollection({
  loader: fromVault("posts"),
  schema: ({ image }) =>
    z.object({
      title: text,
      description: text,
      pubDate: date.transform((v) => v ?? new Date()),
      updatedDate: date.transform((v) => v ?? undefined),
      tags,
      draft,
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
    }),
});

const notes = defineCollection({
  loader: fromVault("notes"),
  schema: z.object({ title: text, tags, draft }),
});

export const collections = { blog, notes };
