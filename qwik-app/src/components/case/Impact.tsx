import { component$ } from '@builder.io/qwik';
import type { Locale } from '~/lib/i18n';
import { urlFor } from '~/lib/imageUrl';
import './impact.css';

type ImpactData = {
  heading?: string;
  quote?: string;
  author?: string;
  photo?: { asset?: { _ref: string } };
  role?: string;
  demo?: boolean;
  solutions?: string[];
  metrics?: { value: string; label: string }[];
};

export const Impact = component$(({data, locale}: {data: ImpactData; locale: Locale}) => {
  const defaultHeading = {
    ru: 'Снимаю вашу головную боль',
    ro: 'Te scap de bătăile de cap',
    en: 'I take care of your biggest headache',
  }[locale];
  const solutions = data.solutions?.filter(Boolean) ?? [];
  const metrics = data.metrics?.filter(m => m?.value && m.label) ?? [];
  if (!solutions.length && !metrics.length && !data.quote) return null;

  return (
    <section class="impact">
      <div class="impact__intro">
        <h2>{data.heading || defaultHeading}</h2>
        {data.quote && (
          <figure>
            <figcaption>
              {data.photo?.asset ? (
                <img width="54" height="54" loading="lazy" src={urlFor(data.photo).width(144).height(144).url()} alt="" />
              ) : data.author && (
                <span aria-hidden="true">{data.author.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('')}</span>
              )}
              <div>
                <strong>{data.author}</strong>
                {data.role && <small>{data.role}</small>}
              </div>
            </figcaption>
            <blockquote>{data.quote}</blockquote>
          </figure>
        )}
      </div>
      {!!solutions.length && (
        <ul>
          {solutions.map((task,i) => (
            <li key={i}>
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <circle cx="11" cy="11" r="11" fill="white"/>
                <path d="M6 11h10m-4-4 4 4-4 4" fill="none" stroke="#252528" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              {task}
            </li>
          ))}
        </ul>
      )}
      {!!metrics.length && (
        <div class="impact__results">
          <dl>
            {metrics.map((m,i) => (
              <div key={i}><dt>{m.label}</dt><dd>{m.value}</dd></div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
});
