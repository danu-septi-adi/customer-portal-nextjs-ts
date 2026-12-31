# Compastian Group — Marketplace Storefront (Next.js 16 + TypeScript)

![Next.js](https://img.shields.io/badge/Next.js-16.5%20Turbopack-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

Customer-facing **Marketplace & Services Storefront** for **Compastian Group**, designed in **Obsidian & Solar Copper** optical glass UI and connected live to the NestJS + MongoDB Catalog API (`product-catalog-nestjs-mongodb`).

---

## Screenshots

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • `0px` Overflow)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

---

## Key Features

- **Friendly, Non-Technical Buyer UX:** Plain everyday Indonesian copy (`Aplikasi HP`, `Jasa Pembuatan`, `Keuangan`, `Otomatisasi`, `Bisa Pilih Fitur`, `Terima Beres`, `Gratis`, `Bebas Iklan`) suitable for SMEs and general customers.
- **Per-Product Interactive Price Estimator (`src/components/ServiceEstimator.tsx` & `serviceEstimatorConfig.ts`):**
  - Tailored feature checklist inside **each service's Detail modal** (`Website`, `ERP/CRM`, `Mobile Android`, `Bot Telegram`, `Desktop App`, `Undangan Digital`).
  - Live automatic **IDR price** & **estimated working days** calculation, **`Pengerjaan Lebih Cepat (+25%)`** toggle, **`Diskusikan Sekarang`** (pre-filled inquiry email), **`Salin`**, and **`Keranjang`**.
- **Search, Expandable Filter & Sort Panel:**
  - Sort by *Direkomendasikan*, *Termurah*, *Termahal*, *Rating Terbaik*, or *Nama A–Z*.
  - Filter by category, price range (*Gratis*, *Di bawah 1 Jt*, *1 – 3,5 Jt*, *Di atas 3,5 Jt*), and minimum rating (`4.8+`, `4.9+`, `5.0`).
- **Lightweight Optical-Glass UI:**
  - Crisp custom monochrome SVG icon set (`src/components/Icons.tsx`) with zero extra icon dependency bloat.
  - **100% WebP brand & thumbnail assets** (`public/brand/`), uncropped `object-contain` frames, and custom **Obsidian & Solar Copper** cross-browser scrollbars.

---

## Quick Start (Docker)

```bash
# Ensure shared network exists (once)
docker network create compastian_mesh

# Build and start Marketfront on port 3000
docker compose up -d --build
```

- **Storefront:** `http://localhost:3000/`
- **Catalog API:** `NEXT_PUBLIC_CATALOG_API_URL` (default `http://localhost:8201`)

## Local Development

```bash
npm install
npm run dev
```

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
