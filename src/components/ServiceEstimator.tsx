'use client';

import React, { useMemo, useState } from 'react';
import type { Product } from './MarketplaceClient';
import type { ProductEstimatorProfile } from './serviceEstimatorConfig';
import {
  IconCart,
  IconCheck,
  IconClock,
  IconCopy,
  IconExternal,
  IconMessage,
  IconReset,
  IconZap,
} from './Icons';

const formatIDR = (val: number) => `Rp ${Math.round(val).toLocaleString('id-ID')}`;

export default function ServiceEstimator({
  product,
  profile,
  onAddEstimateToCart,
}: {
  product: Product;
  profile: ProductEstimatorProfile;
  onAddEstimateToCart: (item: Product) => void;
}) {
  const defaultIds = useMemo(
    () => profile.features.filter((f) => f.defaultOn).map((f) => f.id),
    [profile],
  );
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(defaultIds);
  const [rushMode, setRushMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const chosenFeatures = useMemo(
    () => profile.features.filter((f) => selectedFeatures.includes(f.id)),
    [profile, selectedFeatures],
  );

  const { subtotal, totalPrice, totalDays } = useMemo(() => {
    const featPrice = chosenFeatures.reduce((sum, f) => sum + f.price, 0);
    const featDays = chosenFeatures.reduce((sum, f) => sum + f.days, 0);
    const sub = product.price + featPrice;
    const rawDays = profile.baseDays + featDays;
    return {
      subtotal: sub,
      totalPrice: rushMode ? Math.round(sub * 1.25) : sub,
      totalDays: rushMode ? Math.max(2, Math.ceil(rawDays * 0.7)) : rawDays,
    };
  }, [product.price, profile.baseDays, chosenFeatures, rushMode]);

  const summaryText = useMemo(() => {
    const featLines =
      chosenFeatures.length > 0
        ? chosenFeatures.map((f) => `- ${f.label} (${formatIDR(f.price)})`).join('\n')
        : '- Paket dasar tanpa fitur tambahan';
    return [
      'Halo Compastian Group, saya ingin konsultasi pembuatan:',
      '',
      `Layanan: ${product.name} (${profile.summaryLabel})`,
      `Kecepatan: ${rushMode ? 'Lebih Cepat (+25%)' : 'Normal'}`,
      'Kebutuhan yang dipilih:',
      featLines,
      '',
      `Perkiraan Biaya: ${formatIDR(totalPrice)}`,
      `Perkiraan Waktu: ± ${totalDays} hari kerja`,
      '',
      'Boleh info jadwal diskusi lebih lanjut?',
    ].join('\n');
  }, [product.name, profile.summaryLabel, chosenFeatures, rushMode, totalPrice, totalDays]);

  const mailtoUrl = useMemo(() => {
    const subject = encodeURIComponent(
      `Diskusi ${product.name} (${formatIDR(totalPrice)})`,
    );
    const body = encodeURIComponent(summaryText);
    return `mailto:partnership@compastian.local?subject=${subject}&body=${body}`;
  }, [product.name, totalPrice, summaryText]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleAddToCart = () => {
    const slug = `est-${product.slug}-${selectedFeatures.sort().join('-') || 'base'}${rushMode ? '-exp' : ''}`;
    onAddEstimateToCart({
      ...product,
      slug,
      name: `${product.name}${rushMode ? ' (Express)' : ''}`,
      price: totalPrice,
      badge: `${chosenFeatures.length} FITUR • ±${totalDays} HARI`,
      summary:
        chosenFeatures.length > 0
          ? chosenFeatures.map((f) => f.label).join(', ')
          : product.summary,
    });
  };

  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-amber-300">
            Pilih Kebutuhan Anda
          </span>
          <h4 className="text-sm font-bold text-white">
            Hitung Perkiraan Biaya &amp; Waktu Pengerjaan
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-slate-200">
            <IconClock className="h-3 w-3 text-amber-300" />± {totalDays} hari
          </span>
          {selectedFeatures.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedFeatures([])}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-amber-300"
            >
              <IconReset className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Tailored Feature Checkboxes */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {profile.features.map((feat) => {
          const checked = selectedFeatures.includes(feat.id);
          return (
            <label
              key={feat.id}
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                checked
                  ? 'border-amber-300/50 bg-[#FF6A1A]/12'
                  : 'border-white/10 bg-white/[0.02] hover:border-white/25'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleFeature(feat.id)}
                className="mt-0.5 h-4 w-4 accent-[#FF6A1A]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{feat.label}</span>
                  <span className="whitespace-nowrap font-[family-name:var(--font-mono)] text-[10.5px] text-amber-300">
                    +{formatIDR(feat.price)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{feat.desc}</p>
              </div>
            </label>
          );
        })}
      </div>

      {/* Express Mode */}
      <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <IconZap className="h-4 w-4 text-amber-300" />
          <span className="text-xs font-semibold text-white">Pengerjaan Lebih Cepat (+25%)</span>
          <span className="hidden text-[11px] text-slate-400 sm:inline">
            • Selesai sekitar 30% lebih cepat
          </span>
        </div>
        <input
          type="checkbox"
          checked={rushMode}
          onChange={(e) => setRushMode(e.target.checked)}
          className="h-4 w-4 accent-[#FF6A1A]"
        />
      </label>

      {/* Total & Actions */}
      <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>Estimasi Total ({chosenFeatures.length} fitur)</span>
            {rushMode && <span className="line-through">{formatIDR(subtotal)}</span>}
          </div>
          <div className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#FFB020]">
            {formatIDR(totalPrice)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/35"
          >
            {copied ? (
              <>
                <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                Tersalin
              </>
            ) : (
              <>
                <IconCopy className="h-3.5 w-3.5" />
                Salin
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:border-[#FF6A1A]/60"
          >
            <IconCart className="h-3.5 w-3.5" />
            Keranjang
          </button>
          <a
            href={mailtoUrl}
            className="cg-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <IconMessage className="h-3.5 w-3.5" />
            Diskusikan Sekarang
          </a>
        </div>
      </div>

      <div className="mt-2 text-right">
        <a
          href="http://localhost:8082/contact/"
          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300"
        >
          Atau hubungi lewat formulir kontak
          <IconExternal className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
