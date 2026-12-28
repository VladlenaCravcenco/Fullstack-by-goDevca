import { component$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import './ProjectsSection.css';
import { GlassEffect } from '~/components/ui/GlassEffect';
import { Photo } from '~/components/ui/Photo';
import type { WorkCard } from '~/lib/content';
import { getLocaleFromPathname, localizePath } from '~/lib/i18n';

export default component$(({ projects }: { projects: WorkCard[] }) => {
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const copy = {
    ru: {
      title: ['От идеи', 'до результата'],
      description: 'Каждый кейс, это полноценная работа с дизайном, разработкой, CMS, SEO и запуском.',
      cta: 'посмотреть проекты',
    },
    ro: {
      title: ['De la idee', 'la rezultat'],
      description: 'Fiecare caz este o lucrare completă cu design, dezvoltare, CMS, SEO și lansare.',
      cta: 'vezi proiectele',
    },
    en: {
      title: ['From idea', 'to launch'],
      description: 'Each case study is a full scope project covering design, development, CMS, SEO and launch.',
      cta: 'view projects',
    },
  }[locale];

  return (
    <section class="projects" id="projects">
      <div class="container">
        <div class="projects__head">
          <h2 class="projects__title">
            {copy.title[0]}
            <br />
            {copy.title[1]}
          </h2>

          <p class="projects__desc">{copy.description}</p>

          <GlassEffect class="projects__btn">
            <a href={localizePath(locale, '/projects')} rel="external">
              {copy.cta}
            </a>
          </GlassEffect>
        </div>

        <div class="projects__grid">
          {projects.map((p) => {
            return (
              <a href={localizePath(locale, `/projects/${p.slug}`)} key={p.id} class="pCard">
                <div class="pCard__media">
                  {p.cover ? (
                    <Photo class="pCard__img" image={p.cover} alt={p.title} crop={16 / 9} sizes="(max-width: 900px) 100vw, 700px" />
                  ) : (
                    <div class="pCard__img pCard__placeholder" aria-hidden="true" />
                  )}
                </div>

                <div class="pCard__body">
                  <h3 class="pCard__title">{p.title}</h3>

                  <div class="pCard__meta" />

                  <div class="pCard__tags">
                    {p.directions.slice(0, 4).map((d) => (
                      <span class="pTag" key={d.value}>{d.label}</span>
                    ))}
                    <span class="pArrow" aria-hidden="true">→</span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
});
