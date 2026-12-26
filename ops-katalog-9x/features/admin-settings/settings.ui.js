import { escapeHtml } from '../../../src/shared/js/helpers.js';
import { buildWhatsAppUrl } from '../../../src/features/order/order.service.js';

export function renderSettingsSection(container, db, onChange) {
  const settings = db.settings || {};

  function getPreviewText(currentSettings) {
    const sampleTpl = db.templates?.[0] || {
      title: 'Selamat Ulang Tahun Card',
      price: 35000,
      demoUrl: 'https://example.com/demo',
    };
    const catName = db.categories?.[0]?.name || 'Ulang Tahun';
    const url = buildWhatsAppUrl({
      template: sampleTpl,
      categoryName: catName,
      settings: currentSettings,
    });
    return decodeURIComponent(new URL(url).searchParams.get('text') || '');
  }

  container.innerHTML = `
    <div class="panel">
      <div class="panel__head">
        <h2>Pengaturan WhatsApp &amp; Teks Order</h2>
      </div>

      <form id="settings-form" class="form-grid settings-form">
        <div class="form-field">
          <label for="set-store-name">Nama Toko</label>
          <input id="set-store-name" name="storeName" value="${escapeHtml(settings.storeName || '')}" required />
        </div>

        <div class="form-field">
          <label for="set-wa-number">Nomor WhatsApp Admin (format 628...)</label>
          <input id="set-wa-number" name="whatsappNumber" value="${escapeHtml(settings.whatsappNumber || '')}" required />
        </div>

        <div class="form-field">
          <label for="set-msg-template">Template Teks Order WA</label>
          <textarea id="set-msg-template" name="orderMessageTemplate" rows="6">${escapeHtml(settings.orderMessageTemplate || '')}</textarea>
          <small class="form-hint">
            Placeholder: {storeName}, {title}, {category}, {price}, {demoUrl}
          </small>
        </div>

        <button type="submit" class="btn btn--primary">Simpan ke Draft</button>
      </form>

      <div class="wa-preview">
        <small><strong>Live Preview Pesan</strong></small>
        <pre id="wa-preview-text">${escapeHtml(getPreviewText(settings))}</pre>
      </div>
    </div>
  `;

  const form = container.querySelector('#settings-form');
  const previewEl = container.querySelector('#wa-preview-text');

  form.addEventListener('input', () => {
    const draftSettings = {
      ...db.settings,
      storeName: form.storeName.value,
      whatsappNumber: form.whatsappNumber.value,
      orderMessageTemplate: form.orderMessageTemplate.value,
    };
    previewEl.textContent = getPreviewText(draftSettings);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    db.settings = {
      ...db.settings,
      storeName: form.storeName.value.trim(),
      whatsappNumber: form.whatsappNumber.value.replace(/\D/g, ''),
      orderMessageTemplate: form.orderMessageTemplate.value,
    };
    onChange?.();
    alert('Pengaturan tersimpan di draft.');
  });
}