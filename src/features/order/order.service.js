import { formatRupiah } from '../../shared/js/helpers.js';

export function buildWhatsAppUrl({ template, categoryName, settings }) {
  const rawNumber = String(settings?.whatsappNumber || '').replace(/\D/g, '');
  const rawTemplate =
    settings?.orderMessageTemplate ||
    'Halo admin {storeName}, saya mau pesan template kartu ucapan:\n\n• Template: {title}\n• Kategori: {category}\n• Harga: {price}\n• Link Demo: {demoUrl}';

  const message = rawTemplate
    .split(/\r?\n/)
    .filter((line) => {
      const hasRemovedPlaceholder = /\{(?:packageName|note)\}/i.test(line);
      const isRemovedField = /(?:Paket|Catatan(?:\s*\/\s*Nama Penerima)?)\s*:/i.test(line);
      return !(hasRemovedPlaceholder && isRemovedField);
    })
    .join('\n')
    .replaceAll('{storeName}', settings?.storeName || 'Toko')
    .replaceAll('{title}', template?.title || '-')
    .replaceAll('{category}', categoryName || 'Umum')
    .replaceAll('{price}', formatRupiah(template?.price))
    .replaceAll('{demoUrl}', template?.demoUrl || '-')
    .replaceAll('{packageName}', '')
    .replaceAll('{note}', '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return `https://wa.me/${rawNumber}?text=${encodeURIComponent(message)}`;
}
