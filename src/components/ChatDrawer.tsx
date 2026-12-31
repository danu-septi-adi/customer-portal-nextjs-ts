'use client';

import React, { useEffect, useState } from 'react';
import { IconClose, IconExternal, IconMessage } from './Icons';
import type { AuthUser } from './AuthModal';

export interface ChatTarget {
  storeId: string;
  storeName: string;
  productSlug: string;
  productName: string;
  initialText?: string;
  whatsapp?: string;
}

interface ChatMsg {
  id: string;
  sender: 'buyer' | 'seller';
  senderName: string;
  text: string;
  createdAt: string;
}

export default function ChatDrawer({
  target,
  catalogApi,
  authUser,
  authToken,
  onOpenAuth,
  onClose,
}: {
  target: ChatTarget | null;
  catalogApi: string;
  authUser: AuthUser | null;
  authToken: string;
  onOpenAuth: () => void;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');

  const threadId = target ? `${target.storeId}__${target.productSlug}` : '';
  const isStoreOwner = Boolean(
    target &&
      authUser?.role === 'seller' &&
      authUser.storeId &&
      authUser.storeId === target.storeId,
  );
  const autoRoleLabel = isStoreOwner
    ? `Penjual • ${authUser?.storeName || target?.storeName}`
    : authUser
      ? `Pembeli • ${authUser.name}`
      : '';

  useEffect(() => {
    if (!target) return;
    setInput(target.initialText || '');
    setErr('');
    const key = `cg_chat_${threadId}`;
    try {
      const local = localStorage.getItem(key);
      if (local) setMessages(JSON.parse(local));
      else {
        setMessages([
          {
            id: 'welcome',
            sender: 'seller',
            senderName: target.storeName,
            text: `Halo! Ada yang ingin ditanyakan atau dinegosiasikan tentang "${target.productName}"? Silakan kirim pesan di sini.`,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch {}
    fetch(`${catalogApi}/api/v1/chats?threadId=${encodeURIComponent(threadId)}`)
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.data) && json.data.length > 0) {
          setMessages(json.data);
        }
      })
      .catch(() => {});
  }, [target, threadId, catalogApi]);

  if (!target) return null;

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser || !authToken) {
      onOpenAuth();
      return;
    }
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setErr('');
    try {
      const res = await fetch(`${catalogApi}/api/v1/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          threadId,
          storeId: target.storeId,
          productSlug: target.productSlug,
          productName: target.productName,
          text,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Gagal mengirim pesan');
      setInput('');
      if (Array.isArray(json.data)) {
        const next = [...messages, ...json.data];
        setMessages(next);
        try { localStorage.setItem(`cg_chat_${threadId}`, JSON.stringify(next)); } catch {}
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : 'Gagal terhubung ke server chat');
    } finally {
      setSending(false);
    }
  };

  const safeDigits = (target.whatsapp || '6281234567890').replace(/\D/g, '') || '6281234567890';
  const waText = encodeURIComponent(
    `Halo ${target.storeName}, saya ingin lanjut diskusi & nego untuk "${target.productName}".`,
  );
  const waUrl = `https://wa.me/${safeDigits}?text=${waText}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="cg-glass flex h-full w-full max-w-md flex-col p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-white/10 pb-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-amber-300">
              <IconMessage className="h-3.5 w-3.5" />
              Chat &amp; Nego • {target.storeName}
            </div>
            <h3 className="truncate font-[family-name:var(--font-heading)] text-base font-bold text-white">
              {target.productName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup chat"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-white"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 rounded-xl border border-amber-300/20 bg-[#FF6A1A]/10 px-3 py-2 text-[11px] leading-snug text-amber-200">
          Mode demo: pembayaran otomatis (Midtrans) belum aktif. Peran <strong>Pembeli / Penjual</strong> dideteksi otomatis dari akun &amp; pemilik produk.
        </div>

        <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'buyer' ? 'items-end' : 'items-start'}`}
            >
              <span className="mb-0.5 text-[10px] text-slate-400">
                {m.senderName} •{' '}
                <span className={m.sender === 'seller' ? 'text-emerald-300' : 'text-amber-300'}>
                  {m.sender === 'seller' ? 'Penjual' : 'Pembeli'}
                </span>
              </span>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.sender === 'buyer'
                    ? 'bg-gradient-to-b from-[#ff7a2f] to-[#e8590c] text-white'
                    : 'border border-emerald-400/20 bg-emerald-500/10 text-slate-100'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        {!authUser ? (
          <div className="mt-3 space-y-2 border-t border-white/10 pt-3 text-center">
            <p className="text-xs text-slate-300">
              Silakan login terlebih dahulu agar identitas <strong>Pembeli / Penjual</strong> terverifikasi otomatis.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="cg-btn-primary w-full rounded-xl py-2.5 text-xs font-semibold"
            >
              Masuk untuk Mulai Chat &amp; Nego
            </button>
          </div>
        ) : (
          <form onSubmit={sendMessage} className="mt-3 space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px]">
              <span className="text-slate-400">Teridentifikasi otomatis sebagai:</span>
              <span className={`font-[family-name:var(--font-mono)] font-semibold ${isStoreOwner ? 'text-emerald-300' : 'text-amber-300'}`}>
                {autoRoleLabel}
              </span>
            </div>
            {err && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-300">
                {err}
              </div>
            )}
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1000}
                placeholder={isStoreOwner ? `Balas sebagai pemilik ${target.storeName}...` : 'Tulis pertanyaan atau penawaran harga...'}
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs text-white placeholder-slate-400 focus:border-[#FF6A1A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="cg-btn-primary rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                Kirim
              </button>
            </div>
          </form>
        )}

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 py-2 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
          >
            Lanjut WhatsApp
            <IconExternal className="h-3 w-3" />
          </a>
          <a
            href={`mailto:partnership@compastian.local?subject=${encodeURIComponent('Nego: ' + target.productName)}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-[11px] font-semibold text-slate-200 hover:border-white/35"
          >
            Kirim Email
            <IconExternal className="h-3 w-3" />
          </a>
        </div>
      </aside>
    </div>
  );
}
