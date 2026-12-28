import { component$ } from '@builder.io/qwik';
import { routeLoader$, useLocation, type DocumentHead } from '@builder.io/qwik-city';
import { ServiceCards } from '~/components/services/ServiceCards';
import { Photo } from '~/components/ui/Photo';
import { getWorks, type WorkCard } from '~/lib/content';
import { getLocaleFromPathname, localizePath, uiCopy } from '~/lib/i18n';
import { serviceJsonLd } from '~/lib/seo';
import { money } from '~/lib/servicePrice';
import { services, servicesCopy } from '~/lib/services';
import { previewUrl } from '~/lib/supabase';

const find = (slug: string) => services.find((service) => service.slug === slug);

export const useServiceWorks = routeLoader$<WorkCard[]>(async ({ params, status, url }) => {
  const service = find(params.service);
  if (!service) {
    status(404);
    return [];
  }
  try {
    const works = await getWorks(getLocaleFromPathname(url.pathname));
    return service.works.flatMap((slug) => works.filter((work) => work.slug === slug));
  } catch (error) {
    // The page is useful without the examples, so it still opens.
    console.error('Service works failed:', error);
    return [];
  }
});

export const head: DocumentHead = ({ params, url, resolveValue }) => {
  const locale = getLocaleFromPathname(url.pathname);
  const service = find(params.service);
  if (!service) return { title: uiCopy[locale].notFound };
  const text = service.text[locale];
  const cover = resolveValue(useServiceWorks).find((work) => work.cover)?.cover;
  return {
    title: text.seoTitle,
    meta: [
      { name: 'description', content: text.description },
      ...(cover ? [{ property: 'og:image', content: previewUrl(cover.path) }] : []),
    ],
    scripts: [{ props: { type: 'application/ld+json' }, script: serviceJsonLd(locale, service) }],
  };
};

export default component$(() => {
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const works = useServiceWorks().value;
  const service = find(loc.params.service);
  const copy = servicesCopy[locale];
  if (!service) return <div class="sv"><h1>{uiCopy[locale].notFound}</h1><ServiceCards locale={locale} /></div>;
  const text = service.text[locale];

  return (
    <article class="sv">
      <nav class="sv-crumbs" aria-label={copy.all}>
        <a href={localizePath(locale, '/services/')}>{copy.title}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.name}</span>
      </nav>

      <header class="sv-hero">
        <div>
          <h1>{text.title}</h1>
          <p class="sv-intro">{text.intro}</p>
        </div>
        <aside class="sv-panel sv-price">
          <h2>{copy.price}</h2>
          {service.prices.length ? (
            <ul>
              {service.prices.map((price) => (
                <li key={price.label.en}><span>{price.label[locale]}</span><strong>{copy.from} {money(price.from)}</strong></li>
              ))}
            </ul>
          ) : <p>{copy.onRequest}</p>}
          <a class="sv-btn" href={localizePath(locale, `/brief/?service=${service.slug}`)}>{copy.brief} <span aria-hidden="true">→</span></a>
        </aside>
      </header>

      <section>
        <h2>{copy.fit}</h2>
        <ul class="sv-fit">{text.fit.map((item) => <li class="sv-panel" key={item}>{item}</li>)}</ul>
      </section>

      <section>
        <h2>{copy.includes}</h2>
        <ul class="sv-grid">
          {text.includes.map(([title, description]) => (
            <li class="sv-panel" key={title}><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ul>
      </section>

      {works.length ? (
        <section>
          <h2>{copy.works}</h2>
          <ul class="sv-works">
            {works.map((work) => (
              <li key={work.id}>
                <a href={localizePath(locale, `/projects/${work.slug}/`)}>
                  {work.cover ? <Photo image={work.cover} alt={work.title} crop={3 / 2} sizes="(max-width: 700px) 100vw, 600px" /> : null}
                  <h3>{work.title}</h3>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2>{copy.steps}</h2>
        <ol class="sv-steps">
          {text.steps.map(([title, description]) => (
            <li class="sv-panel" key={title}><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ol>
      </section>

      <section>
        <h2>{copy.faq}</h2>
        <div class="sv-faq">
          {text.faq.map(([question, answer]) => (
            <details class="sv-panel" key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section>
        <h2>{copy.other}</h2>
        <ServiceCards locale={locale} except={service.slug} />
      </section>
    </article>
  );
});
