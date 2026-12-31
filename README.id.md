# Compastian Group — Marketplace Storefront (Next.js 16 + TypeScript)

**[English](./README.md) · [Bahasa Indonesia](./README.id.md)**

Portal marketplace multi-toko untuk **Compastian Group**. Menyediakan katalog 10 toko dan 200+ produk/jasa, akun Buyer/Seller/Team, chat nego 2 arah dengan deteksi peran otomatis dari server, kalkulator estimasi jasa per produk, dan rekomendasi AI.

## Tampilan (4 Viewport • `overflow=0px`)

| Desktop (`1440×900`) | Laptop (`1024×768`) |
| :---: | :---: |
| ![Desktop](./docs/screenshots/desktop.jpg) | ![Laptop](./docs/screenshots/laptop.jpg) |
| **Tablet (`768×1024`)** | **Mobile (`390×844` • Menu Burger)** |
| ![Tablet](./docs/screenshots/tablet.jpg) | ![Mobile](./docs/screenshots/mobile.jpg) |

## Fitur Utama

- **Akun Pembeli & Penjual (`AuthModal.tsx`):** Alur daftar/masuk mirip marketplace umum. Mendaftar sebagai Seller otomatis membuat toko baru.
- **Isolasi Toko (`CreateStoreModal.tsx`):** Penjual hanya dapat menambah dan menghapus produk di tokonya sendiri; aksi lintas toko ditolak server (`HTTP 403`).
- **Chat Auto-Role (`ChatDrawer.tsx`):** Wajib login untuk mengirim pesan. Peran Pembeli atau Penjual ditetapkan oleh server berdasarkan pemilik produk, bukan opsi manual.
- **Link Langsung Produk Gratis Resmi:** Aplikasi gratis milik `Compastian Official` (`D-Slim`, `TVKu`, `Ketuk2x`, `MyNotes`, `Automation Builder`) menampilkan tombol langsung ke landing page produk, dijaga oleh `safeHref()`.
- **Navbar Bersih & Pagination:** Indicator bar dipisah di atas navbar, navigasi mobile diringkas ke menu burger, dan katalog memakai pagination bernomor (`12 / 24 / 48` per halaman).
- **SEO, GEO & Brand Assets:** Dilengkapi `og-image.jpg` (`1200×630`), `favicon.ico`, `apple-touch-icon.png`, JSON-LD `Organization` + `WebSite`, `robots.txt`, dan `sitemap.xml`.

## Cara Menjalankan

### Opsi A — Dengan Docker
```bash
git clone https://github.com/danu-septi-adi/customer-portal-nextjs-ts.git
cd customer-portal-nextjs-ts
docker network create compastian_mesh
docker compose up -d --build
```

### Opsi B — Tanpa Docker (Node.js 20+)
```bash
git clone https://github.com/danu-septi-adi/customer-portal-nextjs-ts.git
cd customer-portal-nextjs-ts
npm install
npm run build
npm run start -- -p 3000
```

## Akun Demo (Password: `demo1234`)
- Super Global Admin: `superadmin@compastian.com`
- Team Ops: `team@compastian.com`
- Seller Official (`store-official`): `seller@compastian.com`
- Seller Mitra (`store-nusantara-web`): `raka@nusantara.id`
- Buyer Demo: `buyer@compastian.com`

## Lisensi
MIT License © 2026 **Danu Septi Adi (Compastian Group)**.
