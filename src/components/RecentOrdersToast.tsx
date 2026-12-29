import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

const RECENT_TRANSACTIONS = [
  { user: 'Ecay***', item: '1.000 Robux Kilat', game: 'Roblox (Via Username)', time: '1 menit lalu' },
  { user: 'SkyR***', item: '500 Robux Instant', game: 'Roblox (Via Username)', time: '2 menit lalu' },
  { user: 'Budi***', item: '100 Robux Murah', game: 'Roblox (Via Username)', time: '3 menit lalu' },
  { user: 'Aldi***', item: '2.000 Robux Legal', game: 'Roblox (Via Username)', time: '5 menit lalu' },
  { user: 'Kevin***', item: 'Roblox Gift Card $10 US', game: 'Roblox Gift Card', time: '6 menit lalu' },
  { user: 'Nabi***', item: '1.500 Robux Kilat', game: 'Roblox (Via Username)', time: '8 menit lalu' },
];

export const RecentOrdersToast: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 2000);

    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIdx((prev) => (prev + 1) % RECENT_TRANSACTIONS.length);
        setVisible(true);
      }, 600);
    }, 9000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const tx = RECENT_TRANSACTIONS[currentIdx];

  if (!visible) return null;

  return (
    <aside
      aria-label="Notifikasi transaksi sukses"
      className="fixed bottom-24 lg:bottom-6 left-4 z-40 max-w-xs sm:max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-sky-200 shadow-[0_12px_30px_-10px_rgba(2,132,199,0.28)] flex items-center gap-3 animate-fadeIn"
    >
      <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
      </div>

      <div className="text-xs leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
            Pesanan Sukses
          </span>
          <span className="text-[10px] text-slate-400">· {tx.time}</span>
        </div>
        <p className="font-bold text-slate-900 mt-1">
          <span className="text-sky-600 font-mono">{tx.user}</span> membeli{' '}
          <span className="text-slate-900 font-extrabold">{tx.item}</span>
        </p>
        <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
          <img
            src="/assets/aistudio/Logo_Top_Up_Roblox_Skyblox_Bermahkota_2237024a.png"
            alt="Logo Skyblox"
            referrerPolicy="no-referrer"
            className="w-3.5 h-3.5 rounded object-cover shrink-0"
          />
          <span>Skyblox - {tx.game}</span>
        </p>
      </div>
    </aside>
  );
};
