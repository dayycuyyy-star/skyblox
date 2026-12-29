import React from 'react';
import { ChevronRight, ShieldCheck, Zap, Clock } from 'lucide-react';
import { ActiveGame, ProductCategory } from '../types/store';
import { Interactive3DPoster } from './Interactive3DPoster';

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
          className="hover:text-sky-600 transition-colors cursor-pointer font-bold flex items-center gap-1 text-slate-700"
        >
          <span>← Beranda</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-500">Top Up</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-sky-600 font-bold">Roblox</span>
      </nav>

      {/* Moving 3D Sky Poster Banner */}
      <Interactive3DPoster
        src="/assets/aistudio/Langit_Fantasi_dengan_Koin_Robux_c08be655.png"
        alt="Banner 3D Skyblox Top Up Robux"
      />

      {/* Clean Info Strip directly below poster */}
      <div className="rounded-2xl bg-white border border-sky-200/80 shadow-[0_8px_24px_-14px_rgba(2,132,199,0.2)] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-lg sm:text-xl font-black tracking-tight font-display text-slate-900">
            Roblox Top Up <span className="text-sky-600">Skyblox</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Beli Robux instan &amp; murah legal 100% tanpa password akun.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] sm:text-xs text-sky-700 font-bold">
          <span className="inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-sky-500 fill-sky-500" />
            <span>1–10 Menit</span>
          </span>
          <span className="text-sky-200">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Legal 100%</span>
          </span>
          <span className="text-sky-200">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-sky-600" />
            <span>24 Jam</span>
          </span>
        </div>
      </div>

      {/* Product Type Tabs (Roblox Only) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => onSelectCategory('via_username')}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 border-2 cursor-pointer active:scale-95 ${
            category === 'via_username'
              ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-500 shadow-md shadow-sky-500/25'
              : 'bg-white text-slate-700 border-sky-100 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50/50'
          }`}
        >
          Roblox (Via Username)
        </button>
        <button
          type="button"
          onClick={() => onSelectCategory('gift_card')}
          className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all duration-200 border-2 cursor-pointer active:scale-95 ${
            category === 'gift_card'
              ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-500 shadow-md shadow-sky-500/25'
              : 'bg-white text-slate-700 border-sky-100 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50/50'
          }`}
        >
          Roblox Gift Card US Account Only
        </button>
      </div>
    </div>
  );
};
