import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';
import { renderMarkdocHtml } from './render-markdoc';
import type {
  AboutContent,
  ContactContent,
  HomeContent,
  NavLink,
  PostEntry,
  ProjectEntry,
  SiteSettings,
} from '../types/content';

const reader = createReader(process.cwd(), keystaticConfig);

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const site = await reader.singletons.site.read();
  return {
    title: asString(site?.title, 'Christopher Wray'),
    tagline: asString(site?.tagline),
    defaultSeoTitle: asString(site?.defaultSeoTitle, 'Christopher Wray'),
    defaultSeoDescription: asString(site?.defaultSeoDescription),
    email: asString(site?.email, 'hello@chriswray.dev'),
    github: site?.github ?? null,
    linkedin: site?.linkedin ?? null,
  };
}

export async function getHeaderLinks(): Promise<NavLink[]> {
  const header = await reader.singletons.header.read();
  return (header?.links ?? []).map((link) => ({
    label: asString(link.label),
    href: asString(link.href, '/'),
  }));
}

export async function getFooter(): Promise<{ copyright: string; links: NavLink[] }> {
  const footer = await reader.singletons.footer.read();
  return {
    copyright: asString(footer?.copyright),
    links: (footer?.links ?? []).map((link) => ({
      label: asString(link.label),
      href: asString(link.href, '/'),
    })),
  };
}

export async function getHome(): Promise<HomeContent> {
  const home = await reader.singletons.home.read();
  return {
    heroTitle: asString(home?.heroTitle),
    heroLead: asString(home?.heroLead),
    primaryCtaLabel: asString(home?.primaryCtaLabel, 'See the work'),
    primaryCtaHref: asString(home?.primaryCtaHref, '/work'),
    secondaryCtaLabel: asString(home?.secondaryCtaLabel, 'Get in touch'),
    secondaryCtaHref: asString(home?.secondaryCtaHref, '/contact'),
    featuredHeading: asString(home?.featuredHeading, 'Selected work'),
    featuredLead: asString(home?.featuredLead),
    passionsHeading: asString(home?.passionsHeading, 'What I care about'),
    passions: (home?.passions ?? []).map((item) => ({
      title: asString(item.title),
      body: asString(item.body),
      href: asString(item.href, '/work'),
    })),
    ctaHeading: asString(home?.ctaHeading),
    ctaBody: asString(home?.ctaBody),
    ctaLabel: asString(home?.ctaLabel, 'Contact'),
    ctaHref: asString(home?.ctaHref, '/contact'),
  };
}

export async function getAbout(): Promise<AboutContent> {
  const about = await reader.singletons.about.read();
  const body = about ? await about.body() : null;
  return {
    intro: asString(about?.intro),
    currently: asString(about?.currently),
    portrait: about?.portrait ?? null,
    skillsHeading: asString(about?.skillsHeading, 'How I work'),
    skillGroups: (about?.skillGroups ?? []).map((group) => ({
      label: asString(group.label),
      items: asString(group.items),
    })),
    body: renderMarkdocHtml(body),
  };
}

export async function getContact(): Promise<ContactContent> {
  const contact = await reader.singletons.contact.read();
  return {
    heading: asString(contact?.heading, 'Contact'),
    blurb: asString(contact?.blurb),
    email: asString(contact?.email, 'hello@chriswray.dev'),
    formEnabled: Boolean(contact?.formEnabled ?? true),
  };
}

async function mapProject(slug: string): Promise<ProjectEntry | null> {
  const project = await reader.collections.projects.read(slug);
  if (!project) return null;
  const body = await project.body();
  return {
    slug,
    title: asString(project.title, slug),
    summary: asString(project.summary),
    role: asString(project.role),
    status: project.status,
    type: project.type,
    featured: Boolean(project.featured),
    featuredOrder: project.featuredOrder ?? 99,
    stack: project.stack ?? [],
    links: (project.links ?? []).map((link) => ({
      label: asString(link.label),
      url: link.url,
    })),
    cover: project.cover,
    gallery: project.gallery ?? [],
    seo: {
      title: asString(project.seo?.title, project.title),
      description: asString(project.seo?.description, project.summary),
    },
    body: renderMarkdocHtml(body),
  };
}

export async function getAllProjects(): Promise<ProjectEntry[]> {
  const slugs = await reader.collections.projects.list();
  const projects = await Promise.all(slugs.map((slug) => mapProject(slug)));
  return projects
    .filter((project): project is ProjectEntry => project !== null)
    .sort((a, b) => a.featuredOrder - b.featuredOrder || a.title.localeCompare(b.title));
}

export async function getFeaturedProjects(): Promise<ProjectEntry[]> {
  const projects = await getAllProjects();
  return projects.filter((project) => project.featured).sort((a, b) => a.featuredOrder - b.featuredOrder);
}

export async function getProject(slug: string): Promise<ProjectEntry | null> {
  return mapProject(slug);
}

async function mapPost(slug: string): Promise<PostEntry | null> {
  const post = await reader.collections.posts.read(slug);
  if (!post) return null;
  const body = await post.body();
  return {
    slug,
    title: asString(post.title, slug),
    summary: asString(post.summary),
    publishedDate: post.publishedDate,
    cover: post.cover,
    coverAlt: asString(post.coverAlt),
    seo: {
      title: asString(post.seo?.title, post.title),
      description: asString(post.seo?.description, post.summary),
    },
    body: renderMarkdocHtml(body),
  };
}

/** All posts, newest first. */
export async function getAllPosts(): Promise<PostEntry[]> {
  const slugs = await reader.collections.posts.list();
  const posts = await Promise.all(slugs.map((slug) => mapPost(slug)));
  return posts
    .filter((post): post is PostEntry => post !== null)
    .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || a.title.localeCompare(b.title));
}

export async function getPost(slug: string): Promise<PostEntry | null> {
  return mapPost(slug);
}
