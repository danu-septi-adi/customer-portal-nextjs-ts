'use client';

import React, { useState } from 'react';
import { IconClose } from './Icons';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'team_admin' | 'buyer' | 'seller';
  allowedPlatforms?: string[];
  city: string;
  whatsapp: string;
  storeId?: string;
  storeName?: string;
  createdAt: string;
}

interface AuthModalProps {
  apiBase: string;
  onClose: () => void;
  onSuccess: (token: string, user: AuthUser) => void;
}

export default function AuthModal({ apiBase, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Surabaya');
  const [whatsapp, setWhatsapp] = useState('62812');
  const [storeName, setStoreName] = useState('');
  const [storeCategory, setStoreCategory] = useState('Website & Toko Online');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submitLogin = async (useEmail: string, usePassword: string) => {
    setBusy(true);
    setErr('');
    try {
      const res = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: useEmail, password: usePassword, platform: 'marketfront' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal masuk');
      onSuccess(json.token, json.user);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Gagal menghubungi server auth');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'login') {
      await submitLogin(email, password);
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const res = await fetch(`${apiBase}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          city,
          whatsapp,
          storeName: role === 'seller' ? storeName : undefined,
          storeCategory: role === 'seller' ? storeCategory : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal mendaftar');
      onSuccess(json.token, json.user);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Gagal menghubungi server auth');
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
        className="cg-glass max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
              {tab === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
            </h2>
            <p className="text-xs text-slate-400">
              Alur marketplace lengkap: akun Pembeli &amp; Penjual (Buka Toko).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal akun"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-white"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(['login', 'register'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setTab(t); setErr(''); }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                tab === t
                  ? 'bg-[#FF6A1A] text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          ))}
        </div>

        {/* 1-Click Demo Login Buttons */}
        {tab === 'login' && (
          <div className="mb-4 rounded-2xl border border-amber-300/20 bg-amber-500/[0.06] p-3">
            <div className="mb-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-amber-300">
              Login Cepat Demo (Password: demo1234)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => submitLogin('buyer@compastian.com', 'demo1234')}
                className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-2 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-500/20"
              >
                🛒 Demo Pembeli
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => submitLogin('seller@compastian.com', 'demo1234')}
                className="rounded-lg border border-orange-400/30 bg-orange-500/10 px-2.5 py-2 text-[11px] font-semibold text-orange-200 transition hover:bg-orange-500/20"
              >
                🏪 Demo Penjual
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => submitLogin('superadmin@compastian.com', 'demo1234')}
                className="col-span-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-2 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
              >
                🛡 Team / Super Global Admin Compastian
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <>
              <div>
                <div className="mb-1.5 text-xs font-medium text-slate-300">Pilih Jenis Akun</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      role === 'buyer'
                        ? 'border-sky-400 bg-sky-500/15 text-white'
                        : 'border-white/10 bg-white/[0.03] text-slate-400'
                    }`}
                  >
                    <div className="font-bold">Pembeli (Buyer)</div>
                    <div className="text-[10.5px] opacity-80">Beli &amp; nego produk</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      role === 'seller'
                        ? 'border-[#FF6A1A] bg-[#FF6A1A]/15 text-white'
                        : 'border-white/10 bg-white/[0.03] text-slate-400'
                    }`}
                  >
                    <div className="font-bold">Penjual (Seller)</div>
                    <div className="text-[10.5px] opacity-80">Otomatis buka toko</div>
                  </button>
                </div>
              </div>

              <label className="block text-xs text-slate-300">
                Nama Lengkap
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="cth: Andi Wijaya"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
                />
              </label>
            </>
          )}

          <label className="block text-xs text-slate-300">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={120}
              placeholder="nama@email.com"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
            />
          </label>

          <label className="block text-xs text-slate-300">
            Password
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              maxLength={128}
              placeholder="Minimal 6 karakter"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
            />
          </label>

          {tab === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block text-xs text-slate-300">
                  Kota
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    maxLength={60}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  WhatsApp
                  <input
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    maxLength={16}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
                  />
                </label>
              </div>

              {role === 'seller' && (
                <div className="space-y-2.5 rounded-2xl border border-[#FF6A1A]/25 bg-[#FF6A1A]/[0.06] p-3">
                  <div className="text-[11px] font-semibold text-amber-300">
                    Detail Toko Baru (Otomatis Dibuat)
                  </div>
                  <label className="block text-xs text-slate-300">
                    Nama Toko
                    <input
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      maxLength={80}
                      placeholder="cth: Berkah Digital Studio"
                      className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
                    />
                  </label>
                  <label className="block text-xs text-slate-300">
                    Kategori Utama
                    <select
                      value={storeCategory}
                      onChange={(e) => setStoreCategory(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#0b0e15] px-3 py-2 text-sm text-white outline-none focus:border-[#FF6A1A]"
                    >
                      <option>Website &amp; Toko Online</option>
                      <option>Aplikasi HP</option>
                      <option>Otomatisasi &amp; Bot</option>
                      <option>Kasir &amp; Komputer</option>
                      <option>Desain &amp; Template</option>
                      <option>Layanan &amp; Jasa</option>
                    </select>
                  </label>
                </div>
              )}
            </>
          )}

          {err && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {err}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="cg-btn-primary w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {busy
              ? 'Memproses...'
              : tab === 'login'
                ? 'Masuk Sekarang'
                : role === 'seller'
                  ? 'Daftar & Buka Toko'
                  : 'Daftar Akun Pembeli'}
          </button>
        </form>
      </div>
    </div>
  );
}
