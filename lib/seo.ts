import type { Metadata } from "next";

export const SITE_NAME = "FN3P Golf";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.fn3pgolf.com").replace(
  /\/+$/,
  "",
);
export const SITE_TAGLINE = "Everyone 3-Putts";
export const SITE_DESCRIPTION =
  "Golf apparel and the FN3P Golf Tour, out of Gray, Maine. Play more golf, have fun doing it, and don't take it too seriously.";

/**
 * The share image for pages without one of their own: the wordmark on the palm
 * print, 1200x630. Events and posts fall back to it when Front9 has no image.
 */
export const DEFAULT_SHARE_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: ${SITE_TAGLINE}`,
};

/** A share-card title: the page title plus the site name, as the tab shows it. */
function shareTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
}

/**
 * Build a page's metadata.
 *
 * Next merges metadata *shallowly*, so a page that overrides `openGraph` drops
 * every inherited openGraph field rather than merging into it. This helper
 * rebuilds the whole object every time, which is the only reliable way to keep
 * per-page OG tags correct.
 *
 * Pass `article` for a blog post, so share cards read it as an article with a
 * publish date.
 */
export function socialMetadata(opts: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  article?: { publishedTime?: string };
}): Metadata {
  const description = opts.description ?? SITE_DESCRIPTION;
  const url = `${SITE_URL}${opts.path ?? "/"}`;
  const title = shareTitle(opts.title);
  const image = opts.image ? { url: opts.image } : DEFAULT_SHARE_IMAGE;
  const published = opts.article?.publishedTime?.trim();
  return {
    title: opts.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...(opts.article
        ? { type: "article", ...(published ? { publishedTime: published } : {}) }
        : { type: "website" }),
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/** "Apr 28, 2026" from an ISO date; "" when unparseable. */
export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  const s = (iso ?? "").trim();
  if (!s) return "";
  const d = new Date(s.length <= 10 ? `${s}T12:00:00Z` : s);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(d);
}
