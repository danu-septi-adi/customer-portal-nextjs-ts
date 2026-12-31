'use client';

import React, { useEffect, useMemo, useState } from 'react';
import ServiceEstimator from './ServiceEstimator';
import { PRODUCT_ESTIMATORS } from './serviceEstimatorConfig';
import ChatDrawer, { type ChatTarget } from './ChatDrawer';
import CreateStoreModal, { type StoreSummary } from './CreateStoreModal';
import AuthModal, { type AuthUser } from './AuthModal';
import {
  IconArrowRight,
  IconBuilding,
  IconCalculator,
  IconCart,
  IconClose,
  IconDatabase,
  IconExternal,
  IconEye,
  IconGrid,
  IconMessage,
  IconPlus,
  IconReset,
  IconSearch,
  IconSettings,
  IconSliders,
  IconSort,
  IconSparkles,
  IconTrash,
} from './Icons';

export interface Product {
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  currency: string;
  isFree: boolean;
  stock: number;
  rating: number;
  badge: string;
  summary: string;
  description: string;
  techStack: string[];
  image: string;
  externalUrl: string;
  featured: boolean;
  storeId?: string;
  storeName?: string;
  isOfficial?: boolean;
}

interface AiRec {
  slug: string;
  name: string;
  category: string;
  price: number;
  isFree: boolean;
  rating: number;
  storeId: string;
  storeName: string;
  isOfficial: boolean;
  score: number;
  reason: string;
}

const API_BASE = process.env.NEXT_PUBLIC_CATALOG_API_URL || 'http://localhost:8201';
const SEARCH_API = process.env.NEXT_PUBLIC_SEARCH_API_URL || 'http://localhost:8503';
const AI_API = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8404';
const DEFAULT_SETTINGS = {
  mode: 'standalone' as 'standalone' | 'integrated',
  catalogApi: API_BASE,
  searchApi: SEARCH_API,
  aiApi: AI_API,
  dashboardUrl: 'http://localhost:5173/',
  companyUrl: 'http://localhost:8082/',
};

const formatPrice = (price: number, isFree: boolean) =>
  isFree || price === 0 ? 'GRATIS' : `Mulai Rp ${price.toLocaleString('id-ID')}`;

const CATEGORY_LABELS: Record<string, string> = {
  All: 'Semua',
  Android: 'Aplikasi HP',
  'Layanan & Jasa': 'Jasa Pembuatan',
  'Mobile & Finance': 'Keuangan',
  Automation: 'Otomatisasi',
};

const friendlyCategory = (cat: string) => CATEGORY_LABELS[cat] || cat;

const safeHref = (url?: string): string => {
  if (!url) return '';
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/') ? trimmed : '';
};

