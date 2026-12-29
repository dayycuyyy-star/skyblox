import React from 'react';
import {
  ArrowRight,
  Clock,
  CreditCard,
  Gift,
  Headphones,
  ReceiptText,
  ShieldCheck,
  Snowflake,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { ActiveGame } from '../types/store';
import { ProductCatalog } from '../data/productCatalog';
import { formatRupiah } from '../data/robuxData';
import { SkybloxEventCard } from './SkybloxEventCard';
import { IceFishingAnimation } from './IceFishingAnimation';
import { Interactive3DPoster } from './Interactive3DPoster';
import {
  MagneticButton,
  ScrollReveal,
  SpotlightCard,
  TiltCard,
} from './InteractiveEffects';

interface HomeBerandaProps {
  onSelectGame: (game: ActiveGame) => void;
  onSelectCategory?: (category: 'via_username' | 'gift_card', productId?: string) => void;
  onOpenGameTopUp: (gameId: string) => void;
  onOpenTracker: () => void;
  catalog?: ProductCatalog;
}

export const HomeBeranda: React.FC<HomeBerandaProps> = ({
  onSelectGame,
  onSelectCategory,
  onOpenTracker,
  catalog,
}) => {
  const robux100 = catalog?.via_username?.find((p) => p.id === 'rbx-100');
  const robux300 = catalog?.via_username?.find((p) => p.id === 'rbx-300');
  const robux1000 = catalog?.via_username?.find((p) => p.id === 'rbx-1000');
  const giftCardFirst = catalog?.gift_card?.[0];

  const handleOpen = (cat: 'via_username' | 'gift_card', productId?: string) => {
    onSelectGame('roblox');
    onSelectCategory?.(cat, productId);
  };

  const serviceCards = [
    {
      id: 'via-username',
      kicker: 'Terpopuler',
      borderClass: 'border-sky-200 hover:border-sky-400',
      tintClass: 'from-sky-50 via-white to-white',
      iconBg: 'bg-sky-100 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
      icon: UserCheck,
      title: 'Robux Via Username',
      subtitle: 'Instan & 100% Legal',
      price: robux100 ? `Mulai ${formatRupiah(robux100.basePrice)}` : 'Mulai Rp 11.213',
      action: () => handleOpen('via_username'),
    },
    {
      id: 'gift-card',
      kicker: 'Voucher US',
      borderClass: 'border-blue-200 hover:border-blue-400',
      tintClass: 'from-blue-50 via-white to-white',
      iconBg: 'bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
      icon: Gift,
      title: 'Gift Card US',
      subtitle: 'Kode Digital Resmi',
      price: giftCardFirst ? `Mulai ${formatRupiah(giftCardFirst.basePrice)}` : 'Cek Harga',
      action: () => handleOpen('gift_card'),
    },
    {
      id: 'paket-300',
      kicker: 'Hemat',
      borderClass: 'border-sky-200 hover:border-sky-400',
      tintClass: 'from-cyan-50/70 via-white to-white',
      iconBg: 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white',
      icon: Sparkles,
      title: '300 Robux',
      subtitle: 'Favorit Pemula',
      price: robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000',
      action: () => handleOpen('via_username', 'rbx-300'),
    },
    {
      id: 'paket-1000',
      kicker: 'Best Seller',
      borderClass: 'border-blue-300 hover:border-blue-500',
      tintClass: 'from-sky-100/70 via-white to-white',
      iconBg: 'bg-gradient-to-br from-sky-600 to-blue-700 text-white',
      icon: Zap,
      title: '1.000 Robux',
      subtitle: 'Paling Laris 24 Jam',
      price: robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000',
      action: () => handleOpen('via_username', 'rbx-1000'),
    },
  ];

  return (
    <div className="relative pb-12">
      {/* Subtle Sky Blue Background Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.16),transparent_58%)] pointer-events-none" />
      <div className="absolute top-24 left-6 text-sky-200/80 pointer-events-none hidden sm:block animate-floatSlow">
        <Snowflake className="w-10 h-10" />
      </div>
      <div
        className="absolute top-40 right-10 text-sky-200/70 pointer-events-none hidden sm:block animate-floatSlow"
        style={{ animationDelay: '1.2s' }}
      >
        <Snowflake className="w-8 h-8" />
      </div>

      {/* Top Running Ticker (Biru Putih) */}
      <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-sky-600 text-white overflow-hidden py-1.5 px-4 shadow-sm">
        <div className="flex items-center gap-4 animate-marquee whitespace-nowrap text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <Snowflake className="w-3.5 h-3.5" />
            <span>Promo Skyblox:</span>
          </span>
          <span>100 Robux hanya {robux100 ? formatRupiah(robux100.basePrice) : 'Rp 11.213'}</span>
          <span className="text-sky-200">·</span>
          <span>300 Robux hanya {robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000'}</span>
          <span className="text-sky-200">·</span>
          <span>1.000 Robux hanya {robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000'}</span>
          <span className="text-sky-200">·</span>
          <span>Event Skyblox: Total Hadiah 50.000 Robux</span>
          <span className="text-sky-200">·</span>
          <span>Bayar Mudah: QRIS &amp; GoPay (083895676558)</span>
          <span className="text-sky-200">·</span>
          <span>CS Aktif 24 Jam: 0817-6538-2412</span>
          <span className="text-sky-200">·</span>
          <span>Proses Cepat, Aman &amp; 100% Legal Tanpa Password</span>
          <span className="text-sky-200">·</span>
          <span>100 Robux hanya {robux100 ? formatRupiah(robux100.basePrice) : 'Rp 11.213'}</span>
          <span className="text-sky-200">·</span>
          <span>300 Robux hanya {robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000'}</span>
          <span className="text-sky-200">·</span>
          <span>1.000 Robux hanya {robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000'}</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-6 sm:pt-8 space-y-10 relative z-10">
        {/* ===================================================== */}
        {/* HERO SECTION - 3D Animated Sky Fantasy Poster + CTAs  */}
        {/* ===================================================== */}
        <section className="space-y-5">
          {/* Moving 3D Interactive Poster */}
          <Interactive3DPoster
            src="/assets/aistudio/Langit_Fantasi_dengan_Koin_Robux_c08be655.png"
            alt="Poster 3D Skyblox Top Up Robux"
          />

          {/* Clean Blue & White Spotlight Action Bar */}
          <SpotlightCard
            spotlightColor="rgba(14, 165, 233, 0.14)"
            className="rounded-[1.75rem] bg-white border border-sky-200/90 shadow-[0_18px_40px_-20px_rgba(2,132,199,0.28)]"
          >
            <div className="p-5 sm:p-7 flex flex-col lg:flex-row items-center justify-between gap-5">
              <div className="space-y-1.5 text-center lg:text-left">
                <p className="text-xs font-semibold text-sky-700">
                  Toko Robux Terpercaya · 100% Legal · Tanpa Password
                </p>
                <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-slate-900 leading-tight text-balance">
                  Top Up Robux <span className="text-sky-600">Termurah</span> &amp; Buka 24 Jam
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 font-medium flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1">
                  <span>Proses 1–10 Menit</span>
                  <span aria-hidden="true" className="text-sky-300">·</span>
                  <span>Mulai Rp 11.213</span>
                  <span aria-hidden="true" className="text-sky-300">·</span>
                  <span>QRIS &amp; GoPay Resmi</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <MagneticButton
                  type="button"
                  onClick={() => handleOpen('via_username')}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-sm shadow-lg shadow-sky-500/30 flex items-center gap-2 active:scale-95 cursor-pointer group"
                >
                  <span>Top Up Robux Sekarang</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  strength={0.18}
                  onClick={onOpenTracker}
                  className="px-5 py-3 rounded-full bg-white hover:bg-sky-50 text-sky-700 border-2 border-sky-200 hover:border-sky-400 font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <ReceiptText className="w-4 h-4" />
                  <span>Cek Pesanan</span>
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </section>

        {/* Animated Frosted Ice Fishing Strip */}
        <ScrollReveal delayMs={40}>
          <IceFishingAnimation />
        </ScrollReveal>

        {/* ===================================================== */}
        {/* PILIHAN LAYANAN & KATEGORI (Tilt Cards)               */}
        {/* ===================================================== */}
        <ScrollReveal delayMs={60}>
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-2 px-1">
              <div>
                <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight">
                  <span className="text-sky-600">Pilihan</span>{' '}
                  <span className="text-slate-900">Layanan &amp; Kategori</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Klik layanan Roblox pilihanmu untuk langsung mengisi username dan checkout.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {serviceCards.map((card) => {
                const Icon = card.icon;
                return (
                  <TiltCard
                    key={card.id}
                    asButton
                    onClick={card.action}
                    maxTilt={7}
                    spotlightColor="rgba(14, 165, 233, 0.16)"
                    className={`group rounded-3xl bg-gradient-to-b ${card.tintClass} border-2 ${card.borderClass} p-4 sm:p-5 text-center shadow-[0_10px_26px_-14px_rgba(2,132,199,0.22)] hover:shadow-[0_18px_36px_-12px_rgba(2,132,199,0.32)] cursor-pointer flex flex-col items-center`}
                  >
                    <p className="text-[11px] font-bold text-sky-600 mb-3">
                      {card.kicker}
                    </p>

                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-sky-100 shadow-sm flex items-center justify-center mb-4 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2">
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center transition-colors duration-200 ${card.iconBg}`}
                      >
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                    </div>

                    <h3 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-sky-700 transition-colors tracking-tight leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 font-medium">
                      {card.subtitle}
                    </p>
                    <span className="mt-3 text-xs sm:text-sm font-black text-sky-600 tabular-nums">
                      {card.price}
                    </span>
                  </TiltCard>
                );
              })}
            </div>
          </section>
        </ScrollReveal>

        {/* ===================================================== */}
        {/* EVENT SKYBLOX (Total Hadiah 50.000 Robux)             */}
        {/* ===================================================== */}
        <ScrollReveal delayMs={80}>
          <section id="event-skyblox" className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight">
                <span className="text-sky-600">Event</span>{' '}
                <span className="text-slate-900">Skyblox Spesial</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Ikuti event top up Skyblox dan menangkan total hadiah 50.000 Robux!
              </p>
            </div>
            <div className="max-w-xl mx-auto">
              <SkybloxEventCard onTopUp={() => handleOpen('via_username')} />
            </div>
          </section>
        </ScrollReveal>

        {/* ===================================================== */}
        {/* KEUNGGULAN & PEMBAYARAN RESMI (Spotlight Cards)       */}
        {/* ===================================================== */}
        <ScrollReveal delayMs={100}>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SpotlightCard className="sky-card rounded-3xl p-5 hover:-translate-y-0.5 hover:border-sky-300 transition-all duration-200">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-slate-900">2 Metode Bayar Resmi</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    QRIS Standar Nasional &amp; GoPay <strong>083895676558</strong>.
                  </p>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="sky-card rounded-3xl p-5 hover:-translate-y-0.5 hover:border-sky-300 transition-all duration-200">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-slate-900">Buka 24 Jam Nonstop</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pesan kapan saja. Verifikasi cepat dan status pesanan dapat dilacak langsung.
                  </p>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="sky-card rounded-3xl p-5 hover:-translate-y-0.5 hover:border-sky-300 transition-all duration-200">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-slate-900">Customer Service Siaga</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Butuh bantuan? Hubungi WhatsApp resmi kami di{' '}
                    <a
                      href="https://wa.me/6281765382412"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-sky-600 hover:text-blue-700 hover:underline transition-colors"
                    >
                      0817-6538-2412
                    </a>
                    .
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
};
