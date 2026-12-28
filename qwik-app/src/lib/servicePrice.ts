import type { Locale } from './i18n';
import { servicesCopy, type Service } from './services';

export const money = (amount: number) => `${String(amount).replace(/\B(?=(\d{3})+$)/g, ' ')} €`;

/** The lowest price of a service, or an empty string while no prices are set. */
export const priceFrom = (service: Service, locale: Locale) =>
  service.prices.length ? `${servicesCopy[locale].from} ${money(Math.min(...service.prices.map((p) => p.from)))}` : '';
