# Compastian Group — Marketplace Storefront (Next.js 16 + TypeScript)

**[English](./README.md) · [Bahasa Indonesia](./README.id.md)**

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

## Customer Journey & Business Process Flow

```mermaid
flowchart LR
    User(["Buyer / SME Customer"]) --> Home["Marketfront Storefront<br/>(Next.js 16 • Obsidian Glass)"]
    Home --> Search["Search / Category Pills /<br/>Filter & Sort Panel"]
    Search --> Type{"Item Type"}
    Type -->|"Free App<br/>(D-Slim, TVKu, Ketuk2x...)"| AppModal["Detail Modal +<br/>Official Download / Repo Link"]
    Type -->|"Service<br/>(Website, ERP, Mobile, Bot...)"| Est["Per-Product Feature Estimator<br/>(Auto IDR Price & Days)"]
    Est --> Express["Optional: Faster Delivery (+25%)"]
    Express --> Action{"Next Action"}
    Action -->|"Diskusikan Sekarang"| Mail["Pre-filled Inquiry Email /<br/>Contact Form"]
    Action -->|"Keranjang"| Cart["Slide-over Cart Drawer"]
    Action -->|"Salin"| Copy["Copy Estimate Summary"]
    Home <-->|"Live Catalog JSON"| Nest["NestJS Catalog API (:8201)"]
    Search <-->|"Live DSL Search (180ms debounce)"| GoSearch["Go Gin Search API (:8503)"]
```

### System Data Handling Workflow

```mermaid
sequenceDiagram
    actor Buyer as Buyer / SME Customer
    participant UI as Marketfront (Next.js 16)
    participant State as Client State (Filter/Cart/Estimator)
    participant API as NestJS Catalog API (:8201)
    participant GoS as Go Gin Search API (:8503)
    participant Mail as Email / Contact Form

    Buyer->>UI: Open http://localhost:3000/
    UI->>API: GET /api/v1/products
    alt API Online
        API-->>UI: { storage: "mongodb" | "memory-fallback", data[11] }
    else API Offline
        UI-->>State: Use Static Snapshot Fallback
    end
    UI->>State: Sync Category Pills, Sort & Rating Filters
    Buyer->>UI: Type Search Query (180ms debounce)
    UI->>GoS: GET /api/v1/search?q=...&size=50
    alt Go Search Online
        GoS-->>UI: Ranked Hits (bool/multi_match DSL) + "Go Search Live" badge
    else Go Search Offline
        UI-->>State: Instant Local Client-Side Filter Fallback
    end
    Buyer->>UI: Click "Cek Harga" on Service Card
    UI->>State: Load Per-Product Profile (serviceEstimatorConfig)
    Buyer->>UI: Toggle Features & Faster Delivery (+25%)
    State-->>UI: Recompute Total IDR + Working Days (useMemo)
    alt Add to Cart
        UI->>State: Append Custom Estimate Item (unique slug)
        State-->>UI: Update Cart Badge & Slide-Over Drawer
    else Copy Summary
        UI-->>Buyer: Copy Formatted Estimate to Clipboard
    else Discuss Now
        UI->>Mail: Open Pre-filled Inquiry (Service, Features, Price, ETA)
    end
```

---

## Key Features

- **Friendly, Non-Technical Buyer UX:** Plain everyday Indonesian copy (`Aplikasi HP`, `Jasa Pembuatan`, `Keuangan`, `Otomatisasi`, `Bisa Pilih Fitur`, `Terima Beres`, `Gratis`, `Bebas Iklan`) suitable for SMEs and general customers.
- **Per-Product Interactive Price Estimator (`src/components/ServiceEstimator.tsx` & `serviceEstimatorConfig.ts`):**
  - Tailored feature checklist inside **each service's Detail modal** (`Website`, `ERP/CRM`, `Mobile Android`, `Bot Telegram`, `Desktop App`, `Undangan Digital`).
  - Live automatic **IDR price** & **estimated working days** calculation, **`Pengerjaan Lebih Cepat (+25%)`** toggle, **`Diskusikan Sekarang`** (pre-filled inquiry email), **`Salin`**, and **`Keranjang`**.
- **Search, Expandable Filter & Sort Panel:**
  - Sort by *Direkomendasikan*, *Termurah*, *Termahal*, *Rating Terbaik*, or *Nama A–Z*.
  - Filter by category, price range (*Gratis*, *Di bawah 1 Jt*, *1 – 3,5 Jt*, *Di atas 3,5 Jt*), and minimum rating (`4.8+`, `4.9+`, `5.0`).
