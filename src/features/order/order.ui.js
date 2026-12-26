import { escapeHtml, formatRupiah, sanitizeUrl } from '../../shared/js/helpers.js';
import { buildWhatsAppUrl } from './order.service.js';

export function createOrderSheet({ onClose } = {}) {
  const el = document.createElement('div');
  el.className = 'sheet-backdrop';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Form Order WhatsApp');

  function open({ template, categoryName, settings }) {
    const waUrl = buildWhatsAppUrl({ template, categoryName, settings });
    const message = new URL(waUrl).searchParams.get('text') || '';

    el.innerHTML = `
      <div class="sheet">
        <div class="sheet__head">
          <h2>Konfirmasi Order</h2>
          <button type="button" class="icon-btn" data-action="close" aria-label="Tutup">✕</button>
        </div>

        <div class="order-summary">
          <img
            src="${escapeHtml(sanitizeUrl(template.thumbnail, 'assets/images/placeholder-template.svg'))}"
            alt="${escapeHtml(template.title)}"
          />
          <div>
            <strong>${escapeHtml(template.title)}</strong>
            <p>${escapeHtml(categoryName)}</p>
            <span class="price-now">${formatRupiah(template.price)}</span>
          </div>
        </div>

        <div class="sheet__preview">
          <small>Pratinjau Pesan WA</small>
          <pre>${escapeHtml(message)}</pre>
        </div>

        <a
          href="${escapeHtml(waUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--primary sheet__cta"
        >
          Order via WhatsApp
        </a>
      </div>
    `;

    el.querySelector('[data-action="close"]').addEventListener('click', close);
    el.querySelector('.order-summary img').addEventListener('error', (event) => {
      const image = event.currentTarget;
      if (image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = 'true';
      image.src = 'assets/images/placeholder-template.svg';
    });

    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (el.hidden) return;
    el.hidden = true;
    document.body.style.overflow = '';
    onClose?.();
  }

  el.addEventListener('click', (event) => {
    if (event.target === el) close();
  });

  return { el, open, close };
}
