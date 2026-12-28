import type { RequestHandler } from '@builder.io/qwik-city';
import { getSitemapEntries } from '~/lib/content';
import { buildSitemap } from '~/lib/seo';
import { services } from '~/lib/services';

export const onGet: RequestHandler = async ({ send, headers }) => {
  let entries: Awaited<ReturnType<typeof getSitemapEntries>>;
  try {
    entries = await getSitemapEntries();
  } catch (error) {
    // Better no sitemap for a while than one that is missing pages.
    console.error('Sitemap failed:', error);
    headers.set('Cache-Control', 'no-store');
    send(503, 'Temporarily unavailable');
    return;
  }

  headers.set('Content-Type', 'application/xml; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=3600');
  send(
    200,
    buildSitemap([
      { path: '/' },
      { path: '/services' },
      ...services.map(({ slug }) => ({ path: `/services/${slug}` })),
      { path: '/projects' },
      { path: '/blog' },
      { path: '/brief' },
      ...entries.works.map(({ slug, updatedAt }) => ({ path: `/projects/${slug}`, lastmod: updatedAt })),
      ...entries.posts.map(({ slug, updatedAt }) => ({ path: `/blog/${slug}`, lastmod: updatedAt })),
    ]),
  );
};
