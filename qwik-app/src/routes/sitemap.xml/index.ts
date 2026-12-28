import type { RequestHandler } from '@builder.io/qwik-city';
import { getSeededBlogPosts } from '~/lib/blogSeed';
import { defaultLocale } from '~/lib/i18n';
import { sanity } from '~/lib/sanity';
import { buildSitemap } from '~/lib/seo';

type Entry = { slug: string; updatedAt: string };

const QUERY = `{
  "projects": *[_type=="project" && defined(slug.current)]{ "slug": slug.current, "updatedAt": _updatedAt },
  "posts": *[_type=="post" && defined(slug.current) && (count(content.ru) > 0 || count(content.ro) > 0 || count(content.en) > 0 || count(content) > 0)]{ "slug": slug.current, "updatedAt": _updatedAt }
}`;

export const onGet: RequestHandler = async ({ send, headers }) => {
  let projects: Entry[] = [];
  let posts: Entry[] = [];
  let complete = true;
  try {
    ({ projects, posts } = await sanity.fetch<{ projects: Entry[]; posts: Entry[] }>(QUERY));
  } catch (error: any) {
    complete = false;
    console.error('Sanity SITEMAP fetch failed:', error?.message || error);
  }

  const cmsPosts = new Set(posts.map((post) => post.slug));
  const seededPosts = getSeededBlogPosts(defaultLocale).filter((post) => !cmsPosts.has(post.slug));

  headers.set('Content-Type', 'application/xml; charset=utf-8');
  // Do not cache a list that is missing the CMS pages.
  headers.set('Cache-Control', complete ? 'public, max-age=0, s-maxage=3600' : 'no-store');
  send(
    200,
    buildSitemap([
      { path: '/' },
      { path: '/projects' },
      { path: '/blog' },
      { path: '/brief' },
      ...projects.map(({ slug, updatedAt }) => ({ path: `/projects/${slug}`, lastmod: updatedAt })),
      ...posts.map(({ slug, updatedAt }) => ({ path: `/blog/${slug}`, lastmod: updatedAt })),
      ...seededPosts.map(({ slug }) => ({ path: `/blog/${slug}` })),
    ]),
  );
};
