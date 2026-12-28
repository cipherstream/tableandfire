import { defineConfig } from "astro/config";

import { unified } from "@astrojs/markdown-remark";
import sitemap from "@astrojs/sitemap";

import { SITE } from "./src/config";
import remarkWikilinks from "./src/plugins/remark-wikilinks";

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  integrations: [sitemap()],

  markdown: {
    processor: unified({ remarkPlugins: [remarkWikilinks] }),
    shikiConfig: {
      // Muted, low-chroma pair — the usual defaults are too blue next to ink
      // and vermilion.
      themes: {
        light: "vitesse-light",
        dark: "vitesse-dark",
      },
      // Emit both palettes as custom properties rather than baking one in, so
      // the theme toggle switches highlighting with everything else. See the
      // code block rules in src/styles/prose.css.
      defaultColor: false,
      wrap: false,
    },
  },
});
