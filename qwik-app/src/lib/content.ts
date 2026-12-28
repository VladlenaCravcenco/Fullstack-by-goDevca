import type { Block } from './admin/content';
import type { BlogListItem, BlogPost } from './blog';
import type { Locale } from './i18n';
import { supabaseKey, supabaseUrl } from './supabase';

// Reads published content for the public pages. Used on the server only.

type Text = Partial<Record<Locale, string>> | null;
export type Image = { path: string; mime: string; width: number | null; height: number | null };
export type Direction = { value: string; label: string };
export type WorkCard = {
  id: string; kind: 'web' | 'graphic'; year: number | null; slug: string; title: string; excerpt: string; cover: Image | null; directions: Direction[];
};
export type Impact = { quote: string; author: string; solutions: string[]; metrics: Array<{ value: string; label: string }> };
export type Work = WorkCard & {
  intro: string; task: string; duration: string; plan: string; siteUrl: string; siteLabel: string;
  agency: { name: string; note: string; logo: Image | null } | null;
  gallery: Array<{ image: Image; alt: string }>;
  impact: Impact | null;
  related: WorkCard[];
};

async function read(table: string, params: Record<string, string>): Promise<any[]> {
  const query = new URLSearchParams({ status: 'eq.published', ...params });
  const res = await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`, {
    headers: { apikey: supabaseKey }, signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// A missing translation falls back to Russian, the only language that is always filled in.
const pick = (text: Text | undefined, locale: Locale) => text?.[locale] || text?.ru || '';
const byPosition = <T extends { position: number }>(rows: T[] = []) => [...rows].sort((a, b) => a.position - b.position);

const IMAGE = 'path,mime,width,height';
const CARD = `id,kind,slug,published_at,title,excerpt,cover:media!works_cover_id_fkey(${IMAGE}),work_tags(position,tags(id,title))`;

const toCard = (w: any, locale: Locale): WorkCard => ({
  id: w.id, kind: w.kind, year: w.published_at ? new Date(w.published_at).getUTCFullYear() : null, slug: w.slug, title: pick(w.title, locale), excerpt: pick(w.excerpt, locale), cover: w.cover,
  directions: byPosition<any>(w.work_tags).map(({ tags: t }) => ({ value: t.id, label: pick(t.title, locale) })),
});

export async function getWorks(locale: Locale, options: { kind?: WorkCard['kind']; limit?: number } = {}): Promise<WorkCard[]> {
  const rows = await read('works', {
    select: CARD, order: 'kind,position',
    ...(options.kind && { kind: `eq.${options.kind}` }), ...(options.limit && { limit: String(options.limit) }),
  });
  return rows.map((w) => toCard(w, locale));
}

export async function getWork(slug: string, locale: Locale): Promise<Work | null> {
  const [w] = await read('works', {
    slug: `eq.${slug}`,
    select: `${CARD},intro,task,duration,plan,site_url,site_label,show_agency,agency_name,agency_note,impact,`
      + `logo:media!works_agency_logo_id_fkey(${IMAGE}),work_images(position,alt,media(${IMAGE})),`
      + `related:work_related!work_related_work_id_fkey(position,work:works!work_related_related_id_fkey(${CARD}))`,
  });
  if (!w) return null;
  return {
    ...toCard(w, locale),
    intro: pick(w.intro, locale), task: pick(w.task, locale), duration: pick(w.duration, locale), plan: pick(w.plan, locale),
    siteUrl: w.site_url ?? '', siteLabel: pick(w.site_label, locale),
    agency: w.show_agency && (w.agency_name || w.agency_note || w.logo)
      ? { name: pick(w.agency_name, locale), note: pick(w.agency_note, locale), logo: w.logo } : null,
    gallery: byPosition<any>(w.work_images).map((g) => ({ image: g.media, alt: pick(g.alt, locale) })),
    impact: w.impact && {
      quote: pick(w.impact.quote, locale), author: pick(w.impact.author, locale),
      solutions: (w.impact.solutions ?? []).map((s: Text) => pick(s, locale)),
      metrics: (w.impact.metrics ?? []).map((m: any) => ({ value: pick(m.value, locale), label: pick(m.label, locale) })),
    },
    // A related work that is still a draft arrives as null.
    related: byPosition<any>(w.related).filter((r) => r.work).map((r) => toCard(r.work, locale)),
  };
}

const POST = `id,slug,category,featured,title,excerpt,published_at,reading_time,cover:media(${IMAGE})`;
const toPost = (p: any, locale: Locale): BlogListItem => ({
  _id: p.id, slug: p.slug, category: p.category, featured: p.featured, title: pick(p.title, locale), excerpt: pick(p.excerpt, locale),
  publishedAt: new Date(p.published_at).toISOString(), readingTime: p.reading_time, cover: p.cover,
});

export async function getPosts(locale: Locale): Promise<BlogListItem[]> {
  return (await read('posts', { select: POST, order: 'featured.desc,published_at.desc' })).map((p) => toPost(p, locale));
}

export async function getPost(slug: string, locale: Locale): Promise<BlogPost | null> {
  const [p] = await read('posts', { slug: `eq.${slug}`, select: `${POST},content,seo_title,seo_description,seo_keywords` });
  if (!p) return null;
  return {
    ...toPost(p, locale), content: (p.content[locale] ?? p.content.ru ?? []) as Block[],
    seoTitle: pick(p.seo_title, locale), seoDescription: pick(p.seo_description, locale),
    seoKeywords: p.seo_keywords[locale] ?? p.seo_keywords.ru ?? [],
  };
}

export async function getSitemapEntries() {
  const select = { select: 'slug,updated_at' };
  const [works, posts] = await Promise.all([
    read('works', { ...select, order: 'kind,position' }), read('posts', { ...select, order: 'published_at.desc' }),
  ]);
  const entry = (r: any): { slug: string; updatedAt: string } => ({ slug: r.slug, updatedAt: r.updated_at });
  return { works: works.map(entry), posts: posts.map(entry) };
}
