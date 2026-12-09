import { CONSENT_EVENT, CONSENT_STORAGE_KEY } from '@justinguese/astro-kit/lib/consent';
import { PRICE, PRODUCT_SLUG, site } from '../config/site';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const PENDING_PURCHASE_KEY = 'dn_pending_purchase';

export function hasAdsConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function productParams(slug: string) {
  return {
    content_ids: [slug],
    content_type: 'product',
    content_name: slug === PRODUCT_SLUG ? `${site.name} — Monthly` : slug,
    value: PRICE.amount,
    currency: PRICE.currency,
    num_items: 1,
  };
}

export function track(event: string, params: object, eventID?: string): void {
  if (typeof window.fbq !== 'function') return;
  window.fbq('track', event, params, ...(eventID ? [{ eventID }] : []));
}

/** Runs `fn` once: now if consent is stored, otherwise when the visitor accepts. */
export function whenConsented(fn: () => void): void {
  if (hasAdsConsent()) {
    fn();
    return;
  }
  let done = false;
  window.addEventListener(CONSENT_EVENT, (e) => {
    if (done || !(e as CustomEvent<{ accepted: boolean }>).detail.accepted) return;
    done = true;
    fn();
  });
}

/** Kept across the redirect to Stripe so /thanks fires Purchase with the matching eventID. */
export function rememberPurchase(slug: string, eventId: string): void {
  try {
    sessionStorage.setItem(
      PENDING_PURCHASE_KEY,
      JSON.stringify({ eventId, params: productParams(slug) }),
    );
  } catch {
    // Storage blocked: the server-side webhook still reports the event.
  }
}

/** Uses the same eventID as the backend webhook so Meta deduplicates browser + CAPI. */
export function trackPendingPurchase(): void {
  whenConsented(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_PURCHASE_KEY);
      if (!raw) return;
      sessionStorage.removeItem(PENDING_PURCHASE_KEY);
      const { eventId, params } = JSON.parse(raw) as {
        eventId: string;
        params: Record<string, unknown>;
      };
      if (eventId && params) {
        track('Purchase', params, eventId);
      }
    } catch {
      // Storage blocked or malformed payload; server-side Purchase still fires.
    }
  });
}
