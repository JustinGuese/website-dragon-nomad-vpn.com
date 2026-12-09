import { startCheckout } from '../lib/checkout';

function initBuyButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-buy]');

  buttons.forEach((button) => {
    if (button.dataset.bound === 'true') return;
    button.dataset.bound = 'true';

    button.addEventListener('click', async (e) => {
      e.preventDefault();
      const slug = button.getAttribute('data-buy');
      if (!slug) return;

      const wrapper = button.closest('.buy-button-wrapper') || button.parentElement;
      const errorRegion = wrapper?.querySelector<HTMLElement>('.buy-error');
      const labelEl = button.querySelector<HTMLElement>('.buy-button__text') ?? button;

      if (errorRegion) {
        errorRegion.textContent = '';
      }

      const originalText = labelEl.textContent ?? '';
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      labelEl.textContent = 'Preparing checkout…';

      try {
        const res = await startCheckout(slug);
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
    document.addEventListener('DOMContentLoaded', initBuyButtons);
  } else {
    initBuyButtons();
  }
  document.addEventListener('astro:after-swap', initBuyButtons);
}
