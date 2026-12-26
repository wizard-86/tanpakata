import { escapeHtml, formatRupiah, sanitizeUrl } from '../../../src/shared/js/helpers.js';
import { getCategoryName } from '../../../src/features/catalog/catalog.service.js';
import {
  normalizeTemplateInput,
  removeTemplate,
  toggleTemplateActive,
  upsertTemplate,
} from './template.service.js';

const ADMIN_PLACEHOLDER = '../assets/images/placeholder-template.svg';

function getAdminImageUrl(path) {
  const value = String(path || '').trim();
  if (!value) return sanitizeUrl(ADMIN_PLACEHOLDER, ADMIN_PLACEHOLDER);

  const adminRelativePath =
    /^(https?:)?\/\//i.test(value) || value.startsWith('/') || value.startsWith('../')
      ? value
      : `../${value.replace(/^\.\//, '')}`;
  return sanitizeUrl(adminRelativePath, ADMIN_PLACEHOLDER);
}

function watchImageFallback(image) {
  image.addEventListener('error', () => {
    if (image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = 'true';
    image.src = ADMIN_PLACEHOLDER;
  });
}

export function renderTemplateSection(container, db, onChange) {
  let editingId = null;

  function render() {
    const categories = db.categories || [];
    const templates = db.templates || [];
    const current = templates.find((t) => t.id === editingId) || {
      title: '',
      subtitle: '',
      categoryId: categories[0]?.id || '',
      price: 35000,
      originalPrice: 0,
      rating: '4.9',
      badge: '',
      thumbnail: 'assets/images/placeholder-template.svg',
      demoUrl: '',
      description: '',
      isActive: true,
    };

    const previewSrc = getAdminImageUrl(current.thumbnail);

    container.innerHTML = `
      <div class="panel">
        <div class="panel__head">
          <h2>${editingId ? 'Edit Template' : 'Tambah Template Baru'}</h2>
          ${editingId ? '<button type="button" class="btn btn--secondary btn--sm" id="cancel-edit-tpl">Batal Edit</button>' : ''}
        </div>

        <form id="template-form" class="form-grid">
          <div class="form-field">
            <label for="tpl-title">Nama Template *</label>
            <input id="tpl-title" name="title" required value="${escapeHtml(current.title)}" />
          </div>

          <div class="form-field">
            <label for="tpl-category">Kategori *</label>
            <select id="tpl-category" name="categoryId" required>
              ${categories
                .map(
                  (c) => `<option value="${escapeHtml(c.id)}" ${c.id === current.categoryId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="form-field">
            <label for="tpl-price">Harga (IDR) *</label>
            <input id="tpl-price" name="price" type="number" min="0" step="1000" required value="${Number(current.price) || 0}" />
          </div>

          <div class="form-field">
            <label for="tpl-original-price">Harga Coret (Opsional)</label>
            <input id="tpl-original-price" name="originalPrice" type="number" min="0" step="1000" value="${Number(current.originalPrice) || 0}" />
          </div>

          <div class="form-field">
            <label for="tpl-thumbnail">Path / URL Thumbnail *</label>
            <input id="tpl-thumbnail" name="thumbnail" required value="${escapeHtml(current.thumbnail)}" />
          </div>

          <div class="form-field">
            <label for="tpl-demo">Link Website Template (Demo) *</label>
            <input id="tpl-demo" name="demoUrl" type="url" required placeholder="https://..." value="${escapeHtml(current.demoUrl)}" />
          </div>

          <div class="form-field">
            <label for="tpl-badge">Badge (Opsional)</label>
            <input id="tpl-badge" name="badge" placeholder="Best Seller / Baru" value="${escapeHtml(current.badge || '')}" />
          </div>

          <div class="form-field">
            <label for="tpl-subtitle">Subtitle Singkat</label>
            <input id="tpl-subtitle" name="subtitle" value="${escapeHtml(current.subtitle || '')}" />
          </div>

          <div class="form-field form-field--full">
            <label for="tpl-desc">Deskripsi *</label>
            <textarea id="tpl-desc" name="description" rows="3" required>${escapeHtml(current.description || '')}</textarea>
          </div>

          <div class="form-field">
            <span class="sheet__label">Preview Thumbnail</span>
            <img id="tpl-thumb-preview" class="thumb-preview" src="${escapeHtml(previewSrc)}" alt="Pratinjau thumbnail" />
          </div>

          <div class="form-field form-field--actions">
            <label class="template-active-toggle">
              <input type="checkbox" name="isActive" ${current.isActive !== false ? 'checked' : ''} />
              Tampilkan di katalog customer
            </label>
            <button type="submit" class="btn btn--primary template-form__submit">
              ${editingId ? 'Simpan Perubahan' : 'Tambah Template'}
            </button>
          </div>
        </form>
      </div>

      <div class="panel">
        <div class="panel__head">
          <h2>Daftar Template (${templates.length})</h2>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Thumb</th>
                <th>Template</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${templates
                .map((tpl) => {
                  const catName = getCategoryName(categories, tpl.categoryId);
                  return `
                    <tr>
                      <td><img src="${escapeHtml(getAdminImageUrl(tpl.thumbnail))}" alt="" data-template-thumbnail /></td>
                      <td>
                        <div class="template-meta">
                          <strong>${escapeHtml(tpl.title)}</strong>
                          <small><a href="${escapeHtml(sanitizeUrl(tpl.demoUrl))}" target="_blank" rel="noopener noreferrer">Buka Demo</a></small>
                        </div>
                      </td>
                      <td>${escapeHtml(catName)}</td>
                      <td>${formatRupiah(tpl.price)}</td>
                      <td>
                        <span class="status-pill ${tpl.isActive !== false ? 'status-pill--on' : 'status-pill--off'}">
                          ${tpl.isActive !== false ? 'Aktif' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div class="row-actions">
                          <button type="button" class="btn btn--secondary btn--sm" data-edit="${escapeHtml(tpl.id)}">Edit</button>
                          <button type="button" class="btn btn--secondary btn--sm" data-toggle="${escapeHtml(tpl.id)}">Toggle</button>
                          <button type="button" class="btn btn--danger btn--sm" data-del="${escapeHtml(tpl.id)}">Hapus</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const form = container.querySelector('#template-form');
    const thumbInput = container.querySelector('#tpl-thumbnail');
    const thumbPreview = container.querySelector('#tpl-thumb-preview');
    watchImageFallback(thumbPreview);
    container.querySelectorAll('[data-template-thumbnail]').forEach(watchImageFallback);

    thumbInput.addEventListener('input', () => {
      thumbPreview.src = getAdminImageUrl(thumbInput.value);
      delete thumbPreview.dataset.fallbackApplied;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const fd = new FormData(form);
        const existing = templates.find((t) => t.id === editingId);
        const item = normalizeTemplateInput(
          {
            title: fd.get('title'),
            subtitle: fd.get('subtitle'),
            categoryId: fd.get('categoryId'),
            price: fd.get('price'),
            originalPrice: fd.get('originalPrice'),
            thumbnail: fd.get('thumbnail'),
            demoUrl: fd.get('demoUrl'),
            badge: fd.get('badge'),
            description: fd.get('description'),
            isActive: fd.get('isActive') === 'on',
            packages: existing?.packages,
            rating: existing?.rating,
          },
          editingId || ''
        );

        db.templates = upsertTemplate(db.templates || [], item);
        editingId = null;
        onChange?.();
        render();
      } catch (err) {
        alert(err.message);
      }
    });

    container.querySelector('#cancel-edit-tpl')?.addEventListener('click', () => {
      editingId = null;
      render();
    });

    container.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingId = btn.dataset.edit;
        render();
        container.scrollIntoView({ behavior: 'smooth' });
      });
    });

    container.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        db.templates = toggleTemplateActive(db.templates || [], btn.dataset.toggle);
        onChange?.();
        render();
      });
    });

    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('Hapus template ini dari draft?')) return;
        db.templates = removeTemplate(db.templates || [], btn.dataset.del);
        if (editingId === btn.dataset.del) editingId = null;
        onChange?.();
        render();
      });
    });
  }

  render();
}