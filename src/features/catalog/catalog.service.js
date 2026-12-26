export function filterTemplates(
  templates = [],
  { categoryId = 'all', keyword = '', onlyFavorites = false, favoriteIds = [] } = {}
) {
  const q = keyword.trim().toLowerCase();
  const favSet = new Set(favoriteIds);

  return templates.filter((tpl) => {
    if (tpl.isActive === false) return false;
    if (onlyFavorites && !favSet.has(tpl.id)) return false;

    const matchCategory = categoryId === 'all' || tpl.categoryId === categoryId;
    const matchKeyword =
      !q ||
      String(tpl.title || '').toLowerCase().includes(q) ||
      String(tpl.subtitle || '').toLowerCase().includes(q) ||
      String(tpl.description || '').toLowerCase().includes(q);

    return matchCategory && matchKeyword;
  });
}

export function getCategoryName(categories = [], categoryId) {
  return categories.find((c) => c.id === categoryId)?.name || 'Umum';
}