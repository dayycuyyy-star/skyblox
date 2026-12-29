import React from 'react';
import { Headphones } from 'lucide-react';

export const FloatingCustomerService: React.FC = () => {
  return (
    <aside
      aria-label="Customer Service Floating"
      className="fixed bottom-24 lg:bottom-6 right-4 z-40 flex items-center gap-2 group"
    >
      <a
        href="https://wa.me/6281765382412?text=Halo%20Admin%20Customer%20Service%20Skyblox,%20saya%20butuh%20bantuan%20seputar%20top%20up%20Robux"
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white hover:bg-sky-50 border-2 border-sky-500 text-slate-900 shadow-[0_12px_28px_-8px_rgba(2,132,199,0.38)] transform hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-200 cursor-pointer"
        title="Hubungi Customer Service Skyblox (081765382412)"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shrink-0 shadow-sm">
          <Headphones className="w-4 h-4 text-white" />
        </div>

        <div className="leading-tight text-left">
          <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 block">
            CS 24 Jam
          </span>
          <span className="text-xs font-black text-slate-900 font-display tabular-nums">
            0817-6538-2412
          </span>
        </div>
      </a>
    </aside>
  );
};
