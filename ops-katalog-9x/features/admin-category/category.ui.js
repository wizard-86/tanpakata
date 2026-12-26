import { escapeHtml, slugifyId } from '../../../src/shared/js/helpers.js';

export function renderCategorySection(container, db, onChange) {
  function render() {
    const categories = db.categories || [];
    const templates = db.templates || [];

    container.innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <h2>Kategori Template</h2>
        </div>

        <form id="category-form" class="category-form">
          <input id="cat-name-input" type="text" placeholder="Nama kategori baru..." required />
          <button type="submit" class="btn btn--primary btn--sm">Tambah</button>
        </form>

        <ul class="category-list">
          ${categories
            .map((cat) => {
              const usedCount = templates.filter((t) => t.categoryId === cat.id).length;
              return `
                <li class="category-item">
                  <div>
                    <strong>${escapeHtml(cat.name)}</strong>
                    <small class="category-item__count">${usedCount} template</small>
                  </div>
                  <button
                    type="button"
                    class="btn btn--danger btn--sm"
                    data-del-cat="${escapeHtml(cat.id)}"
                    ${usedCount > 0 ? 'disabled title="Masih dipakai template"' : ''}
                  >
                    Hapus
                  </button>
                </li>
              `;
            })
            .join('')}
        </ul>
      </div>
    `;

    container.querySelector('#category-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = container.querySelector('#cat-name-input');
      const name = input.value.trim();
      if (!name) return;

      const id = slugifyId('cat', name);
      if (categories.some((c) => c.id === id)) {
        alert('Kategori dengan ID serupa sudah ada.');
        return;
      }

      db.categories = [...categories, { id, name }];
      onChange?.();
      render();
    });

    container.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delCat;
        db.categories = (db.categories || []).filter((c) => c.id !== id);
        onChange?.();
        render();
      });
    });
  }

  render();
}