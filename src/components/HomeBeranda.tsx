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
import { GAME_IMAGES } from '../assets/gameImages';
import { ProductCatalog } from '../data/productCatalog';
import { formatRupiah } from '../data/robuxData';
import { SkybloxEventCard } from './SkybloxEventCard';
import { IceFishingAnimation } from './IceFishingAnimation';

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
      badge: 'TERPOPULER',
      badgeClass: 'bg-red-600 text-white',
      borderClass: 'border-red-200 hover:border-red-400',
      tintClass: 'from-red-50 to-white',
      iconBg: 'bg-red-100 text-red-600',
      icon: UserCheck,
      title: 'ROBUX VIA USERNAME',
      subtitle: 'Instan & 100% Legal',
      price: robux100 ? `Mulai ${formatRupiah(robux100.basePrice)}` : 'Mulai Rp 11.213',
      action: () => handleOpen('via_username'),
    },
    {
      id: 'gift-card',
      badge: 'VOUCHER US',
      badgeClass: 'bg-rose-600 text-white',
      borderClass: 'border-rose-200 hover:border-rose-400',
      tintClass: 'from-rose-50 to-white',
      iconBg: 'bg-rose-100 text-rose-600',
      icon: Gift,
      title: 'GIFT CARD US',
      subtitle: 'Kode Digital Resmi',
      price: giftCardFirst ? `Mulai ${formatRupiah(giftCardFirst.basePrice)}` : 'Cek Harga',
      action: () => handleOpen('gift_card'),
    },
    {
      id: 'paket-300',
      badge: 'HEMAT',
      badgeClass: 'bg-red-500 text-white',
      borderClass: 'border-red-200 hover:border-red-400',
      tintClass: 'from-red-50/70 to-white',
      iconBg: 'bg-red-600 text-white',
      icon: Sparkles,
      title: '300 ROBUX',
      subtitle: 'Favorit Pemula',
      price: robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000',
      action: () => handleOpen('via_username', 'rbx-300'),
    },
    {
      id: 'paket-1000',
      badge: 'BEST SELLER',
      badgeClass: 'bg-red-800 text-white',
      borderClass: 'border-red-300 hover:border-red-500',
      tintClass: 'from-red-100/70 to-white',
      iconBg: 'bg-gradient-to-br from-red-600 to-rose-700 text-white',
      icon: Zap,
      title: '1.000 ROBUX',
      subtitle: 'Paling Laris 24 Jam',
      price: robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000',
      action: () => handleOpen('via_username', 'rbx-1000'),
    },
  ];

  return (
    <div className="relative pb-12">
      {/* Subtle Festive Merah Putih Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(239,68,68,0.14),transparent_60%)] pointer-events-none" />
      <div className="absolute top-24 left-6 text-red-200/70 pointer-events-none hidden sm:block animate-floatSlow">
        <Snowflake className="w-10 h-10" />
      </div>
      <div
        className="absolute top-40 right-10 text-red-200/60 pointer-events-none hidden sm:block animate-floatSlow"
        style={{ animationDelay: '1.2s' }}
      >
        <Snowflake className="w-8 h-8" />
      </div>

      {/* Top Running Ticker (Merah Putih) */}
      <div className="bg-red-600 text-white overflow-hidden py-1.5 px-4 shadow-sm">
        <div className="flex items-center gap-4 animate-marquee whitespace-nowrap text-xs font-bold">
          <span className="flex items-center gap-1.5">
            <Snowflake className="w-3.5 h-3.5" />
            <span>PROMO SKYBLOX:</span>
          </span>
          <span>100 Robux hanya {robux100 ? formatRupiah(robux100.basePrice) : 'Rp 11.213'}</span>
          <span className="text-red-200">•</span>
          <span>300 Robux hanya {robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000'}</span>
          <span className="text-red-200">•</span>
          <span>1.000 Robux hanya {robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000'}</span>
          <span className="text-red-200">•</span>
          <span>Event Skyblox: Total Hadiah 50.000 Robux!</span>
          <span className="text-red-200">•</span>
          <span>Bayar Mudah: QRIS &amp; GoPay (083895676558)</span>
          <span className="text-red-200">•</span>
          <span>CS Aktif 24 Jam: 0817-6538-2412</span>
          <span className="text-red-200">•</span>
          <span>Proses Cepat, Aman &amp; 100% Legal Tanpa Password</span>
          <span className="text-red-200">•</span>
          <span>100 Robux hanya {robux100 ? formatRupiah(robux100.basePrice) : 'Rp 11.213'}</span>
          <span className="text-red-200">•</span>
          <span>300 Robux hanya {robux300 ? formatRupiah(robux300.basePrice) : 'Rp 35.000'}</span>
          <span className="text-red-200">•</span>
          <span>1.000 Robux hanya {robux1000 ? formatRupiah(robux1000.basePrice) : 'Rp 110.000'}</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-6 sm:pt-8 space-y-8 relative z-10">
        {/* ===================================================== */}
        {/* HERO BANNER - Sky Fantasy Banner + Clean CTA Strip    */}
        {/* ===================================================== */}
        <section className="relative overflow-hidden rounded-[2rem] bg-white border-2 border-red-100 shadow-[0_20px_50px_-20px_rgba(220,38,38,0.22)]">
          {/* Full-width unobstructed banner artwork */}
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] max-h-[420px] overflow-hidden bg-sky-500">
            <img
              src="/assets/aistudio/Langit_Fantasi_dengan_Koin_Robux_c08be655.png"
              alt="Banner Skyblox Top Up Robux"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Clean bottom action bar (keeps artwork 100% clear) */}
          <div className="relative z-10 p-5 sm:p-7 flex flex-col lg:flex-row items-center justify-between gap-5 bg-gradient-to-r from-white via-red-50/40 to-white border-t border-red-100">
            <div className="space-y-1.5 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-[11px] font-extrabold uppercase tracking-wider">
                <Snowflake className="w-3.5 h-3.5" />
                <span>Toko Robux Terpercaya • 100% Legal</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-slate-900 leading-tight">
                Top Up Robux <span className="text-red-600">Termurah</span> &amp; Buka 24 Jam
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-red-600 fill-red-500 shrink-0" />
                  <span>Proses 1-10 Menit</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-red-600 shrink-0" />
                  <span>Tanpa Password Akun</span>
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleOpen('via_username')}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-sm shadow-lg shadow-red-500/30 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <span>Top Up Robux Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenTracker}
                className="px-5 py-3 rounded-full bg-white hover:bg-red-50 text-red-600 border-2 border-red-200 hover:border-red-300 font-bold text-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <ReceiptText className="w-4 h-4" />
                <span>Cek Pesanan</span>
              </button>
            </div>
          </div>
        </section>

        {/* Animated Frosted Ice Fishing Strip */}
        <IceFishingAnimation />

        {/* ===================================================== */}
        {/* PILIHAN LAYANAN & KATEGORI (Matching Video Card Row)  */}
        {/* ===================================================== */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-2 px-1">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight">
                <span className="text-red-600">Pilihan</span>{' '}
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
                <button
                  key={card.id}
                  type="button"
                  onClick={card.action}
                  className={`group relative rounded-3xl bg-gradient-to-b ${card.tintClass} border-2 ${card.borderClass} p-4 sm:p-5 pt-7 text-center shadow-[0_8px_24px_-12px_rgba(220,38,38,0.18)] hover:shadow-[0_14px_32px_-10px_rgba(220,38,38,0.28)] hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col items-center`}
                >
                  {/* Top Ribbon Pill */}
                  <span
                    className={`absolute -top-3 px-3 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase shadow-sm ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>

                  {/* Icon Showcase Box */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-red-100 shadow-sm flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center ${card.iconBg}`}
                    >
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                  </div>

                  <h3 className="text-xs sm:text-sm font-black text-red-700 tracking-tight leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    {card.subtitle}
                  </p>
                  <span className="mt-3 px-3 py-1 rounded-full bg-white border border-red-100 text-xs font-extrabold text-red-600 tabular-nums shadow-xs">
                    {card.price}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ===================================================== */}
        {/* EVENT SKYBLOX (Total Hadiah 50.000 Robux)             */}
        {/* ===================================================== */}
        <section id="event-skyblox" className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-black font-display tracking-tight">
              <span className="text-red-600">Event</span>{' '}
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

        {/* ===================================================== */}
        {/* KEUNGGULAN & PEMBAYARAN RESMI (Clean Red & White Bar) */}
        {/* ===================================================== */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="merah-putih-card rounded-3xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-slate-900">2 Metode Bayar Resmi</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                QRIS Standar Nasional &amp; GoPay <strong>083895676558</strong>.
              </p>
            </div>
          </div>

          <div className="merah-putih-card rounded-3xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-sm text-slate-900">Buka 24 Jam Nonstop</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pesan kapan saja. Verifikasi cepat dan status pesanan dapat dilacak langsung.
              </p>
            </div>
          </div>

          <div className="merah-putih-card rounded-3xl p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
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
                  className="font-bold text-red-600 hover:underline"
                >
                  0817-6538-2412
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
