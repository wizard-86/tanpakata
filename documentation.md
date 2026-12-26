# AGENTS.md — Katalog Kartu Ucapan Custom

## 1. Mission & Stack
- **Goal:** Static catalog website for custom digital greeting cards (`HTML`, `CSS`, `Vanilla JS ES Modules`, `JSON` database).
- **No Backend:** Must run on static hosts (GitHub Pages, Netlify, Vercel, Live Server).
- **Customer Entry:** `index.html` (mobile-first UI up to `1023px`, desktop adaptation at `>= 1024px`). **Never** add admin links or routes here.
- **Admin Entry:** `ops-katalog-9x/index.html` (isolated endpoint, `<meta name="robots" content="noindex, nofollow">`, desktop layout).

## 2. Non-Negotiable Constraints
1. **Layering:**
   - `src/shared/js/storage.js`: Only module allowed to `fetch` JSON, touch `localStorage` drafts/favorites, or run `Blob` export / `FileReader` import.
   - `*.service.js`: Pure logic only. **No** DOM queries, **no** `addEventListener`.
   - `*.ui.js`: DOM rendering and event wiring only.
2. **Security & Rendering:**
   - Escape user/JSON strings via `escapeHtml()` before HTML injection.
   - Validate URLs via `sanitizeUrl()` (`http:`/`https:` only).
   - Keep `[hidden] { display: none !important; }` in `src/shared/css/reset.css`.
3. **JSON Persistence Rule:** Browsers cannot overwrite `data/database.json` directly. Admin edits `localStorage` draft (`ucapan_admin_draft_v1`) and exports `database.json` for manual replacement/commit.
4. **Scope Discipline:** Do not refactor unrelated modules or re-introduce a desktop-blocking viewport guard unless explicitly requested.

## 3. Directory & File Map
```text
index.html                                   # Customer entry
data/database.json                           # Single source of truth
assets/
  icons/                                     # logo.svg, favicon.svg, ic-*.svg
  images/                                    # hero-mobile-example.svg, promo-banner-example.svg, placeholder-template.svg
  images/thumbnails/                         # tpl-001-ultah.jpg, tpl-001-ultah.svg, tpl-002-anniv.svg, tpl-003-wisuda.svg
src/shared/
  css/reset.css
  css/variables.css
  css/global.css
  js/helpers.js                              # formatRupiah, escapeHtml, sanitizeUrl, slugifyId
  js/storage.js                              # loadDatabase, saveDraft, clearDraft, favorites, exportJsonFile, importJsonFile
src/features/
  catalog/
    catalog.mobile.css
    catalog.desktop.css
    catalog.service.js                       # filterTemplates, getCategoryName
    catalog.ui.js                            # initCatalogUI
  order/
    order.service.js                         # getPackages, calculateFinalPrice, buildWhatsAppUrl
    order.ui.js                              # createOrderSheet
ops-katalog-9x/
  index.html                                 # Admin entry
  admin.desktop.css
  features/
    admin-auth/{auth.css,auth.service.js}
    admin-template/{template.css,template.service.js,template.ui.js}
    admin-category/category.ui.js
    admin-settings/settings.ui.js