export default function MarketplaceClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [selectedStore, setSelectedStore] = useState<string>('all');
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(12);
  const [visibleLimit, setVisibleLimit] = useState<number>(18);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string>('');
  const [authOpen, setAuthOpen] = useState(false);
  const [storage, setStorage] = useState<string>('loading');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'name-asc'>('featured');
  const [priceRange, setPriceRange] = useState<'all' | 'free' | 'under-1m' | '1m-3.5m' | 'over-3.5m'>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [searchEngine, setSearchEngine] = useState<string>('local');
  const [goSlugs, setGoSlugs] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [chatTarget, setChatTarget] = useState<ChatTarget | null>(null);
  const [aiRecs, setAiRecs] = useState<AiRec[]>([]);
  const [aiPersonalized, setAiPersonalized] = useState(false);
  const [guestId, setGuestId] = useState('guest');
  const [cfg, setCfg] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    try {
      let sid = localStorage.getItem('cg_guest_id');
      if (!sid) {
        sid = `guest-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('cg_guest_id', sid);
      }
      setGuestId(sid);
    } catch {}
  }, []);

  const trackAi = (evt: { eventType: string; category?: string; storeId?: string; query?: string; productSlug?: string }) => {
    fetch(`${cfg.aiApi}/api/v1/ai/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: guestId, ...evt }),
    })
      .then(() => fetchAiRecs())
      .catch(() => {});
  };

  const fetchAiRecs = () => {
    fetch(`${cfg.aiApi}/api/v1/ai/recommendations?sessionId=${encodeURIComponent(guestId)}&limit=4`)
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.data)) {
          setAiRecs(json.data);
          setAiPersonalized(Boolean(json.personalized));
        }
      })
      .catch(() => {});
  };

  const refreshCatalog = () => {
    fetch(`${cfg.catalogApi}/api/v1/stores`)
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.data)) setStores(json.data);
      })
      .catch(() => {});
    fetch(`${cfg.catalogApi}/api/v1/products`)
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data);
          setStorage(json.storage || 'api');
        }
      })
      .catch(() => setStorage('offline-fallback'));
  };

  useEffect(() => {
    refreshCatalog();
    fetchAiRecs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.catalogApi, cfg.aiApi, guestId]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cg_market_settings');
      if (raw) setCfg({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const token = localStorage.getItem('cg_auth_token');
      if (!token) return;
      fetch(`${cfg.catalogApi}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (json?.user) {
            setAuthUser(json.user);
            setAuthToken(token);
          } else {
            localStorage.removeItem('cg_auth_token');
          }
        })
        .catch(() => {});
    } catch {}
  }, [cfg.catalogApi]);

  const handleAuthSuccess = (token: string, user: AuthUser) => {
    setAuthUser(user);
    setAuthToken(token);
    setAuthOpen(false);
    try { localStorage.setItem('cg_auth_token', token); } catch {}
    refreshCatalog();
  };

  const handleLogout = () => {
    setAuthUser(null);
    setAuthToken('');
    try { localStorage.removeItem('cg_auth_token'); } catch {}
  };

  const deleteOwnProduct = async (slug: string, name: string) => {
    if (!authToken) return;
    if (!window.confirm(`Hapus produk "${name}" dari toko Anda?`)) return;
    try {
      const res = await fetch(`${cfg.catalogApi}/api/v1/products/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        window.alert(j.message || 'Tidak memiliki izin menghapus produk ini.');
        return;
      }
      refreshCatalog();
    } catch {
      window.alert('Gagal terhubung ke API katalog.');
    }
  };

  const saveCfg = (next: typeof DEFAULT_SETTINGS) => {
    setCfg(next);
    try { localStorage.setItem('cg_market_settings', JSON.stringify(next)); } catch {}
    setSettingsOpen(false);
  };

  // Sync live relevance search via Go Gin Search API (:8503) when query is typed
  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setGoSlugs(null);
      setSearchEngine('local');
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`${cfg.searchApi}/api/v1/search?q=${encodeURIComponent(q)}&size=50`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((json) => {
          if (Array.isArray(json.hits)) {
            setGoSlugs(json.hits.map((h: { _source?: { slug?: string } }) => h._source?.slug || '').filter(Boolean));
            setSearchEngine(json.engine || 'go-gin-search');
          }
        })
        .catch(() => {
          setGoSlugs(null);
          setSearchEngine('local');
        });
    }, 180);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [search, cfg.searchApi]);

  const openChatForProduct = (p: Product, initialText?: string) => {
    const st = stores.find((s) => s.id === p.storeId);
    trackAi({ eventType: 'chat', category: p.category, storeId: p.storeId, productSlug: p.slug });
    setChatTarget({
      storeId: p.storeId || 'store-official',
      storeName: p.storeName || st?.name || 'Compastian Official',
      productSlug: p.slug,
      productName: p.name,
      whatsapp: st?.whatsapp || '6281234567890',
      initialText,
    });
  };

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const activeFilterCount =
    (sortBy !== 'featured' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (selectedStore !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSortBy('featured');
    setPriceRange('all');
    setMinRating(0);
    setCategory('All');
    setSelectedStore('all');
    setSearch('');
    setVisibleLimit(18);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const okCat = category === 'All' || p.category === category;
      const okStore = selectedStore === 'all' || (p.storeId || 'store-official') === selectedStore;
      const okQ =
        !q ||
        (goSlugs !== null
          ? goSlugs.includes(p.slug)
          : p.name.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.storeName || '').toLowerCase().includes(q) ||
            p.techStack.some((t) => t.toLowerCase().includes(q)));
      const okPrice =
        priceRange === 'all' ||
        (priceRange === 'free' && (p.isFree || p.price === 0)) ||
        (priceRange === 'under-1m' && !p.isFree && p.price > 0 && p.price < 1000000) ||
        (priceRange === '1m-3.5m' && !p.isFree && p.price >= 1000000 && p.price <= 3500000) ||
        (priceRange === 'over-3.5m' && !p.isFree && p.price > 3500000);
      const okRating = p.rating >= minRating;
      return okCat && okStore && okQ && okPrice && okRating;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'id');
      if (goSlugs !== null) return goSlugs.indexOf(a.slug) - goSlugs.indexOf(b.slug);
      return Number(Boolean(b.isOfficial)) - Number(Boolean(a.isOfficial)) || Number(b.featured) - Number(a.featured);
    });
  }, [products, search, category, selectedStore, priceRange, minRating, sortBy, goSlugs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const displayed = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize],
  );

  useEffect(() => {
    setPage(1);
  }, [search, category, selectedStore, priceRange, minRating, sortBy, pageSize]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.slug === product.slug);
      if (existing) {
        return prev.map((i) =>
          i.product.slug === product.slug ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cart.reduce((acc, i) => acc + i.product.price * i.qty, 0);

  return (
    <div className="min-h-screen pb-24">
      {/* Separated Status Indicator Bar */}
      <div className="mx-auto max-w-6xl px-4 pt-3">
        <div className="flex flex-wrap items-center justify-end gap-2 px-1 font-[family-name:var(--font-mono)] text-[10.5px] uppercase tracking-wider text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-amber-300">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                storage === 'mongodb' || storage === 'memory-fallback'
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            />
            <IconDatabase className="h-3 w-3" />
            {storage === 'mongodb' || storage === 'memory-fallback'
              ? 'Catalog Online'
              : storage === 'offline-fallback'
                ? 'Offline'
                : 'Memuat...'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5">
            Mode: <strong className="font-semibold text-slate-200">{cfg.mode}</strong>
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 sm:inline-flex">
            {stores.length || 10} Toko • {products.length} Produk
          </span>
        </div>
      </div>

      {/* Clean Inline Optical Glass Navbar (with Burger Toggle) */}
      <header className="sticky top-3 z-40 mx-auto mt-2 max-w-6xl px-4">
        <div className="cg-glass flex items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-5 sm:py-3">
          <a href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <img src="/brand/logo-cg-dark-bg.webp" alt="Compastian Group" className="h-8 w-auto" />
            <span className="font-[family-name:var(--font-heading)] text-sm font-extrabold tracking-wider text-slate-50 sm:text-base">
              COMPASTIAN <span className="font-normal text-slate-400">MARKET</span>
            </span>
          </a>

          {/* Desktop Inline Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden items-center gap-3 md:flex">
            <a
              href={cfg.dashboardUrl}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-amber-300 transition hover:text-white"
            >
              <IconSparkles className="h-3.5 w-3.5" />
              Dashboard
            </a>
            <a
              href={cfg.companyUrl}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-300 transition hover:text-[#FF6A1A]"
            >
              <IconBuilding className="h-3.5 w-3.5" />
              Tentang Kami
            </a>
            {authUser ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs">
                <span
                  className={`rounded-full px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9.5px] font-bold uppercase ${
                    authUser.role === 'seller'
                      ? 'bg-[#FF6A1A]/25 text-amber-300'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {authUser.role}
                </span>
                <span className="max-w-[96px] truncate font-medium text-white">{authUser.name}</span>
                {authUser.role === 'seller' && (
                  <button
                    type="button"
                    onClick={() => setStoreModalOpen(true)}
                    className="rounded-full bg-[#FF6A1A]/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-[#FF6A1A]/35"
                  >
                    + Produk
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-[11px] text-slate-400 hover:text-rose-300"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/35 bg-[#FF6A1A]/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-[#FF6A1A]/25"
              >
                Masuk / Daftar
              </button>
            )}
          </nav>

          {/* Compact Action Icons + Mobile Burger Toggle */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Pengaturan koneksi & mode"
              title="Pengaturan (Standalone / Integrated)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:border-[#FF6A1A]/60 hover:text-white sm:h-10 sm:w-10"
            >
              <IconSettings className="h-[17px] w-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Keranjang (${cartCount} item)`}
              className="cg-btn-primary relative inline-flex h-9 w-9 items-center justify-center rounded-full sm:h-10 sm:w-10"
            >
              <IconCart className="h-[17px] w-[17px]" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[#07090d] bg-white px-1 text-[10px] font-extrabold text-[#07090d]">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-100 transition hover:border-[#FF6A1A]/60 md:hidden"
            >
              {menuOpen ? (
                <IconClose className="h-4 w-4" />
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Burger Dropdown Menu */}
        {menuOpen && (
          <nav
            aria-label="Menu Navigasi Mobile"
            className="cg-glass mt-2 flex flex-col gap-1 rounded-2xl p-3 md:hidden"
          >
            <a
              href={cfg.dashboardUrl}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-amber-300 transition hover:bg-white/5"
            >
              <IconSparkles className="h-4 w-4" />
              Dashboard AI
            </a>
            <a
              href={cfg.companyUrl}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5"
            >
              <IconBuilding className="h-4 w-4" />
              Tentang Kami
            </a>
            {authUser ? (
              <div className="mt-1 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs">
                <div>
                  <div className="font-semibold text-white">{authUser.name}</div>
                  <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-amber-300">
                    {authUser.role}{authUser.storeName ? ` • ${authUser.storeName}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setMenuOpen(false); handleLogout(); }}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-300"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAuthOpen(true);
                }}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-[#FF6A1A]/15 px-3 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-[#FF6A1A]/25"
              >
                Masuk / Daftar Akun (Buyer &amp; Seller)
              </button>
            )}
          </nav>
        )}
      </header>

      {/* Atmospheric Sunset Hero */}
      <section className="mx-auto mt-6 max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-3xl border border-white/15">
          <img
            src="/brand/hero-hq-sunset.webp"
            alt="Compastian Group Headquarters"
            className="h-[420px] w-full object-cover object-center sm:h-[400px]"
          />
          <div
            className="absolute inset-0 flex flex-col justify-center px-5 py-8 sm:px-12 sm:py-0"
            style={{
              background:
                'linear-gradient(110deg, rgba(7,9,13,0.94) 20%, rgba(7,9,13,0.72) 60%, rgba(255,106,26,0.16) 100%)',
            }}
          >
            <span className="mb-3 inline-block w-fit whitespace-nowrap rounded-full border border-amber-300/35 bg-[#FF6A1A]/15 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-widest text-amber-300 sm:text-[11px]">
              Solusi Digital Siap Pakai
            </span>
            <h1 className="max-w-2xl font-[family-name:var(--font-heading)] text-[26px] font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl">
              Katalog Produk &amp; Jasa Pembuatan Aplikasi
            </h1>
            <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
              Pesan pembuatan website, toko online, aplikasi HP, kasir, atau bot Telegram sesuai
              kebutuhan usaha Anda — plus aplikasi gratis seperti <strong>D-Slim</strong>,{' '}
              <strong>TVKu</strong>, dan <strong>Ketuk2x</strong>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
              <a
                href="#katalog"
                className="cg-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:px-5 sm:text-sm"
              >
                <IconGrid className="h-4 w-4" />
                Lihat Semua ({products.length})
              </a>
              <button
                type="button"
                onClick={() => setCategory('Layanan & Jasa')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#FF6A1A]/60 sm:px-5 sm:text-sm"
              >
                <IconCalculator className="h-4 w-4" />
                Lihat Jasa &amp; Harga
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Store Strip (10+ Stores — Official + Merchant Stores) */}
      {stores.length > 0 && (
        <section className="mx-auto mt-8 max-w-6xl px-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-white">
                Jelajahi Toko ({stores.length} Toko • {products.length} Produk)
              </h2>
              <p className="text-xs text-slate-400">
                Toko resmi Compastian Official + toko mitra. Mode demo — negosiasi lewat chat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStoreModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-[#FF6A1A]/15 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-[#FF6A1A]/25"
            >
              <IconPlus className="h-3.5 w-3.5" />
              Buat Toko / Tambah Produk
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => { setSelectedStore('all'); setVisibleLimit(18); }}
              className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left text-xs transition ${
                selectedStore === 'all'
                  ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="font-bold">Semua Toko</div>
              <div className="text-[10.5px] text-slate-400">{products.length} produk</div>
            </button>
            {stores.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setSelectedStore(st.id);
                  setVisibleLimit(18);
                  trackAi({ eventType: 'store_filter', storeId: st.id });
                }}
                className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left text-xs transition ${
                  selectedStore === st.id
                    ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: st.accentColor }} />
                  {st.name}
                  {st.isOfficial && (
                    <span className="rounded bg-[#FF6A1A] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      OFFICIAL
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[10.5px] text-slate-400">
                  {st.city} • {st.productCount ?? 0} item • ★ {st.rating.toFixed(1)}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* AI Personalized Recommendations for Guest / Customer */}
      {aiRecs.length > 0 && (
        <section className="mx-auto mt-8 max-w-6xl px-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <IconSparkles className="h-4 w-4 text-amber-300" />
              <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-white">
                {aiPersonalized ? 'Rekomendasi AI Berdasarkan Aktivitas Anda' : 'Rekomendasi Pilihan AI'}
              </h2>
            </div>
            <span className="font-[family-name:var(--font-mono)] text-[10px] text-amber-300">
              FastAPI Guest Recommender
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {aiRecs.map((rec) => {
              const full = products.find((p) => p.slug === rec.slug);
              return (
                <button
                  key={rec.slug}
                  type="button"
                  onClick={() => {
                    if (full) {
                      setSelected(full);
                      trackAi({ eventType: 'view', category: full.category, storeId: full.storeId, productSlug: full.slug });
                    }
                  }}
                  className="cg-glass rounded-2xl p-4 text-left transition hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between text-[10px] text-amber-300">
                    <span className="truncate font-semibold">{rec.storeName}</span>
                    <span className="font-[family-name:var(--font-mono)]">AI {rec.score}%</span>
                  </div>
                  <div className="mt-1.5 line-clamp-1 text-sm font-bold text-white">{rec.name}</div>
                  <div className="mt-1 line-clamp-1 text-[11px] text-slate-400">{rec.reason}</div>
                  <div className="mt-2 text-xs font-bold text-[#FFB020]">
                    {formatPrice(rec.price, rec.isFree)}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Category Filters */}
      <section id="katalog" className="mx-auto mt-10 max-w-6xl px-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full min-w-0 flex-1 gap-2.5 lg:max-w-lg">
            <div className="relative flex-1">
              <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari jasa atau aplikasi..."
                className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 backdrop-blur-xl focus:border-[#FF6A1A] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setFilterOpen((v) => !v)}
              aria-expanded={filterOpen}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold backdrop-blur-xl transition ${
                filterOpen || activeFilterCount > 0
                  ? 'border-[#FF6A1A] bg-[#FF6A1A]/15 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:border-white/35 hover:text-white'
              }`}
            >
              <IconSliders className="h-4 w-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6A1A] px-1 text-[10px] font-extrabold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
          <div className="flex min-w-0 flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
                  category === cat
                    ? 'cg-btn-primary'
                    : 'border border-white/12 bg-white/5 text-slate-300 hover:border-[#FF6A1A]/50 hover:text-white'
                }`}
              >
                {friendlyCategory(cat)}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Filter & Sort Panel */}
        {filterOpen && (
          <div className="cg-glass mt-4 rounded-2xl p-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Sort */}
              <div>
                <label className="mb-2 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-amber-300">
                  <IconSort className="h-3.5 w-3.5" />
                  Urutkan
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['featured', 'Direkomendasikan'],
                      ['price-asc', 'Termurah'],
                      ['price-desc', 'Termahal'],
                      ['rating-desc', 'Rating Terbaik'],
                      ['name-asc', 'Nama A–Z'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSortBy(val)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        sortBy === val
                          ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <div className="mb-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-amber-300">
                  Rentang Harga
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', 'Semua'],
                      ['free', 'Gratis'],
                      ['under-1m', 'Di bawah 1 Jt'],
                      ['1m-3.5m', '1 – 3,5 Jt'],
                      ['over-3.5m', 'Di atas 3,5 Jt'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPriceRange(val)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        priceRange === val
                          ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <div className="mb-2 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider text-amber-300">
                  Rating Minimum
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    [0, 'Semua'],
                    [4.8, '★ 4.8+'],
                    [4.9, '★ 4.9+'],
                    [5.0, '★ 5.0'],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMinRating(Number(val))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        minRating === val
                          ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
              <span>
                Menampilkan <strong className="text-white">{filtered.length}</strong> dari{' '}
                <strong className="text-white">{products.length}</strong> produk
                {search.trim() !== '' && searchEngine !== 'local' && (
                  <span className="ml-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-emerald-300">
                    Go Search Live
                  </span>
                )}
              </span>
              {(activeFilterCount > 0 || category !== 'All' || search.trim() !== '') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 font-medium text-amber-300 transition hover:text-white"
                >
                  <IconReset className="h-3.5 w-3.5" />
                  Reset Semua Filter
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product Cards Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((p) => (
            <article
              key={p.slug}
              className="cg-glass group flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1"
            >
              <div className="relative aspect-video overflow-hidden bg-[#0a0e16]">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="truncate font-[family-name:var(--font-mono)] uppercase tracking-wider">
                    {p.storeName || 'Compastian Official'}
                    {p.isOfficial && <span className="ml-1.5 text-[#FF6A1A]">• OFFICIAL</span>}
                  </span>
                  <span className="shrink-0 text-amber-300">★ {p.rating.toFixed(1)}</span>
                </div>

                <h2 className="mt-2 font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                  {p.name}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{p.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {PRODUCT_ESTIMATORS[p.slug] ? (
                    <>
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                        Bisa Pilih Fitur
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                        Terima Beres
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                        Gratis
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                        Bebas Iklan
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-[family-name:var(--font-heading)] text-base font-bold text-[#FFB020]">
                    {formatPrice(p.price, p.isFree)}
                  </span>
                  <div className="flex gap-2">
                    {authUser?.role === 'seller' && authUser.storeId && (p.storeId || 'store-official') === authUser.storeId && (
                      <button
                        type="button"
                        onClick={() => deleteOwnProduct(p.slug, p.name)}
                        aria-label={`Hapus ${p.name}`}
                        title="Hapus produk toko saya"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-400 transition hover:bg-rose-500/20"
                      >
                        <IconTrash className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openChatForProduct(p)}
                      aria-label={`Chat ${p.name}`}
                      title="Chat & Nego"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      <IconMessage className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(p);
                        trackAi({ eventType: 'view', category: p.category, storeId: p.storeId, productSlug: p.slug });
                      }}
                      aria-label={`Detail ${p.name}`}
                      title="Detail"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:border-white/35 hover:text-white"
                    >
                      <IconEye className="h-3.5 w-3.5" />
                    </button>
                    {PRODUCT_ESTIMATORS[p.slug] ? (
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className="cg-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        <IconCalculator className="h-3.5 w-3.5" />
                        Cek Harga
                      </button>
                    ) : p.isOfficial && (p.isFree || p.price === 0) && safeHref(p.externalUrl) ? (
                      <a
                        href={safeHref(p.externalUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cg-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        Kunjungi
                        <IconExternal className="h-3 w-3" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        aria-label={`Tambah ${p.name} ke keranjang`}
                        title="Tambah ke keranjang"
                        className="cg-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        <IconPlus className="h-3.5 w-3.5" />
                        <IconCart className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filtered.length > 0 && (
          <div className="cg-glass mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-slate-400">
              <span>
                Halaman <strong className="text-white">{safePage}</strong> /{' '}
                <strong className="text-white">{totalPages}</strong> •{' '}
                <strong className="text-white">{filtered.length}</strong> produk
              </span>
              <select
                aria-label="Jumlah produk per halaman"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="rounded-lg border border-white/15 bg-[#0b0e15] px-2 py-1 text-xs text-slate-200"
              >
                <option value={12}>12 / hal</option>
                <option value={24}>24 / hal</option>
                <option value={48}>48 / hal</option>
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => { setPage((p) => Math.max(1, p - 1)); document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' }); }}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-slate-200 transition hover:border-[#FF6A1A]/60 disabled:opacity-40"
              >
                « Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                .map((n, idx, arr) => (
                  <React.Fragment key={n}>
                    {idx > 0 && arr[idx - 1] !== n - 1 && <span className="px-1 text-slate-500">…</span>}
                    <button
                      type="button"
                      onClick={() => { setPage(n); document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' }); }}
                      className={`h-8 min-w-8 rounded-lg border px-2 font-semibold transition ${
                        n === safePage
                          ? 'border-[#FF6A1A] bg-[#FF6A1A] text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      {n}
                    </button>
                  </React.Fragment>
                ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' }); }}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-slate-200 transition hover:border-[#FF6A1A]/60 disabled:opacity-40"
              >
                Next »
              </button>
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="cg-glass mt-8 rounded-2xl p-10 text-center text-slate-400">
            Tidak ada produk yang cocok dengan pencarian &ldquo;{search}&rdquo;.
          </div>
        )}
      </section>

      {/* Product Detail Modal (with Per-Product Estimator for Layanan & Jasa) */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="cg-glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#0a0e16]">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-wider text-amber-300">
                {friendlyCategory(selected.category)}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:border-white/35 hover:text-white"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
              {selected.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{selected.description}</p>

            {PRODUCT_ESTIMATORS[selected.slug] ? (
              <ServiceEstimator
                key={selected.slug}
                product={selected}
                profile={PRODUCT_ESTIMATORS[selected.slug]}
                onAddEstimateToCart={(item) => {
                  addToCart(item);
                  setSelected(null);
                }}
              />
            ) : (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="text-lg font-bold text-[#FFB020]">
                  {formatPrice(selected.price, selected.isFree)}
                </span>
                <div className="flex gap-2">
                  {safeHref(selected.externalUrl) && (
                    <a
                      href={safeHref(selected.externalUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white hover:border-[#FF6A1A]"
                    >
                      {selected.isOfficial && (selected.isFree || selected.price === 0) ? 'Buka Landing Page' : 'Link Resmi'}
                      <IconExternal className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      openChatForProduct(selected);
                      setSelected(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <IconMessage className="h-4 w-4" />
                    Chat &amp; Nego
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(selected);
                      setSelected(null);
                    }}
                    className="cg-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                  >
                    <IconCart className="h-4 w-4" />
                    Tambah
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings & Mode Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="cg-glass w-full max-w-md rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                <IconSettings className="h-5 w-5 text-amber-300" />
                Pengaturan Sistem (Team Only)
              </h3>
              <button type="button" onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-white">
                <IconClose className="h-4 w-4" />
              </button>
            </div>
            {!(authUser?.role === 'super_admin' || authUser?.role === 'team_admin') ? (
              <div className="mt-4 space-y-3 text-center text-xs">
                <div className="rounded-2xl border border-amber-300/25 bg-amber-500/[0.06] p-4 text-slate-200">
                  Pengaturan endpoint &amp; mode sistem hanya dapat dikelola oleh{' '}
                  <strong>Team Compastian Group</strong> (`team_admin` / `super_admin`).
                </div>
                <button
                  type="button"
                  onClick={() => { setSettingsOpen(false); setAuthOpen(true); }}
                  className="cg-btn-primary w-full rounded-xl py-2.5 font-semibold"
                >
                  Login Team Compastian Group
                </button>
              </div>
            ) : (
            <>
            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                {(['standalone', 'integrated'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setCfg((c) => ({
                        ...c,
                        mode: m,
                        catalogApi: m === 'integrated' ? 'http://localhost:8000' : 'http://localhost:8201',
                        searchApi: m === 'integrated' ? 'http://localhost:8000' : 'http://localhost:8503',
                      }))
                    }
                    className={`rounded-xl border px-3 py-2 font-semibold capitalize transition ${
                      cfg.mode === m ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white' : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="text-slate-400">Catalog API URL</span>
                <input value={cfg.catalogApi} onChange={(e) => setCfg({ ...cfg, catalogApi: e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-white" />
              </label>
              <label className="block">
                <span className="text-slate-400">Go Gin Search API URL</span>
                <input value={cfg.searchApi} onChange={(e) => setCfg({ ...cfg, searchApi: e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-white" />
              </label>
              <label className="block">
                <span className="text-slate-400">Dashboard URL</span>
                <input value={cfg.dashboardUrl} onChange={(e) => setCfg({ ...cfg, dashboardUrl: e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-white" />
              </label>
              <label className="block">
                <span className="text-slate-400">Company Profile URL</span>
                <input value={cfg.companyUrl} onChange={(e) => setCfg({ ...cfg, companyUrl: e.target.value })} className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-white" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-white/10 pt-4">
              <button type="button" onClick={() => saveCfg(DEFAULT_SETTINGS)} className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300 hover:text-white">
                Reset
              </button>
              <button type="button" onClick={() => saveCfg(cfg)} className="cg-btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
                Simpan &amp; Terapkan
              </button>
            </div>
            </>
            )}
          </div>
        </div>
      )}

      <ChatDrawer
        target={chatTarget}
        catalogApi={cfg.catalogApi}
        authUser={authUser}
        authToken={authToken}
        onOpenAuth={() => setAuthOpen(true)}
        onClose={() => setChatTarget(null)}
      />

      <CreateStoreModal
        open={storeModalOpen}
        stores={stores}
        catalogApi={cfg.catalogApi}
        authUser={authUser}
        authToken={authToken}
        onOpenAuth={() => setAuthOpen(true)}
        onClose={() => setStoreModalOpen(false)}
        onCreated={() => {
          refreshCatalog();
          fetchAiRecs();
        }}
      />

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cg-glass flex h-full w-full max-w-md flex-col p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                <IconCart className="h-5 w-5 text-amber-300" />
                Keranjang ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Tutup keranjang"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:border-white/35 hover:text-white"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-sm text-slate-400">Keranjang masih kosong.</p>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.slug}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{product.name}</div>
                      <div className="text-xs text-amber-300">
                        {qty} × {formatPrice(product.price, product.isFree)}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus ${product.name}`}
                      onClick={() =>
                        setCart((prev) => prev.filter((i) => i.product.slug !== product.slug))
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-slate-400">Total Estimasi</span>
                <span className="font-bold text-white">
                  {cartTotal === 0 ? 'GRATIS' : `Rp ${cartTotal.toLocaleString('id-ID')}`}
                </span>
              </div>
              <a
                href="http://localhost:8082/contact/"
                className="cg-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
              >
                Lanjut Konsultasi
                <IconArrowRight className="h-4 w-4" />
              </a>
            </div>
          </aside>
        </div>
      )}
      {authOpen && (
        <AuthModal
          apiBase={cfg.catalogApi}
          onClose={() => setAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}
