import { defaultLocale, locales, localizePath, stripLocalePrefix, type Locale } from './i18n';
import { servicesCopy, type Service } from './services';

export const SITE_ORIGIN = 'https://www.godevca.com';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/og-cover.jpg`;

export const ogLocale: Record<Locale, string> = { ru: 'ru_RU', ro: 'ro_RO', en: 'en_US' };

/** Absolute public URL of a page, without query, always with a trailing slash (as the router serves it). */
export function pageUrl(locale: Locale, pathname: string): string {
  const path = localizePath(locale, pathname);
  return `${SITE_ORIGIN}${path.endsWith('/') ? path : `${path}/`}`;
}

/** Every language version of a page, plus x-default. */
export function pageAlternates(pathname: string): { hreflang: string; href: string }[] {
  const path = stripLocalePrefix(pathname);
  return [
    ...locales.map((locale) => ({ hreflang: locale as string, href: pageUrl(locale, path) })),
    { hreflang: 'x-default', href: pageUrl(defaultLocale, path) },
  ];
}

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);

export function buildSitemap(pages: { path: string; lastmod?: string }[]): string {
  const urls = pages.flatMap(({ path, lastmod }) => {
    const links = pageAlternates(path)
      .map(({ hreflang, href }) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(href)}"/>`)
      .join('');
    return locales.map(
      (locale) =>
        `<url><loc>${escapeXml(pageUrl(locale, path))}</loc>${lastmod ? `<lastmod>${escapeXml(lastmod)}</lastmod>` : ''}${links}</url>`,
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

/** JSON-LD for the home page. Only facts that are already published on the site. */
export function homeJsonLd(locale: Locale, description: string): string {
  const person = `${SITE_ORIGIN}/#person`;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: 'godevca',
        inLanguage: [...locales],
        publisher: { '@id': person },
      },
      {
        '@type': 'Person',
        '@id': person,
        name: 'Vladlena Cravcenco',
        alternateName: ['Cravcenco Vladlena', 'Кравченко Владлена', 'godevca'],
        url: pageUrl(locale, '/'),
        image: DEFAULT_OG_IMAGE,
        description,
        jobTitle: 'Web designer & frontend developer',
        knowsAbout: ['Web design', 'Frontend development', 'Figma', 'React', 'Qwik', 'Sanity CMS', 'SEO'],
        sameAs: [
          'https://www.linkedin.com/in/vladlena-cravcenco/',
          'https://instagram.com/godevca',
          'https://github.com/VladlenaCravcenco',
          'https://www.upwork.com/freelancers/~011348261026e68780',
        ],
      },
    ],
  }).replace(/</g, '\\u003c');
}

export function serviceJsonLd(locale: Locale, service: Service): string {
  const text = service.text[locale];
  const copy = servicesCopy[locale];
  const url = pageUrl(locale, `/services/${service.slug}/`);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        url,
        name: text.title,
        serviceType: text.name,
        description: text.description,
        provider: { '@type': 'Person', '@id': `${SITE_ORIGIN}/#person`, name: 'Vladlena Cravcenco', url: `${SITE_ORIGIN}/` },
        areaServed: locale === 'en' ? { '@type': 'Place', name: 'Europe' } : { '@type': 'Country', name: 'Moldova' },
        ...(service.prices.length && {
          offers: service.prices.map((price) => ({
            '@type': 'Offer',
            name: price.label[locale],
            priceSpecification: { '@type': 'PriceSpecification', minPrice: price.from, priceCurrency: 'EUR' },
          })),
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [[copy.home, '/'], [copy.title, '/services/'], [text.name, `/services/${service.slug}/`]].map(([name, path], i) => ({
          '@type': 'ListItem', position: i + 1, name, item: pageUrl(locale, path),
        })),
      },
    ],
  }).replace(/</g, '\\u003c');
}
