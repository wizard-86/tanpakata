#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${1:-katalog-ucapan}"
ADMIN_ENDPOINT="${2:-ops-katalog-9x}"

echo "Membuat arsitektur v2 di: $PROJECT_DIR (Admin endpoint: /$ADMIN_ENDPOINT/)"

mkdir -p "$PROJECT_DIR"/{data,assets/images/thumbnails,assets/icons}
mkdir -p "$PROJECT_DIR"/src/shared/{css,js}
mkdir -p "$PROJECT_DIR"/src/features/{catalog,order}
mkdir -p "$PROJECT_DIR/$ADMIN_ENDPOINT"/features/{admin-auth,admin-template,admin-category,admin-settings}

touch \
  "$PROJECT_DIR/index.html" \
  "$PROJECT_DIR/RANCANGAN.md" \
  "$PROJECT_DIR/data/database.json" \
  "$PROJECT_DIR/src/shared/css/reset.css" \
  "$PROJECT_DIR/src/shared/css/variables.css" \
  "$PROJECT_DIR/src/shared/css/global.css" \
  "$PROJECT_DIR/src/shared/js/storage.js" \
  "$PROJECT_DIR/src/shared/js/helpers.js" \
  "$PROJECT_DIR/src/features/catalog/catalog.mobile.css" \
  "$PROJECT_DIR/src/features/catalog/catalog.desktop.css" \
  "$PROJECT_DIR/src/features/catalog/catalog.service.js" \
  "$PROJECT_DIR/src/features/catalog/catalog.ui.js" \
  "$PROJECT_DIR/src/features/order/order.service.js" \
  "$PROJECT_DIR/src/features/order/order.ui.js" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/index.html" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/admin.desktop.css" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-auth/auth.css" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-auth/auth.service.js" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-template/template.css" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-template/template.service.js" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-template/template.ui.js" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-category/category.ui.js" \
  "$PROJECT_DIR/$ADMIN_ENDPOINT/features/admin-settings/settings.ui.js"

echo "Selesai membuat folder dan file kosong."