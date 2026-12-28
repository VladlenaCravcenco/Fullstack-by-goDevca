import { component$ } from '@builder.io/qwik';
import { localizePath, type Locale } from '~/lib/i18n';
import { services, servicesCopy } from '~/lib/services';
import { priceFrom } from '~/lib/servicePrice';
import './service-pages.css';

/** Links to the service pages; `except` leaves out the page that is already open. */
export const ServiceCards = component$<{ locale: Locale; except?: string }>(({ locale, except }) => (
  <ul class="sv-services">
    {services.filter((service) => service.slug !== except).map((service) => (
      <li key={service.slug}>
        <a class="sv-panel sv-service" href={localizePath(locale, `/services/${service.slug}/`)}>
          <h3>{service.text[locale].name}</h3>
          <p>{service.text[locale].summary}</p>
          <div class="sv-service__foot">
            <span>{priceFrom(service, locale)}</span>
            <span>{servicesCopy[locale].more} <span aria-hidden="true">→</span></span>
          </div>
        </a>
      </li>
    ))}
  </ul>
));
