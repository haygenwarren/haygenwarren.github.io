export interface SiteLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  x?: string;
}

export interface SiteMetadata {
  name: string;
  /** The site's address, e.g. https://haygenwarren.com (used for the sitemap). */
  url: string;
  tagline: string;
  description: string;
  author: string;
  email: string;
  links: SiteLinks;
}
