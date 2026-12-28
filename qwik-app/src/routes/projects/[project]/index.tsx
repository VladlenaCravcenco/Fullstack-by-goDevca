import { component$ } from '@builder.io/qwik';
import { routeLoader$, type DocumentHead, useLocation } from '@builder.io/qwik-city';
import { Impact } from '~/components/case/Impact';
import { Photo } from '~/components/ui/Photo';
import { getWork, type Work } from '~/lib/content';
import { uiCopy, getLocaleFromPathname, localizePath } from '~/lib/i18n';
import { previewUrl } from '~/lib/supabase';
import './project-page.css';

export const useProject = routeLoader$<Work | null>(async ({ params, status, url }) => {
  try {
    const work = await getWork(params.project, getLocaleFromPathname(url.pathname));
    if (!work) status(404);
    return work;
  } catch (error) {
    // 503 tells search engines to come back later instead of dropping the page.
    console.error('Work failed:', error);
    status(503);
    return null;
  }
});

export default component$(() => {
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const p = useProject().value;
  if (!p) return <section class="case"><h1>{uiCopy[locale].notFound}</h1></section>;

  const internalPath = p.siteUrl.match(/^https:\/\/(?:www\.)?godevca\.com(\/.*)?$/)?.[1];
  const primaryHref = internalPath ? localizePath(locale, internalPath) : p.siteUrl;
  const impact = p.impact ? <Impact data={p.impact} locale={locale} /> : null;
  const copy = {
    ru: {
      visit: 'перейти на сайт',
      brief: 'Заполнить бриф',
      taskLabel: 'Задача:',
      duration: 'продолжительность:',
      plan: 'План:',
      relatedKicker: 'посмотреть',
      relatedTitle: 'ЕЩЕ ПРОЕКТЫ',
    },
    ro: {
      visit: 'deschide site-ul',
      brief: 'Completează brief-ul',
      taskLabel: 'Sarcina:',
      duration: 'durată:',
      plan: 'Plan:',
      relatedKicker: 'vezi',
      relatedTitle: 'ALTE PROIECTE',
    },
    en: {
      visit: 'visit website',
      brief: 'Fill out the brief',
      taskLabel: 'Task:',
      duration: 'duration:',
      plan: 'Plan:',
      relatedKicker: 'see',
      relatedTitle: 'MORE PROJECTS',
    },
  }[locale];

  return (
    <article class="case">
      {/* HERO TOP */}
      <header class="case-hero">
        <div class="case-hero__grid">
          {/* LEFT */}
          <div class="case-hero__left">
            {p.directions.length ? (
              <ul class="case-tags" aria-label={uiCopy[locale].tags}>
                {p.directions.slice(0, 6).map((d) => (
                  <li class="case-tag" key={d.value}>
                    {d.label}
                  </li>
                ))}
              </ul>
            ) : null}

            <h1 class="case-title">{p.title}</h1>

            {p.intro ? <p class="case-intro">{p.intro}</p> : null}

            {p.task ? (
              <div class="case-task">
                <div class="case-task__label">{copy.taskLabel}</div>
                <div class="case-task__text">{p.task}</div>
              </div>
            ) : null}

            <div class="case-actions">
              {p.siteUrl ? (
                <a
                  class="btn btn--light"
                  href={primaryHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  {p.siteLabel || copy.visit}
                </a>
              ) : null}

              <a class="btn btn--dark" href={localizePath(locale, '/brief')}>
                <span>{copy.brief}</span>
                <span class="btn__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* RIGHT META */}
          <aside class="case-hero__right" aria-label={uiCopy[locale].meta}>
            <div class="case-miniMeta">
              <div class="case-miniMeta__row">
                <div class="case-miniMeta__label">{copy.duration}</div>
                <div class="case-miniMeta__value">{p.duration || '—'}</div>
              </div>
              <div class="case-miniMeta__row">
                <div class="case-miniMeta__label">{copy.plan}</div>
                <div class="case-miniMeta__value">{p.plan || '—'}</div>
              </div>
            </div>
          </aside>
        </div>
      </header>

      {/* BIG MOCKUP */}
      {p.cover ? (
        <section class="case-mock">
          <div class="case-mock__card">
            <Photo class="case-mock__img" image={p.cover} alt={`${p.title} — ${uiCopy[locale].mockup}`} sizes="100vw" eager />
          </div>

          {p.agency ? (
            <div class="case-agency">
              {p.agency.logo ? (
                <div class="case-agency__logo">
                  <Photo image={p.agency.logo} alt={p.agency.name || uiCopy[locale].agency} sizes="80px" />
                </div>
              ) : (
                <div
                  class="case-agency__logo case-agency__logo--placeholder"
                  aria-hidden="true"
                />
              )}

              <div class="case-agency__text">
                <div class="case-agency__name">
                  {p.agency.name}
                </div>
                {p.agency.note ? (
                  <div class="case-agency__note">{p.agency.note}</div>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {p.cover || !p.gallery.length ? impact : null}
      {/* GALLERY */}
      {p.gallery.length ? (
        <section class="case-gallery">
          {p.gallery.map((item, i) => (
            <div key={i}>
              <div class="case-shot">
              <Photo image={item.image} alt={item.alt || `${p.title} — ${uiCopy[locale].screen} ${i + 1}`} sizes="100vw" />
              </div>
              {!p.cover && i === 0 ? impact : null}
            </div>
          ))}
        </section>
      ) : null}

      {/* RELATED */}
      {p.related.length ? (
        <section class="case-related">
          <div class="case-related__head">
            <div class="case-related__kicker">{copy.relatedKicker}</div>
            <h2 class="case-related__title">{copy.relatedTitle}</h2>
          </div>

          <div class="related-grid">
            {p.related.slice(0, 6).map((rp) => (
              <a class="related-card" href={localizePath(locale, `/projects/${rp.slug}`)} key={rp.slug}>
                <div class="related-card__media">
                  {rp.cover ? <Photo image={rp.cover} alt={rp.title} sizes="(max-width: 900px) 100vw, 50vw" /> : null}
                </div>

                <div class="related-card__foot">
                  <div class="related-card__name">{rp.title}</div>
                  {rp.directions.length ? (
                    <div class="related-card__tags" aria-label={uiCopy[locale].tags}>
                      {rp.directions.slice(0, 2).map((d) => (
                        <span class="related-card__tag" key={d.value}>
                          {d.label}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
});

export const head: DocumentHead = ({ resolveValue, url }) => {
  const p = resolveValue(useProject);
  return {
    title: p ? `${p.title} | godevca` : uiCopy[getLocaleFromPathname(url.pathname)].project,
    meta: [
      { name: 'description', content: p ? p.intro || p.excerpt : '' },
      ...(p?.cover ? [{ property: 'og:image', content: previewUrl(p.cover.path) }] : []),
    ],
  };
};
