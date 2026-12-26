# Rancangan & Arsitektur Sistem — Katalog Website Kartu Ucapan Custom

## 1. Ringkasan Proyek
Website katalog statis untuk usaha jasa pembuatan kartu ucapan digital custom. Dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript (ES Modules)** dengan pendekatan **Feature-Based Architecture** dan penyimpanan data berbasis file **JSON**.

### Karakteristik Utama
- **Tanpa Backend / Serverless-Static:** Dapat di-hosting gratis di GitHub Pages, Netlify, atau Vercel.
- **Modular & Feature-Based:** Kode dikelompokkan berdasarkan domain fitur, memisahkan *Data Layer*, *Business Logic (Service)*, dan *Presentation Layer (UI)*.
- **Dual Mode (Customer & Admin):**
  - **Customer (`index.html`):** Melihat katalog, filter kategori, pencarian, modal detail, preview live demo, dan order langsung ke WhatsApp.
  - **Admin (`admin.html`):** Manajemen template, kategori, pengaturan nomor/pesan WA, dengan mekanisme *Draft (localStorage)* → *Export/Import `database.json`*.

---

## 2. Strategi Penyimpanan Data (Static JSON Flow)
Karena browser tidak memiliki izin untuk menimpa file `.json` di server/lokal secara langsung, sistem menerapkan alur kerja berikut:

```text
[database.json (Live)]
        │
        ▼ (fetch)
[storage.js] ◄──► [localStorage (Draft Admin)]
        │
        ├──► Customer UI (Selalu membaca database.json live)
        └──► Admin UI (Edit draft di localStorage → Live Preview)
                  │
                  ▼ (Klik "Export JSON")
         Download database.json baru
                  │
                  ▼ (Manual Replace / Git Push)
[database.json (Updated Live)]