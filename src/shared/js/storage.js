const DRAFT_KEY = 'ucapan_admin_draft_v1';
const FAVORITES_KEY = 'ucapan_favorites_v1';

function getDatabaseUrl() {
  return new URL('../../../data/database.json', import.meta.url).href;
}

export async function loadDatabase({ useDraft = false } = {}) {
  if (useDraft) {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  }

  const response = await fetch(`${getDatabaseUrl()}?t=${Date.now()}`);
  if (!response.ok) {
    throw new Error(`Gagal memuat database.json (${response.status})`);
  }
  return response.json();
}

export function saveDraft(data) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(templateId) {
  const current = new Set(loadFavorites());
  if (current.has(templateId)) {
    current.delete(templateId);
  } else {
    current.add(templateId);
  }
  const next = [...current];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export function exportJsonFile(data, filename = 'database.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function importJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}