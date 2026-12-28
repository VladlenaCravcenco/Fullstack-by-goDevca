// Turns the Sanity export plus the blog posts kept in code into rows for the new tables.
// Pure function: reads nothing and writes nothing, so it can be tested without a server.
import { createHash } from 'node:crypto';

const LOCALES = ['ru', 'ro', 'en'];
export const TABLES = ['media', 'tags', 'works', 'work_images', 'work_tags', 'work_related', 'posts', 'legacy_documents'];

// Same input gives the same id, so the import can be repeated without duplicates.
const uuid = (key) => {
  const h = createHash('sha1').update(`godevca:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const compact = (value) => {
  const entries = Object.entries(value).filter(([, v]) => v !== undefined && v !== null);
  return entries.length ? Object.fromEntries(entries) : null;
};
const each = (fn) => compact(Object.fromEntries(LOCALES.map((l) => [l, fn(l)])));
const first = (...values) => values.find((v) => v !== undefined && v !== null);

const BLOCKS = { normal: 'p', h2: 'h2', h3: 'h3', blockquote: 'quote' };
export function toBlock(block) {
  const text = block.children.map((c) => {
    if (Object.keys(c).some((k) => !['_type', '_key', 'text'].includes(k))) throw new Error('Unknown formatting in a post');
    return c.text;
  }).join('');
  const type = block.listItem ?? BLOCKS[block.style ?? 'normal'];
  if (!type) throw new Error(`Unknown block style ${block.style}`);
  return { type, text };
}

export function transform({ documents, translate, demoImpact, postsFor }) {
  const out = Object.fromEntries(TABLES.map((t) => [t, []]));
  const byId = new Map(documents.map((d) => [d._id, d]));
  const text = (locale, ...values) => translate(first(...values), locale);

  const mediaId = (image) => {
    const ref = image?.asset?._ref;
    if (!ref) return null;
    if (!byId.has(ref)) throw new Error(`Missing image ${ref}`);
    return uuid(ref);
  };
  for (const a of documents.filter((d) => d._type === 'sanity.imageAsset')) {
    out.media.push({
      id: uuid(a._id), path: `${a.sha1hash}.${a.extension}`, mime: a.mimeType, size: a.size, sha1: a.sha1hash,
      width: a.metadata.dimensions.width, height: a.metadata.dimensions.height, created_at: a._createdAt,
    });
  }

  // Sanity holds every direction twice under different ids; one tag per title remains.
  const tagByRef = new Map();
  for (const d of documents.filter((x) => x._type === 'projectDirection')) {
    const id = uuid(`tag:${d.title}`);
    tagByRef.set(d._id, id);
    if (!out.tags.some((t) => t.id === id)) {
      out.tags.push({ id, title: each((l) => first(d.titleI18n?.[l], d.title)), position: out.tags.length });
    }
  }

  const projects = documents
    .filter((d) => d._type === 'project' && !d._id.startsWith('drafts.'))
    .sort((a, b) => (b.publishedAt ?? b._createdAt).localeCompare(a.publishedAt ?? a._createdAt));
  projects.forEach((p, position) => {
    const hero = p.hero ?? {};
    const agency = p.mockupBlock?.agency ?? {};
    const ba = p.beforeAfter ?? {};
    if (p.impact) throw new Error(`Project ${p.slug.current} has its own impact block; add its import first`);
    const field = (o, name) => each((l) => text(l, o[`${name}I18n`]?.[l], o[`${name}I18n`]?.ru, o[name]));
    const demo = Object.fromEntries(LOCALES.map((l) => [l, demoImpact(p.slug.current, l)]));

    out.works.push({
      id: p._id, kind: 'web', slug: p.slug.current, status: 'published', position,
      title: each((l) => text(l, l === 'ru' ? undefined : p.titleI18n?.[l], p.title)),
      excerpt: field(p, 'excerpt'), intro: field(hero, 'intro'), task_title: field(hero, 'taskTitle'),
      task: field(hero, 'taskText'), duration: field(hero, 'duration'), plan: field(hero, 'plan'),
      site_url: hero.ctaPrimary?.url ?? null, site_label: field(hero.ctaPrimary ?? {}, 'label'),
      cover_id: mediaId(p.mockupBlock?.mockup),
      show_agency: agency.enabled === true, agency_logo_id: mediaId(agency.logo),
      agency_name: each((l) => text(l, agency.name, agency.nameI18n?.[l], agency.nameI18n?.ru)),
      agency_note: field(agency, 'note'),
      show_before_after: ba.enabled === true, before_after_label: field(ba, 'label'),
      before_id: mediaId(ba.before), after_id: mediaId(ba.after),
      impact: demo.ru && {
        demo: true, author: each((l) => demo[l].author), quote: each((l) => demo[l].quote),
        solutions: demo.ru.solutions.map((_, i) => each((l) => demo[l].solutions[i])),
        metrics: demo.ru.metrics.map((_, i) => ({
          value: each((l) => demo[l].metrics[i].value), label: each((l) => demo[l].metrics[i].label),
        })),
      },
      published_at: p.publishedAt ?? p._createdAt, created_at: p._createdAt, updated_at: p._updatedAt,
    });
    (p.gallery ?? []).forEach((g, i) => out.work_images.push({
      id: uuid(`${p._id}:gallery:${i}`), work_id: p._id, media_id: mediaId(g.image), position: i, alt: field(g, 'alt'),
    }));
    (hero.directionRefs ?? []).forEach((r, i) => out.work_tags.push({ work_id: p._id, tag_id: tagByRef.get(r._ref), position: i }));
    (p.relatedProjects ?? []).forEach((r, i) => out.work_related.push({ work_id: p._id, related_id: r._ref, position: i }));
  });

  const posts = Object.fromEntries(LOCALES.map((l) => [l, postsFor(l)]));
  posts.ru.forEach((ru, i) => {
    const all = (name) => each((l) => posts[l][i][name]);
    out.posts.push({
      id: uuid(`post:${ru.slug}`), slug: ru.slug, status: 'published', category: ru.category, featured: ru.featured === true,
      title: all('title'), excerpt: all('excerpt'), content: each((l) => posts[l][i].content.map(toBlock)), cover_id: null,
      reading_time: ru.readingTime, seo_title: all('seoTitle'), seo_description: all('seoDescription'),
      seo_keywords: all('seoKeywords') ?? {}, published_at: ru.publishedAt, created_at: ru.publishedAt, updated_at: ru.publishedAt,
    });
  });

  out.legacy_documents = documents.map((d) => ({ id: d._id, type: d._type, body: d }));
  return out;
}
