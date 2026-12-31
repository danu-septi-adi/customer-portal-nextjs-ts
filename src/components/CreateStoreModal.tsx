'use client';

import React, { useState } from 'react';
import { IconClose, IconPlus } from './Icons';
import type { AuthUser } from './AuthModal';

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
  catalogApi,
  authUser,
  authToken,
  onOpenAuth,
  onClose,
  onCreated,
}: {
  open: boolean;
  stores?: StoreSummary[];
  catalogApi: string;
  authUser: AuthUser | null;
  authToken: string;
  onOpenAuth: () => void;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState('Layanan & Jasa');
  const [pPrice, setPPrice] = useState('500000');
  const [pSummary, setPSummary] = useState('');

  if (!open) return null;

  const isSeller = authUser?.role === 'seller' && Boolean(authUser.storeId);

  const submitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSeller || !authUser?.storeId || !authToken) return;
    if (!pName.trim() || !pSummary.trim()) return;
    setBusy(true);
    setNotice('');
    const slug = `${pName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    try {
      const res = await fetch(`${catalogApi}/api/v1/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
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
          storeId: authUser.storeId,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Gagal menambahkan produk');
      setPName('');
      setPSummary('');
      setNotice(`Produk berhasil ditambahkan ke toko "${authUser.storeName}"!`);
      onCreated();
    } catch (err: unknown) {
      setNotice(err instanceof Error ? err.message : 'Gagal menambahkan produk.');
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
            Kelola Produk Toko Saya
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        {!isSeller ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="rounded-2xl border border-amber-300/25 bg-amber-500/[0.06] p-4 text-sm text-slate-200">
              {authUser?.role === 'buyer' ? (
                <>
                  Akun Anda saat ini adalah <strong>Pembeli (Buyer)</strong>. Untuk membuka toko dan menambah produk, silakan daftar atau masuk sebagai <strong>Penjual (Seller)</strong>.
                </>
              ) : (
                <>
                  Silakan <strong>Masuk sebagai Penjual (Seller)</strong> atau <strong>Daftar Akun Seller Baru</strong> untuk mengelola produk toko Anda sendiri.
                </>
              )}
              <div className="mt-2 font-[family-name:var(--font-mono)] text-[11px] text-amber-300">
                Keamanan aktif: satu toko hanya dapat mengelola tokonya sendiri.
              </div>
            </div>
            <button
              type="button"
              onClick={() => { onClose(); onOpenAuth(); }}
              className="cg-btn-primary w-full rounded-xl py-2.5 text-sm font-semibold"
            >
              Masuk / Daftar Akun Seller
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  Toko Terverifikasi (Milik Anda)
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">{authUser.storeName}</div>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-emerald-200">
                OWNER
              </span>
            </div>

            {notice && (
              <div className="mt-3 rounded-xl border border-amber-300/30 bg-[#FF6A1A]/10 px-3 py-2 text-xs text-amber-200">
                {notice}
              </div>
            )}

            <form onSubmit={submitProduct} className="mt-4 space-y-3 text-xs">
              <label className="block">
                <span className="text-slate-400">Nama Produk / Jasa</span>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  maxLength={120}
                  placeholder="Contoh: Jasa Redesign Website Toko"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-slate-400">Kategori</span>
                  <select
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0f172a] px-3 py-2.5 text-white"
                  >
                    <option value="Layanan & Jasa">Jasa Pembuatan</option>
                    <option value="Android">Aplikasi HP</option>
                    <option value="Automation">Otomatisasi</option>
                    <option value="Mobile & Finance">Keuangan</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-slate-400">Harga (Rp, 0 = Gratis)</span>
                  <input
                    type="number"
                    min="0"
                    max="1000000000"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-slate-400">Ringkasan Produk</span>
                <textarea
                  required
                  rows={3}
                  maxLength={400}
                  value={pSummary}
                  onChange={(e) => setPSummary(e.target.value)}
                  placeholder="Jelaskan manfaat singkat produk/jasa Anda..."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white"
                />
              </label>
              <button type="submit" disabled={busy} className="cg-btn-primary w-full rounded-xl py-2.5 text-xs font-semibold">
                {busy ? 'Menambahkan...' : `Simpan ke ${authUser.storeName}`}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
