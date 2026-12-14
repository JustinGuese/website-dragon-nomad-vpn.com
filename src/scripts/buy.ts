import { startCheckout } from '../lib/checkout';

// Stripe shows a prefilled email as fixed, so a typo has to be caught here.
const DOMAIN_TYPOS: Record<string, string> = {
  'gail.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'hotmai.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
};

function suggestEmail(email: string): string | null {
  const [local, domain] = email.split('@');
  const fixed = DOMAIN_TYPOS[domain?.toLowerCase() ?? ''];
  return fixed ? `${local}@${fixed}` : null;
}

function initBuyForms(): void {
  const forms = document.querySelectorAll<HTMLFormElement>('form[data-buy]');

  forms.forEach((form) => {
    if (form.dataset.bound === 'true') return;
    form.dataset.bound = 'true';

    const input = form.querySelector<HTMLInputElement>('.buy-email');
    const suggest = form.querySelector<HTMLButtonElement>('.buy-suggest');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!input || !suggest || !button) return;
    // The address already warned about: submitting it again keeps it as typed.
    let warned = '';

    input.addEventListener('input', () => {
      suggest.hidden = true;
    });
    suggest.addEventListener('click', () => {
      input.value = suggest.dataset.email ?? input.value;
      suggest.hidden = true;
      input.focus();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const slug = form.getAttribute('data-buy');
      const email = input.value.trim();
      if (!slug || !email) return;

      const fixed = suggestEmail(email);
      if (fixed && warned !== email) {
        warned = email;
        suggest.dataset.email = fixed;
        suggest.textContent = `Did you mean ${fixed}? Tap to fix.`;
        suggest.hidden = false;
        return;
      }

      const errorRegion = form.querySelector<HTMLElement>('.buy-error');
      const labelEl = button.querySelector<HTMLElement>('.buy-button__text') ?? button;

      if (errorRegion) {
        errorRegion.textContent = '';
      }

      const originalText = labelEl.textContent ?? '';
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      labelEl.textContent = 'Preparing checkout…';

      try {
        const res = await startCheckout(slug, email);
        if (!res.ok) {
          if (errorRegion) {
            errorRegion.textContent = res.message;
          }
          button.disabled = false;
          button.removeAttribute('aria-busy');
          labelEl.textContent = originalText;
        }
      } catch {
        if (errorRegion) {
          errorRegion.textContent = 'Checkout is temporarily unavailable. Please try again.';
        }
        button.disabled = false;
        button.removeAttribute('aria-busy');
        labelEl.textContent = originalText;
      }
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBuyForms);
  } else {
    initBuyForms();
  }
  document.addEventListener('astro:after-swap', initBuyForms);
}
