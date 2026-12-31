export interface ProductFeatureOption {
  id: string;
  label: string;
  desc: string;
  price: number;
  days: number;
  defaultOn?: boolean;
}

export interface ProductEstimatorProfile {
  baseDays: number;
  summaryLabel: string;
  features: ProductFeatureOption[];
}

export const PRODUCT_ESTIMATORS: Record<string, ProductEstimatorProfile> = {
  'jasa-pembuatan-website': {
    baseDays: 7,
    summaryLabel: 'Website Bisnis / Toko Online',
    features: [
      { id: 'pages', label: 'Halaman Tambahan (5–10 Hal)', desc: 'Tentang Kami, Layanan, FAQ, Galeri & Artikel', price: 750000, days: 3 },
      { id: 'seo', label: 'Mudah Ditemukan di Google & Cepat Dibuka', desc: 'Dirapikan agar lebih mudah muncul di pencarian & ringan di HP', price: 600000, days: 2, defaultOn: true },
      { id: 'i18n', label: 'Dua Bahasa (Indonesia & Inggris)', desc: 'Pengunjung bisa ganti bahasa dengan sekali klik', price: 500000, days: 2 },
      { id: 'cms', label: 'Bisa Ubah Tulisan & Foto Sendiri', desc: 'Disediakan halaman admin sederhana tanpa perlu coding', price: 850000, days: 3 },
      { id: 'form', label: 'Formulir Pesan Masuk ke Telegram/Email', desc: 'Setiap ada calon pelanggan, notifikasi langsung masuk', price: 400000, days: 1 },
      { id: 'deploy', label: 'Terima Beres: Domain, Server & Keamanan', desc: 'Website langsung online dengan alamat resmi & gembok aman', price: 650000, days: 1, defaultOn: true },
    ],
  },
  'jasa-aplikasi-web-enterprise': {
    baseDays: 21,
    summaryLabel: 'Aplikasi Web Pengelola Usaha',
    features: [
      { id: 'auth', label: 'Login & Pembagian Akses Karyawan', desc: 'Admin, kasir, dan pemilik usaha punya akses masing-masing', price: 1000000, days: 4, defaultOn: true },
      { id: 'crud', label: 'Kelola Data & Ringkasan Penjualan', desc: 'Catat data usaha, transaksi, dan lihat grafik omzet harian', price: 1500000, days: 6, defaultOn: true },
      { id: 'payment', label: 'Pembayaran Online (QRIS / Transfer)', desc: 'Tagihan otomatis dan status langsung berubah saat lunas', price: 1200000, days: 4 },
      { id: 'report', label: 'Unduh Laporan PDF & Excel', desc: 'Rekap bulanan dan nota siap cetak atau dikirim', price: 750000, days: 3 },
      { id: 'api', label: 'Sambungkan ke Aplikasi Lain', desc: 'Integrasi cek ongkir, WhatsApp, atau sistem yang sudah ada', price: 1100000, days: 4 },
      { id: 'docker', label: 'Pasang ke Server & Siap Pakai 24 Jam', desc: 'Dipasang rapi supaya stabil diakses kapan saja', price: 1250000, days: 3 },
    ],
  },
  'jasa-aplikasi-mobile-android': {
    baseDays: 21,
    summaryLabel: 'Aplikasi HP Android',
    features: [
      { id: 'offline', label: 'Tetap Jalan Tanpa Sinyal Internet', desc: 'Data tersimpan di HP dan terkirim otomatis saat online', price: 900000, days: 4, defaultOn: true },
      { id: 'auth', label: 'Login Akun & Sinkronisasi Data', desc: 'Data tetap aman meski pengguna ganti HP', price: 850000, days: 3 },
      { id: 'push', label: 'Notifikasi Langsung ke Layar HP', desc: 'Pengingat pesanan atau info penting masuk otomatis', price: 650000, days: 2 },
      { id: 'camera', label: 'Kamera, Scan QR & Upload Foto', desc: 'Bisa scan barcode atau foto dokumen langsung dari aplikasi', price: 750000, days: 3 },
      { id: 'playstore', label: 'Siap Dibagikan / Terbit di Play Store', desc: 'Disiapkan file aplikasi siap instal & panduan rilis', price: 600000, days: 2 },
    ],
  },
  'jasa-bot-telegram-otomatisasi': {
    baseDays: 5,
    summaryLabel: 'Bot Telegram & Kerja Otomatis',
    features: [
      { id: 'webhook', label: 'Terhubung ke Pembayaran / Layanan Lain', desc: 'Kirim pesan otomatis saat ada pesanan atau kejadian penting', price: 450000, days: 2, defaultOn: true },
      { id: 'cron', label: 'Kirim Laporan Otomatis Sesuai Jadwal', desc: 'Rekap harian atau mingguan langsung masuk ke Telegram', price: 350000, days: 1 },
      { id: 'scrape', label: 'Pantau Harga / Stok / Web Otomatis', desc: 'Bot memberi kabar begitu ada perubahan yang Anda pantau', price: 600000, days: 3 },
      { id: 'db', label: 'Simpan Riwayat & Halaman Pengaturan', desc: 'Semua riwayat pesan tercatat dan mudah dikelola', price: 550000, days: 2 },
      { id: 'vps', label: 'Aktif 24 Jam Tanpa Komputer Menyala', desc: 'Bot berjalan di server sehingga selalu siap membalas', price: 350000, days: 1 },
    ],
  },
  'jasa-aplikasi-desktop': {
    baseDays: 14,
    summaryLabel: 'Aplikasi Komputer / Kasir',
    features: [
      { id: 'sqlite', label: 'Simpan Data Aman di Komputer + Cadangan', desc: 'Tidak perlu internet, cepat, dan mudah di-backup', price: 750000, days: 3, defaultOn: true },
      { id: 'print', label: 'Cetak Struk, Nota & Label', desc: 'Bisa langsung terhubung ke printer kasir atau printer biasa', price: 650000, days: 3 },
      { id: 'sync', label: 'Sinkronisasi Data Antar Cabang', desc: 'Data dari beberapa komputer bisa terhubung lewat internet', price: 950000, days: 4 },
      { id: 'installer', label: 'Mudah Dipasang & Update Otomatis', desc: 'Tinggal klik instal seperti aplikasi Windows pada umumnya', price: 600000, days: 2 },
      { id: 'license', label: 'Kunci Lisensi Per Komputer', desc: 'Cocok jika aplikasi ingin dijual kembali ke pelanggan', price: 700000, days: 2 },
    ],
  },
  'jasa-undangan-digital-event': {
    baseDays: 3,
    summaryLabel: 'Undangan Digital Acara',
    features: [
      { id: 'guest', label: 'Nama Tamu Otomatis di Undangan', desc: 'Setiap tamu dapat link pribadi lewat WhatsApp', price: 150000, days: 1, defaultOn: true },
      { id: 'rsvp', label: 'Konfirmasi Hadir & Buku Ucapan', desc: 'Daftar tamu yang hadir langsung tercatat rapi', price: 200000, days: 1, defaultOn: true },
      { id: 'gallery', label: 'Galeri Foto & Musik Latar', desc: 'Ringan dibuka di HP dengan musik pilihan Anda', price: 150000, days: 1 },
      { id: 'gift', label: 'Amplop Digital (QRIS / Rekening) & Peta', desc: 'Tamu bisa salin nomor rekening & buka petunjuk arah', price: 120000, days: 1 },
      { id: 'domain', label: 'Alamat Website Khusus (.com / .id)', desc: 'Menggunakan nama acara sendiri, aktif 1 tahun', price: 250000, days: 1 },
    ],
  },
};
