'use client';

import React, { useState } from 'react';
import { IconClose, IconPlus } from './Icons';

export interface StoreSummary {
  id: string;
  slug: string;
  name: string;
  owner: string;
  category: string;
  city: string;
  isOfficial: boolean;
  verified: boolean;
  rating: number;
  accentColor: string;
  tagline: string;
  whatsapp: string;
  productCount?: number;
}

export default function CreateStoreModal({
  open,
  stores,
  catalogApi,
  onClose,
  onCreated,
}: {
  open: boolean;
  stores: StoreSummary[];
  catalogApi: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [tab, setTab] = useState<'store' | 'product'>('store');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  // Store form
  const [sName, setSName] = useState('');
  const [sOwner, setSOwner] = useState('');
  const [sCity, setSCity] = useState('Surabaya');
  const [sCat, setSCat] = useState('Website & Toko Online');
  const [sWa, setSWa] = useState('6281234567890');
  const [sTagline, setSTagline] = useState('');

  // Product form
  const [pStore, setPStore] = useState(stores[0]?.id || 'store-official');
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('Layanan & Jasa');
  const [pPrice, setPPrice] = useState('500000');
  const [pSummary, setPSummary] = useState('');

  if (!open) return null;

  const submitStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim() || !sOwner.trim()) return;
    setBusy(true);
    setNotice('');
    try {
      const res = await fetch(`${catalogApi}/api/v1/stores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: sName,
          owner: sOwner,
          city: sCity,
          category: sCat,
          whatsapp: sWa,
          tagline: sTagline,
        }),
      });
      if (!res.ok) throw new Error('Gagal membuat toko');
      setSName('');
      setSOwner('');
      setSTagline('');
      setNotice('Toko berhasil dibuat! Sekarang Anda bisa menambahkan produk.');
      setTab('product');
      onCreated();
    } catch {
      setNotice('Gagal terhubung ke API katalog. Pastikan backend :8201 aktif.');
    } finally {
      setBusy(false);
    }
  };

  const submitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pSummary.trim()) return;
    setBusy(true);
    setNotice('');
    const slug = `${pName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    try {
      const res = await fetch(`${catalogApi}/api/v1/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          sku: `USR-${Date.now().toString(36).slice(-4).toUpperCase()}`,
          name: pName.trim(),
          category: pCat,
          price: Math.max(0, Number(pPrice) || 0),
          currency: 'IDR',
          isFree: Number(pPrice) === 0,
          stock: 20,
          rating: 5.0,
          badge: Number(pPrice) === 0 ? 'GRATIS' : 'TOKO BARU',
          summary: pSummary.trim(),
          description: pSummary.trim(),
          techStack: ['UMKM', 'Siap Diskusi'],
          image: '/brand/posts/classic-project-web.webp',
          externalUrl: '',
          featured: false,
          storeId: pStore,
        }),
      });
      if (!res.ok) throw new Error('Gagal menambahkan produk');
      setPName('');
      setPSummary('');
      setNotice('Produk berhasil ditambahkan ke katalog!');
      onCreated();
    } catch {
      setNotice('Gagal menambahkan produk. Pastikan backend :8201 aktif.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="cg-glass max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold text-white">
            <IconPlus className="h-5 w-5 text-amber-300" />
            Buka Toko &amp; Kelola Produk
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => { setTab('store'); setNotice(''); }}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
              tab === 'store' ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white' : 'border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            1. Buat Toko Baru
          </button>
          <button
            type="button"
            onClick={() => { setTab('product'); setNotice(''); }}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
              tab === 'product' ? 'border-[#FF6A1A] bg-[#FF6A1A]/20 text-white' : 'border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            2. Tambah Produk
          </button>
        </div>

        {notice && (
          <div className="mt-3 rounded-xl border border-amber-300/30 bg-[#FF6A1A]/10 px-3 py-2 text-xs text-amber-200">
            {notice}
          </div>
        )}

        {tab === 'store' ? (
          <form onSubmit={submitStore} className="mt-4 space-y-3 text-xs">
            <label className="block">
              <span className="text-slate-400">Nama Toko</span>
              <input required value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Contoh: Berkah Digital Studio" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-slate-400">Nama Pemilik</span>
                <input required value={sOwner} onChange={(e) => setSOwner(e.target.value)} placeholder="Nama Anda" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
              </label>
              <label className="block">
                <span className="text-slate-400">Kota</span>
                <input value={sCity} onChange={(e) => setSCity(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-slate-400">Kategori Utama</span>
                <input value={sCat} onChange={(e) => setSCat(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
              </label>
              <label className="block">
                <span className="text-slate-400">No. WhatsApp (628...)</span>
                <input value={sWa} onChange={(e) => setSWa(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
              </label>
            </div>
            <label className="block">
              <span className="text-slate-400">Deskripsi Singkat</span>
              <input value={sTagline} onChange={(e) => setSTagline(e.target.value)} placeholder="Apa yang dijual di toko Anda?" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
            </label>
            <button type="submit" disabled={busy} className="cg-btn-primary w-full rounded-xl py-2.5 text-xs font-semibold">
              {busy ? 'Menyimpan...' : 'Buat Toko Sekarang'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitProduct} className="mt-4 space-y-3 text-xs">
            <label className="block">
              <span className="text-slate-400">Pilih Toko</span>
              <select value={pStore} onChange={(e) => setPStore(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2.5 text-white">
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}{s.isOfficial ? ' (Official)' : ''}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-slate-400">Nama Produk / Jasa</span>
              <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Contoh: Jasa Redesign Website Toko" className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="text-slate-400">Kategori</span>
                <select value={pCat} onChange={(e) => setPCat(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2.5 text-white">
                  <option value="Layanan & Jasa">Jasa Pembuatan</option>
                  <option value="Android">Aplikasi HP</option>
                  <option value="Automation">Otomatisasi</option>
                  <option value="Mobile & Finance">Keuangan</option>
                </select>
              </label>
              <label className="block">
                <span className="text-slate-400">Harga (Rp, 0 = Gratis)</span>
                <input type="number" min="0" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
              </label>
            </div>
            <label className="block">
              <span className="text-slate-400">Ringkasan Produk</span>
              <textarea required rows={3} value={pSummary} onChange={(e) => setPSummary(e.target.value)} placeholder="Jelaskan manfaat singkat produk/jasa Anda..." className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white" />
            </label>
            <button type="submit" disabled={busy} className="cg-btn-primary w-full rounded-xl py-2.5 text-xs font-semibold">
              {busy ? 'Menambahkan...' : 'Simpan Produk ke Katalog'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
