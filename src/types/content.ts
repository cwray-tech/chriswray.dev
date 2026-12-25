export type ProjectType = 'Product' | 'Marketing site' | 'Tool' | 'Open source';
export type ProjectStatus = 'Active' | 'Shipped' | 'Experimental';

export type ProjectLink = {
  label: string;
  url: string | null;
};

export type ProjectEntry = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  status: ProjectStatus;
  type: ProjectType;
  featured: boolean;
  featuredOrder: number;
  stack: readonly string[];
  links: readonly ProjectLink[];
  cover: string | null;
  gallery: readonly (string | null)[];
  seo: {
    title: string;
    description: string;
  };
  body: string;
};

export type PostEntry = {
  slug: string;
  title: string;
  summary: string;
  /** ISO calendar date, e.g. 2026-01-31 */
  publishedDate: string;
  cover: string | null;
  coverAlt: string;
  seo: {
    title: string;
    description: string;
  };
  body: string;
};

export type NavLink = {
  label: string;
  href: string;
};

export type SiteSettings = {
  title: string;
  tagline: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  email: string;
  github: string | null;
  linkedin: string | null;
};

export type HomeContent = {
  heroTitle: string;
  heroLead: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  featuredHeading: string;
  featuredLead: string;
  passionsHeading: string;
  passions: readonly {
    title: string;
    body: string;
    href: string;
  }[];
  ctaHeading: string;
  ctaBody: string;
  ctaLabel: string;
  ctaHref: string;
};

export type AboutContent = {
  intro: string;
  currently: string;
  portrait: string | null;
  skillsHeading: string;
  skillGroups: readonly {
    label: string;
    items: string;
  }[];
  body: string;
};

export type ContactContent = {
  heading: string;
  blurb: string;
  email: string;
  formEnabled: boolean;
};
