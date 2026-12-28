import { component$ } from '@builder.io/qwik';
import { routeLoader$, useLocation, type DocumentHead } from '@builder.io/qwik-city';
import Blog from '~/components/blog/blog-section';
import { Photo } from '~/components/ui/Photo';
import type { BlogListItem } from '~/lib/blog';
import { getPosts, getWorks, type WorkCard } from '~/lib/content';
import { getLocaleFromPathname, localizePath } from '~/lib/i18n';
import './projects-page.css';

export const useProjects = routeLoader$<{ works: WorkCard[]; posts: BlogListItem[] }>(async ({ url, status }) => {
  const locale = getLocaleFromPathname(url.pathname);
  try {
    const [works, posts] = await Promise.all([getWorks(locale), getPosts(locale)]);
    return { works, posts };
  } catch (error) {
    console.error('Works list failed:', error);
    status(503);
    return { works: [], posts: [] };
  }
});

export const head: DocumentHead = ({ url }) => {
  const copy = {
    ru: {
      title: 'Проекты: сайты, лендинги и веб-приложения | godevca',
      description: 'Портфолио Владлены Кравченко: сайты, лендинги и веб-приложения. В кейсах описаны задача, дизайн и разработка.',
    },
    ro: {
      title: 'Proiecte: site-uri, landing page-uri și aplicații web | godevca',
      description: 'Portofoliul Vladlenei Cravcenco: site-uri, landing page-uri și aplicații web, cu sarcina, designul și dezvoltarea fiecărui proiect.',
    },
    en: {
      title: 'Projects: websites, landing pages and web apps | godevca',
      description: 'Portfolio of Vladlena Cravcenco: websites, landing pages and web apps, with the brief, design and development behind each project.',
    },
  }[getLocaleFromPathname(url.pathname)];

  return {
    title: copy.title,
    meta: [{ name: 'description', content: copy.description }],
  };
};

export default component$(() => {
  const { works, posts } = useProjects().value;
  const { url } = useLocation();
  const locale = getLocaleFromPathname(url.pathname);
  const requestedDirection = (url.searchParams.get('direction') ?? url.searchParams.get('tag') ?? '').trim();
  const copy = {
    ru: { title: 'Проекты', all: 'Все', kinds: 'Вид работ', web: 'Веб-разработка', graphic: 'Графдизайн' },
    ro: { title: 'Proiecte', all: 'Toate', kinds: 'Tipul lucrării', web: 'Web', graphic: 'Design grafic' },
    en: { title: 'Projects', all: 'All', kinds: 'Type of work', web: 'Web', graphic: 'Graphic design' },
  }[locale];

  // The switch between kinds appears once there is something to switch to.
  const kinds = (['web', 'graphic'] as const).filter((kind) => works.some((w) => w.kind === kind));
  const activeKind = kinds.length > 1 ? kinds.find((kind) => kind === url.searchParams.get('kind')) : undefined;
  const projects = activeKind ? works.filter((w) => w.kind === activeKind) : works;
  const link = (kind?: string, direction?: string) => {
    const query = new URLSearchParams({ ...(kind && { kind }), ...(direction && { direction }) }).toString();
    return localizePath(locale, `/projects/${query && `?${query}`}`);
  };

  const availableDirections = [...new Map(projects.flatMap((p) => p.directions.map((d) => [d.value, d] as const))).values()]
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const activeTag = availableDirections.find((d) => d.value === requestedDirection || d.label.toLowerCase() === requestedDirection.toLowerCase())?.value ?? '';
  const filtered = activeTag
    ? projects.filter((p) => p.directions.some((d) => d.value === activeTag))
    : projects;

  return (
    <section class="projects-page">
      <header class="projects-head">
        <h1>{copy.title}</h1>

        {kinds.length > 1 ? (
          <nav class="project-directions" aria-label={copy.kinds}>
            {[undefined, ...kinds].map((kind) => (
              <a
                key={kind ?? 'all'}
                href={link(kind)}
                class={{ "project-direction": true, active: activeKind === kind }}
                aria-current={activeKind === kind ? "page" : undefined}
              >
                {kind ? copy[kind] : copy.all}
              </a>
            ))}
          </nav>
        ) : null}

        <nav class="project-directions" aria-label={copy.title}>
          <a href={link(activeKind)} class={{ "project-direction": true, active: !activeTag }} aria-current={!activeTag ? "page" : undefined}>
            {copy.all}
          </a>

          {availableDirections.map(({ value: t, label }) => (
            <a
              key={t}
              href={link(activeKind, t)}
              class={{ "project-direction": true, active: activeTag === t }}
              aria-current={activeTag === t ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <div class="grid">
        {filtered.map((p) => {
          return (
            <a href={localizePath(locale, `/projects/${p.slug}`)} class="card" key={p.id}>
              {p.cover ? <Photo image={p.cover} alt={p.title} crop={3 / 2} sizes="(max-width: 700px) 100vw, 450px" /> : null}

              <div class="body">
                <h3>{p.title}</h3>

                {p.excerpt ? <p>{p.excerpt}</p> : null}

                {p.directions.length ? (
                  <ul class="mini-tags">
                    {p.directions.map((direction) => (
                      <li key={direction.value}>{direction.label}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </a>
          );
        })}
      </div>

      <Blog posts={posts} />
    </section>
  );
});