- **Multi-Store Marketplace (`v0.2.0`):** Browse **`Compastian Official`** + 9 simulated merchant stores (**200 products total**), filter by store, or open **`Buka Toko / Tambah Produk`** modal to create your own store & publish items live.
- **AI Guest Recommendations (`v0.2.0`):** Tracks anonymous browsing/search/chat activity via **FastAPI (`:8404/api/v1/ai/track`)** to display personalized product recommendations across stores.
- **In-App 2-Way Buyer ↔ Seller Chat (`v0.2.1`):** Discuss & negotiate freely per product (`ChatDrawer.tsx`) with **`Kirim sebagai Pembeli` / `Balas sebagai Penjual`** role toggle, `maxLength` guards, digits-only WhatsApp handoff, and no forced bot replies *(automated Midtrans checkout intentionally deferred until merchant approval)*.
- **Direct Landing Page Links & URL Security (`v0.2.1`):** Official free apps (`D-Slim`, `TVKu`, `Ketuk2x`, `MyNotes`, `Automation Builder`) show a direct **`Kunjungi ↗`** button on cards and **`Buka Landing Page ↗`** in the detail modal, guarded by `safeHref()` (`http://` / `https://` protocol whitelist).
- **Settings & Dual-Mode GUI (`v0.1.1`):** Gear icon modal in the navbar to switch **`Standalone` / `Integrated`** mode and customize Catalog API (`:8201`), Go Search API (`:8503`), Dashboard, and Company Profile URLs (persisted in `localStorage`).
- **Lightweight Optical-Glass UI:**
  - Crisp custom monochrome SVG icon set (`src/components/Icons.tsx`) with zero extra icon dependency bloat.
  - **100% WebP brand & thumbnail assets** (`public/brand/`), uncropped `object-contain` frames, and custom **Obsidian & Solar Copper** cross-browser scrollbars.

---

## Setup Tutorial

### Option A — With Docker (Recommended)

**Prerequisites:** Docker Desktop / Docker Engine + Compose v2.

```bash
# 1. Clone repo
git clone https://github.com/danu-septi-adi/customer-portal-nextjs-ts.git
cd customer-portal-nextjs-ts

# 2. Create shared ecosystem network (once)
docker network create compastian_mesh

# 3. Build and start Marketfront on port 3000
docker compose up -d --build

# 4. Stop container
docker compose down
```

### Option B — Without Docker (Local Node.js)

**Prerequisites:** Node.js `20+` (NestJS `:8201` & Go Gin Search `:8503` optional — falls back gracefully to static/local mode).

```bash
# 1. Clone & install dependencies
git clone https://github.com/danu-septi-adi/customer-portal-nextjs-ts.git
cd customer-portal-nextjs-ts
npm install

# 2. Development mode
npm run dev

# 3. Production build & start
npm run build
npm run start -- -p 3000
```

### Demo Credentials & Access Guide

No login wall is required to explore the marketplace demo:

| Area | Access / Demo Info |
| :--- | :--- |
| **Buyer & Seller Accounts (`v0.2.4`)** | Click **`Masuk / Daftar`** — register as **Buyer** or **Seller** (auto-opens store), or use 1-click demo login: **`buyer@compastian.com`** / **`seller@compastian.com`** / **`raka@nusantara.id`** (password: **`demo1234`**). |
| **Numbered Pagination (`v0.2.4`)** | Browse 200+ products cleanly with **`« Prev | 1 2 3 ... | Next »`** + page-size selector (`12 / 24 / 48` per page). |
| **2-Way Chat & Nego** | Click **`Chat & Nego`** on any product card, then toggle **`Kirim sebagai Pembeli`** / **`Balas sebagai Penjual`** to simulate both sides freely. |
| **Create Store / Product** | Click **`Buka Toko / Tambah Produk`** — submit directly without authentication *(demo mode with strict URL/price/HTML validation)*. |
| **Settings & Dual-Mode** | Click the gear icon (`⚙`) in the navbar to switch **`Standalone` ↔ `Integrated`** and customize API URLs in `localStorage`. |
| **Demo Official Store** | `Compastian Official` • WA Demo: `6281234567890` • Email: `halo@compastian.com` |
| **Simulated Merchant Stores** | 9 ready stores (`store-nusantara-web` … `store-solusi-it`) with 20 products each (WA Demo: `6281200000002`–`6281200000010`). |

> **Note:** Automated Midtrans payment checkout is intentionally deferred until merchant approval — deals are negotiated via 2-way Chat & Nego or WhatsApp/Email handoff.

### SEO, GEO & Brand Assets (`v0.2.2`)
- **Open Graph (`1200×630`):** `/brand/og-image.jpg` (Obsidian & Solar Copper optical-glass preview)
- **Icons / Title Logo:** `/favicon.ico` (16/32/48), `/brand/favicon-512.png`, `/apple-touch-icon.png`
- **GEO & Schema:** `geo.region=ID-JI`, `geo.placename=Surabaya`, JSON-LD `Organization` + `WebSite` (`SearchAction`), `/robots.txt`, `/sitemap.xml`

### URLs & Env
- **Storefront:** `http://localhost:3000/`
- **Catalog API:** `NEXT_PUBLIC_CATALOG_API_URL` (default `http://localhost:8201`)
- **Go Search API:** `NEXT_PUBLIC_SEARCH_API_URL` (default `http://localhost:8503`)
- **AI Recommender API:** `NEXT_PUBLIC_AI_API_URL` (default `http://127.0.0.1:8404`)

## License

Released under the **[MIT License](./LICENSE)** © 2026 **Danu Septi Adi (Compastian Group)**.
