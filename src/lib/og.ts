import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { getAllPosts, getAllProjects, getSiteSettings } from './content';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// Every hand-written page is picked up here, so new pages get an image automatically.
const pageFiles = Object.keys(import.meta.glob('../pages/**/*.astro'));

function titleFromSlug(slug: string): string {
  const words = slug.split('/').at(-1)!.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Title for each generated image, keyed by page path without slashes at the ends ("index" is home). */
async function loadOgTitles(): Promise<Map<string, string>> {
  const [site, posts, projects] = await Promise.all([getSiteSettings(), getAllPosts(), getAllProjects()]);
  const titles = new Map<string, string>([['index', site.defaultSeoTitle]]);

  for (const file of pageFiles) {
    const slug = file
      .replace('../pages/', '')
      .replace(/\.astro$/, '')
      .replace(/\/(index|\[\.\.\.page\])$/, '');
    if (slug !== 'index' && !slug.includes('[')) titles.set(slug, titleFromSlug(slug));
  }
  for (const post of posts) titles.set(`posts/${post.slug}`, post.title);
  for (const project of projects) titles.set(`work/${project.slug}`, project.title);

  return titles;
}

let cachedTitles: Promise<Map<string, string>> | undefined;

export function getOgTitles(): Promise<Map<string, string>> {
  // In dev, read every time so content edits show up.
  if (import.meta.env.DEV) return loadOgTitles();
  return (cachedTitles ??= loadOgTitles());
}

/** Image URL for a page. Paths without their own image (e.g. /posts/2) use the closest parent's. */
export async function getOgImagePath(pathname: string): Promise<string> {
  const titles = await getOgTitles();
  const segments = pathname.split('/').filter(Boolean);
  while (segments.length > 0 && !titles.has(segments.join('/'))) segments.pop();
  return `/og/${segments.join('/') || 'index'}.png`;
}

function loadFont(file: string): Promise<Buffer> {
  return readFile(join(process.cwd(), 'node_modules/@fontsource', file));
}

type Node = { type: string; props: Record<string, unknown> };

function box(style: Record<string, unknown>, children?: string | Node[]): Node {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } };
}

function titleSize(title: string): number {
  if (title.length <= 24) return 132;
  if (title.length <= 48) return 108;
  if (title.length <= 80) return 84;
  return 68;
}

/** Colors mirror src/styles/tokens.css. */
export async function renderOgImage(title: string): Promise<Uint8Array<ArrayBuffer>> {
  const [site, serif, sans] = await Promise.all([
    getSiteSettings(),
    loadFont('instrument-serif/files/instrument-serif-latin-400-normal.woff'),
    loadFont('sora/files/sora-latin-600-normal.woff'),
  ]);

  const footer = [
    ...(title === site.title ? [] : [box({ color: '#121612' }, site.title)]),
    box({ color: '#64685f' }, new URL(import.meta.env.SITE).host),
  ];

  const card = box(
    {
      boxSizing: 'border-box',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      flexDirection: 'column',
      justifyContent: 'space-between',
      // LinkedIn's mobile cards crop about 110px off each side.
      padding: '72px 160px',
      backgroundColor: '#ece9e2',
      borderBottom: '20px solid #3a4f3c',
    },
    [
      box({ width: 96, height: 10, backgroundColor: '#c4893f' }),
      box(
        {
          fontFamily: 'Instrument Serif',
          fontSize: titleSize(title),
          lineHeight: 1.05,
          letterSpacing: '-0.025em',
          color: '#121612',
          lineClamp: 4,
          display: 'block',
        },
        title,
      ),
      box({ justifyContent: 'space-between', fontFamily: 'Sora', fontSize: 30 }, footer),
    ],
  );

  const svg = await satori(card as unknown as Parameters<typeof satori>[0], {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: [
      { name: 'Instrument Serif', data: serif, weight: 400, style: 'normal' },
      { name: 'Sora', data: sans, weight: 600, style: 'normal' },
    ],
  });

  return new Uint8Array(new Resvg(svg).render().asPng());
}
