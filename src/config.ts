/**
 * Sumi — site configuration
 *
 * This is the only file you need to edit to make the theme yours. Everything
 * else reads from here: metadata, navigation, feeds and OG images.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  /** Shown as the link text, so keep it short. */
  label: string;
  href: string;
}

export const SITE = {
  /** Absolute origin of the deployed site. No trailing slash. */
  url: process.env.SITE_URL ?? "https://tableandfire.com",
  title: "Table and Fire",
  titleMark: "",
  tagline: "A window on the ecliptic.",
  description:
    "Table and Fire. Posts and notes beneath a window on the ecliptic.",
  lang: "en",
  locale: "en_US",
  defaultOgImage: "/og-default.png",
} as const;

export const AUTHOR = {
  name: "Table and Fire",
  url: "https://tableandfire.com",
  bio: "Posts and notes from Table and Fire.",
} as const;

export const NAV: NavItem[] = [
  { label: "Blog", href: "/blog" },
  { label: "Notes", href: "/notes" },
  { label: "Tags", href: "/tags" },
];

export const SOCIAL: SocialLink[] = [];

export const BLOG = {
  /**
   * Posts per page on /blog and the tag archives. Deliberately low so that the
   * bundled sample posts spill onto a second page; 8–12 suits a real archive.
   */
  postsPerPage: 4,
  /** Latest posts shown on the home page. */
  postsOnHome: 4,
  /** Estimated reading speed used for the "N min read" label. */
  wordsPerMinute: 220,
  showReadingTime: true,
  /** Render the table of contents on article pages. */
  showTableOfContents: true,
  /** Minimum number of headings before the table of contents appears. */
  tocMinHeadings: 3,
} as const;

/** Generate a per-article OG image at build time with satori. */
export const OG = {
  enabled: true,
  width: 1200,
  height: 630,
} as const;
