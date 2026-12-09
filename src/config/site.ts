import { defineSiteConfig } from '@justinguese/astro-kit/lib/site';

export const FUNNEL_SITE = 'dragonnomad';
export const FUNNEL_API =
  import.meta.env.PUBLIC_FUNNEL_API || 'https://ecommerce-api.datafortress.cloud';

export function apiUrl(path: string): string {
  const base = FUNNEL_API.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export const PRICE = {
  amount: 9.99,
  currency: 'EUR',
  display: '€9.99',
  period: 'month',
} as const;

export const TRIAL_DAYS = 7;

/** Stripe-hosted customer portal login: self-serve cancel, invoices, payment method. */
export const BILLING_PORTAL_URL = 'https://billing.stripe.com/p/login/eVq14m5Xm5Ot7jlcZK28800';
export const PRODUCT_SLUG = 'monthly';

export const store = {
  supportEmail: 'info@dragon-nomad-vpn.com',
  legal: {
    entity: 'DataFortress.cloud GmbH',
    address: 'Gewerbestraße 13, 82064 Straßlach-Dingharting',
    country: 'Germany',
    representative: 'Justin Guese',
    registerCourt: 'Amtsgericht München',
    registerNumber: 'HRB 307721',
    vatId: 'DE345185498',
  },
};

export const site = defineSiteConfig({
  name: 'Dragon Nomad VPN',
  legalName: 'DataFortress.cloud GmbH',
  url: 'https://dragon-nomad-vpn.com',
  description:
    'A VPN engineered for digital nomads in Southeast Asia working with Europe and the US: a custom Singapore relay with TCP acceleration for congested routes. 7-day free trial, then €9.99/month.',
  locale: 'en_US',
  lang: 'en',
  privacyHref: '/privacy',
  ogImage: '/og-image.png',
  ga4Id: import.meta.env.PUBLIC_GA4_ID || undefined,
  metaPixelId: import.meta.env.PUBLIC_META_PIXEL_ID || undefined,
});
