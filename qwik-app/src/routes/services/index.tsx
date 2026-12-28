import { component$ } from '@builder.io/qwik';
import { useLocation, type DocumentHead } from '@builder.io/qwik-city';
import { ServiceCards } from '~/components/services/ServiceCards';
import { getLocaleFromPathname, localizePath } from '~/lib/i18n';
import { servicesCopy } from '~/lib/services';

export const head: DocumentHead = ({ url }) => {
  const copy = servicesCopy[getLocaleFromPathname(url.pathname)];
  return { title: copy.seoTitle, meta: [{ name: 'description', content: copy.description }] };
};

export default component$(() => {
  const locale = getLocaleFromPathname(useLocation().url.pathname);
  const copy = servicesCopy[locale];
  return (
    <div class="sv">
      <header class="sv-head">
        <h1>{copy.title}</h1>
        <p class="sv-intro">{copy.intro}</p>
        <a class="sv-btn" href={localizePath(locale, '/brief')}>{copy.brief} <span aria-hidden="true">→</span></a>
      </header>
      <h2 class="sv-hidden">{copy.all}</h2>
      <ServiceCards locale={locale} />
    </div>
  );
});
