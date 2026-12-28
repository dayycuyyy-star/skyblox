import React from 'react';
import { ChevronRight, ShieldCheck, Zap, Clock, Snowflake } from 'lucide-react';
import { ActiveGame, ProductCategory } from '../types/store';
import { GAME_IMAGES } from '../assets/gameImages';

interface RobloxHeaderProps {
  activeGame?: ActiveGame;
  onSelectGame?: (game: ActiveGame) => void;
  category: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
  onGoHome?: () => void;
}

export const RobloxHeader: React.FC<RobloxHeaderProps> = ({
  category,
  onSelectCategory,
  onGoHome,
}) => {
  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium py-1 flex-wrap">
        <button
          type="button"
          onClick={onGoHome}
          className="hover:text-red-600 transition-colors cursor-pointer font-bold flex items-center gap-1 text-slate-700"
        >
          <span>← Beranda</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-500">Top Up</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-red-600 font-bold">Roblox</span>
      </nav>

      {/* Roblox Skyblox Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-sky-600 text-white shadow-[0_14px_32px_-12px_rgba(2,132,199,0.45)] border-2 border-sky-200/90">
        <img
          src="/assets/aistudio/Langit_Fantasi_dengan_Koin_Robux_c08be655.png"
          alt="Banner Skyblox Top Up Robux"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/55 to-sky-900/15 pointer-events-none" />
        <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white p-0.5 shrink-0 shadow-lg bg-white">
              <img
                src={GAME_IMAGES.robloxIcon}
                alt="Roblox Official Logo"
                className="w-full h-full object-cover rounded-[12px]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight font-display text-white">
                  Roblox Top Up
                </h1>
                <span className="px-2.5 py-0.5 bg-white text-red-600 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs">
                  Official
                </span>
              </div>
              <p className="text-xs sm:text-sm text-red-50 max-w-md font-medium">
                Beli Robux instan &amp; murah legal 100%. Layanan terpercaya Skyblox untuk gamer Indonesia.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-white/95 font-semibold">
                <div className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                  <span>Proses 1-10 Menit</span>
                </div>
                <span className="text-white/50">·</span>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  <span>Garansi Legal 100%</span>
                </div>
                <span className="text-white/50">·</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-red-100" />
                  <span>Buka 24 Jam Nonstop</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Type Tabs (Roblox Only) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => onSelectCategory('via_username')}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 border-2 cursor-pointer ${
            category === 'via_username'
              ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-500/25'
              : 'bg-white text-slate-700 border-red-100 hover:border-red-300 hover:text-red-600'
          }`}
        >
          Roblox (Via Username)
        </button>
        <button
          type="button"
          onClick={() => onSelectCategory('gift_card')}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 border-2 cursor-pointer ${
            category === 'gift_card'
              ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-500/25'
              : 'bg-white text-slate-700 border-red-100 hover:border-red-300 hover:text-red-600'
          }`}
        >
          Roblox Gift Card US Account Only
        </button>
      </div>
    </div>
  );
};
