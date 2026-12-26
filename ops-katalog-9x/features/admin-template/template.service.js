import { slugifyId } from '../../../src/shared/js/helpers.js';

export function normalizeTemplateInput(raw, existingId = '') {
  const title = String(raw.title || '').trim();
  const demoUrl = String(raw.demoUrl || '').trim();
  const price = Math.max(0, Number(raw.price) || 0);
  const originalPrice = Math.max(0, Number(raw.originalPrice) || 0);

  if (!title) throw new Error('Nama template wajib diisi.');
  if (!demoUrl) throw new Error('Link demo website wajib diisi.');

  const packages = Array.isArray(raw.packages) && raw.packages.length > 0
    ? raw.packages
    : [
        { id: 'basic', label: 'Basic', priceOffset: 0 },
        { id: 'plus', label: 'Custom Musik', priceOffset: 10000 },
        { id: 'vip', label: 'VIP + Domain', priceOffset: 25000 },
      ];

  return {
    id: existingId || slugifyId('tpl', title),
    title,
    subtitle: String(raw.subtitle || '').trim(),
    categoryId: String(raw.categoryId || '').trim(),
    price,
    originalPrice,
    rating: String(raw.rating || '5.0').trim(),
    description: String(raw.description || '').trim(),
    thumbnail: String(raw.thumbnail || 'assets/images/placeholder-template.svg').trim(),
    demoUrl,
    badge: String(raw.badge || '').trim(),
    isActive: Boolean(raw.isActive),
    packages,
  };
}

export function upsertTemplate(templates = [], item) {
  const idx = templates.findIndex((t) => t.id === item.id);
  if (idx >= 0) {
    const next = [...templates];
    next[idx] = item;
    return next;
  }
  return [...templates, item];
}

export function removeTemplate(templates = [], id) {
  return templates.filter((t) => t.id !== id);
}

export function toggleTemplateActive(templates = [], id) {
  return templates.map((t) => (t.id === id ? { ...t, isActive: !t.isActive } : t));
}