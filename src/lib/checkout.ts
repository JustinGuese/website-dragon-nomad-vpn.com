import {
  ATTRIBUTION_FIELDS,
  DEFAULT_ATTRIBUTION_KEY,
  type AttributionField,
} from '@justinguese/astro-kit/lib/attribution';
import { FUNNEL_SITE, apiUrl } from '../config/site';
import { hasAdsConsent, productParams, rememberPurchase, track } from './pixel';

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function readAttribution(): Partial<Record<AttributionField, string>> {
  try {
    const raw = localStorage.getItem(DEFAULT_ATTRIBUTION_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<Record<AttributionField, string>> = {};
    for (const field of ATTRIBUTION_FIELDS) {
      const val = parsed[field];
      if (typeof val === 'string' && val.length > 0) {
        out[field] = val;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export type CheckoutResult = { ok: true } | { ok: false; message: string };

/**
 * Initiates a Stripe checkout session for `slug` through the funnel API.
 * Sends `event_id` and `_fbp`/`_fbc` so backend CAPI and browser Pixel deduplicate.
 */
export async function startCheckout(slug: string, email: string): Promise<CheckoutResult> {
  const eventId = crypto.randomUUID();
  const fbp = readCookie('_fbp');
  const fbc = readCookie('_fbc');
  const attribution = readAttribution();

  track('InitiateCheckout', productParams(slug), eventId);

  let response: Response;
  try {
    response = await fetch(apiUrl('/v1/checkout/session'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: FUNNEL_SITE,
        produkt: slug,
        email,
        event_id: eventId,
        fbp,
        fbc,
        page: window.location.href,
        ads_consent: hasAdsConsent(),
        ...attribution,
      }),
    });
  } catch {
    return {
      ok: false,
      message: 'Checkout is temporarily unavailable. Please try again.',
    };
  }

  if (!response.ok) {
    const message =
      response.status === 404
        ? "This plan isn't available right now."
        : 'Checkout is temporarily unavailable. Please try again.';
    return { ok: false, message };
  }

  const data = (await response.json()) as { url: string };
  rememberPurchase(slug, eventId);
  window.location.href = data.url;
  return { ok: true };
}
