import { escapeHtml, formatRupiah, sanitizeUrl } from '../../shared/js/helpers.js';
import { loadFavorites, toggleFavoriteId } from '../../shared/js/storage.js';
import { createOrderSheet } from '../order/order.ui.js';
import { filterTemplates, getCategoryName } from './catalog.service.js';

const PLACEHOLDER_IMAGE = 'assets/images/placeholder-template.svg';

export function initCatalogUI(db = {}) {
  const controls = document.getElementById('catalog-controls');
  const hookContainer = document.getElementById('hook-section');
  const searchRow = controls?.querySelector('.search-row');
  const searchInput = controls?.querySelector('#search-input');
  const categoryChips = document.getElementById('category-chips');
  const grid = document.getElementById('catalog-grid');
  const bottomNav = document.getElementById('bottom-nav');
  const modal = document.getElementById('detail-modal');
  const contactModal = document.getElementById('contact-modal');

  if (!controls || !hookContainer || !searchRow || !searchInput || !categoryChips || !grid || !bottomNav || !modal || !contactModal) {
    throw new Error('Elemen katalog tidak lengkap di halaman.');
  }

  const categories = Array.isArray(db.categories) ? db.categories : [];
  const templates = Array.isArray(db.templates) ? db.templates : [];
  const settings = db.settings || {};
  const orderSheet = createOrderSheet({ onClose: renderGrid });
  document.body.append(orderSheet.el);

  let state = {
    categoryId: 'all',
    keyword: '',
    activeTab: 'home',
    favoriteIds: loadFavorites(),
    selectedTemplate: null,
  };

  function renderControls() {
    const favoritesOnly = state.activeTab === 'fav';
    hookContainer.hidden = favoritesOnly;
    searchRow.hidden = favoritesOnly;
    categoryChips.hidden = favoritesOnly;

    if (favoritesOnly) return;

    const hook = settings.hook || {};

    hookContainer.innerHTML = `
      <section class="hook-section" aria-label="Kartu ucapan digital">
        <div class="hook-section__copy">
          <h2>${escapeHtml(hook.title || 'Bikin momen spesial makin berkesan')}</h2>
          <p>${escapeHtml(hook.copy || 'Pilih kartu digital personal untuk setiap ucapan.')}</p>
        </div>
        <img
          class="hook-section__image"
          src="${escapeHtml(sanitizeUrl(hook.image || 'assets/images/hook.svg', 'assets/images/hook.svg'))}"
          alt="Ilustrasi kartu ucapan digital"
        />
      </section>
    `;
    categoryChips.innerHTML = `
      <button type="button" class="chip ${state.categoryId === 'all' ? 'is-active' : ''}" data-category-id="all" aria-pressed="${state.categoryId === 'all'}">Semua</button>
      ${categories.map((category) => `
        <button type="button" class="chip ${state.categoryId === category.id ? 'is-active' : ''}" data-category-id="${escapeHtml(category.id)}" aria-pressed="${state.categoryId === category.id}">
          ${escapeHtml(category.name)}
        </button>
      `).join('')}
    `;

    setImageFallbacks(hookContainer);
  }

  function updateKeyword(event) {
    const keyword = event.currentTarget.value;
    if (state.keyword === keyword) return;
    state.keyword = keyword;
    renderGrid();
  }

  searchInput.addEventListener('input', updateKeyword);
  searchInput.addEventListener('search', updateKeyword);

  searchRow.addEventListener('submit', (event) => {
    event.preventDefault();
    state.keyword = searchInput.value;
    renderGrid();

    const gridBounds = grid.getBoundingClientRect();
    if (gridBounds.top < 0 || gridBounds.top >= window.innerHeight) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  categoryChips.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category-id]');
    if (!button || !categoryChips.contains(button)) return;
    state.categoryId = button.dataset.categoryId;
    renderControls();
    renderGrid();
  });

  function renderGrid() {
    state.favoriteIds = loadFavorites();
    const favoritesOnly = state.activeTab === 'fav';
    const visibleTemplates = filterTemplates(templates, {
      ...state,
      onlyFavorites: favoritesOnly,
      categoryId: favoritesOnly ? 'all' : state.categoryId,
      keyword: favoritesOnly ? '' : state.keyword,
    });

    if (visibleTemplates.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>${favoritesOnly ? 'Belum ada template favorit.' : 'Tidak ada template yang cocok.'}</p>
          ${favoritesOnly ? '<button type="button" class="btn btn--primary" data-action="back-to-catalog">Kembali ke katalog</button>' : ''}
        </div>
      `;
      grid.querySelector('[data-action="back-to-catalog"]')?.addEventListener('click', () => {
        state.activeTab = 'home';
        renderControls();
        renderBottomNav();
        renderGrid();
      });
      return;
    }

    grid.innerHTML = visibleTemplates.map((template) => {
      const active = state.favoriteIds.includes(template.id);
      const image = sanitizeUrl(template.thumbnail, PLACEHOLDER_IMAGE);
      return `
        <article class="card" data-template-id="${escapeHtml(template.id)}" tabindex="0" role="button" aria-label="Lihat ${escapeHtml(template.title)}">
          <div class="card__media">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(template.title)}" loading="lazy" />
            ${template.badge ? `<span class="card__badge">${escapeHtml(template.badge)}</span>` : ''}
            ${template.rating ? `<span class="card__rating">★ ${escapeHtml(template.rating)}</span>` : ''}
            <button type="button" class="card__fav ${active ? 'is-active' : ''}" data-action="favorite" aria-label="${active ? 'Hapus dari' : 'Tambahkan ke'} favorit" aria-pressed="${active}">${active ? '♥' : '♡'}</button>
          </div>
          <div class="card__body">
            <h2 class="card__title">${escapeHtml(template.title || 'Template tanpa judul')}</h2>
            <p class="card__subtitle">${escapeHtml(template.subtitle || template.description || '')}</p>
            <div class="card__footer">
              <span>
                ${Number(template.originalPrice) > Number(template.price) ? `<del class="price-old">${formatRupiah(template.originalPrice)}</del>` : ''}
                <strong class="price-now">${formatRupiah(template.price)}</strong>
              </span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('click', (event) => {
        if (event.target.closest('button')) return;
        openDetails(card.dataset.templateId);
      });
      card.addEventListener('keydown', (event) => {
        if ((event.key === 'Enter' || event.key === ' ') && event.target === card) {
          event.preventDefault();
          openDetails(card.dataset.templateId);
        }
      });
      card.querySelector('[data-action="favorite"]').addEventListener('click', (event) => {
        event.stopPropagation();
        state.favoriteIds = toggleFavoriteId(card.dataset.templateId);
        renderGrid();
      });
    });

    setImageFallbacks(grid);
  }

  function openDetails(templateId) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;

    state.selectedTemplate = template;
    const categoryName = getCategoryName(categories, template.categoryId);
    const demoUrl = sanitizeUrl(template.demoUrl);
    modal.innerHTML = `
      <section class="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div class="detail-sheet__top">
          <h2 id="detail-title">${escapeHtml(template.title || 'Template')}</h2>
          <button type="button" class="icon-btn" data-action="close-detail" aria-label="Tutup">✕</button>
        </div>
        <div class="detail-sheet__media">
          <img src="${escapeHtml(sanitizeUrl(template.thumbnail, PLACEHOLDER_IMAGE))}" alt="${escapeHtml(template.title)}" />
        </div>
        <p>${escapeHtml(template.description || template.subtitle || '')}</p>
        <p class="card__subtitle">${escapeHtml(categoryName)}</p>
        ${demoUrl !== '#' ? `<a class="btn btn--secondary detail-actions" href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer">Lihat Demo</a>` : ''}
        <div class="detail-sheet__bar">
          <strong class="price-now">${formatRupiah(template.price)}</strong>
          <button type="button" class="btn btn--primary" data-action="order">Order via WhatsApp</button>
        </div>
      </section>
    `;
    modal.hidden = false;
    modal.querySelector('[data-action="close-detail"]').addEventListener('click', closeDetails);
    modal.querySelector('[data-action="order"]').addEventListener('click', () => openOrder(templateId));
    modal.addEventListener('click', handleModalBackdrop);
    setImageFallbacks(modal);
  }

  function closeDetails() {
    modal.hidden = true;
    modal.replaceChildren();
    modal.removeEventListener('click', handleModalBackdrop);
    state.selectedTemplate = null;
  }

  function handleModalBackdrop(event) {
    if (event.target === modal) closeDetails();
  }

  function openOrder(templateId) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    const categoryName = getCategoryName(categories, template.categoryId);
    closeDetails();
    orderSheet.open({ template, categoryName, settings });
  }

  function renderBottomNav() {
    bottomNav.innerHTML = `
      <button type="button" class="nav-item ${state.activeTab === 'home' ? 'is-active' : ''}" data-nav="home" ${state.activeTab === 'home' ? 'aria-current="page"' : ''}>
        <img src="./assets/icons/ic-nav-home.svg?v=3" alt="" /><span>Beranda</span>
      </button>
      <button type="button" class="nav-item ${state.activeTab === 'fav' ? 'is-active' : ''}" data-nav="favorites" ${state.activeTab === 'fav' ? 'aria-current="page"' : ''}>
        <img src="./assets/icons/ic-nav-heart.svg?v=3" alt="" /><span>Favorit</span>
      </button>
      <button type="button" class="nav-item" data-nav="contact" aria-haspopup="dialog" aria-controls="contact-modal">
        <img src="./assets/icons/ic-nav-bag.svg?v=3" alt="" /><span>Hubungi</span>
      </button>
    `;
    bottomNav.querySelector('[data-nav="home"]').addEventListener('click', () => {
      state.activeTab = 'home';
      renderControls();
      renderBottomNav();
      renderGrid();
    });
    bottomNav.querySelector('[data-nav="favorites"]').addEventListener('click', () => {
      state.activeTab = 'fav';
      renderControls();
      renderBottomNav();
      renderGrid();
    });
    bottomNav.querySelector('[data-nav="contact"]').addEventListener('click', openContactDialog);
  }

  function openContactDialog() {
    const phoneNumber = String(settings.whatsappNumber || '').replace(/\D/g, '');
    const contactUrl = phoneNumber ? sanitizeUrl(`https://wa.me/${phoneNumber}`) : '';
    contactModal.innerHTML = `
      <section class="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <h2 id="contact-title">Hubungi Penjual</h2>
        <p>${contactUrl ? 'Lanjutkan percakapan melalui WhatsApp.' : 'Nomor WhatsApp penjual belum tersedia.'}</p>
        <div class="contact-dialog__actions">
          <button type="button" class="btn btn--secondary" data-action="cancel-contact">Cancel</button>
          ${contactUrl ? `<a class="btn btn--primary" href="${escapeHtml(contactUrl)}" target="_blank" rel="noopener noreferrer">Hubungi</a>` : ''}
        </div>
      </section>
    `;
    contactModal.hidden = false;
    contactModal.querySelector('[data-action="cancel-contact"]').addEventListener('click', closeContactDialog);
    contactModal.addEventListener('click', handleContactBackdrop);
  }

  function closeContactDialog() {
    contactModal.hidden = true;
    contactModal.replaceChildren();
    contactModal.removeEventListener('click', handleContactBackdrop);
  }

  function handleContactBackdrop(event) {
    if (event.target === contactModal) closeContactDialog();
  }

  function handleEscape(event) {
    if (event.key === 'Escape') {
      closeDetails();
      closeContactDialog();
      orderSheet.close();
    }
  }

  renderControls();
  renderBottomNav();
  renderGrid();
  document.addEventListener('keydown', handleEscape);

  function setImageFallbacks(container) {
    container.querySelectorAll('img').forEach((image) => {
      image.addEventListener('error', () => {
        if (image.dataset.fallbackApplied) return;
        image.dataset.fallbackApplied = 'true';
        image.src = PLACEHOLDER_IMAGE;
      });
    });
  }

  return {
    destroy() {
      document.removeEventListener('keydown', handleEscape);
      orderSheet.el.remove();
      closeDetails();
      closeContactDialog();
    },
  };
}
