import React from 'react';
import { ShieldCheck, MessageCircle, Clock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin?: () => void;
  isDark?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
    <footer className="mt-12 border-t border-sky-100 bg-white pt-10 pb-28 sm:pb-12 text-xs text-slate-600 relative z-10">
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm shadow-sky-500/25 border border-sky-200/80 bg-sky-500 shrink-0">
                <img
                  src="/assets/aistudio/Logo_Top_Up_Roblox_Skyblox_Bermahkota_2237024a.png"
                  alt="Logo Skyblox"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center font-display">
                <span className="text-xl font-black text-sky-600">Sky</span>
                <span className="text-xl font-black text-slate-900">blox</span>
              </div>
            </div>
            <p className="leading-relaxed max-w-sm text-xs text-slate-500">
              Skyblox adalah platform top up Roblox terpercaya di Indonesia. Kami menyediakan layanan top up Robux via Username dan Roblox Gift Card US termurah, tercepat, dan bergaransi legal 100%.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold pt-1 text-slate-700">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Bergaransi Resmi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-600" />
                <span>CS Aktif 24 Jam</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
              Layanan Roblox
            </h4>
            <ul className="space-y-1.5 text-slate-500 font-medium">
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Robux Roblox (Via Username)
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Roblox Gift Card US
                </a>
              </li>
              {onOpenAdmin && (
                <>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="text-sky-600 hover:text-blue-700 font-bold transition-colors cursor-pointer flex items-center gap-1 pt-1"
                    >
                      <span>🛡️ Data Pembeli (Admin)</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      aria-label="Akses Panel Admin"
                      className="text-[11px] font-semibold text-slate-300 hover:text-sky-600 transition-colors cursor-pointer leading-none pt-0.5 select-none"
                    >
                      A
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* CS & Hubungi */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
              Bantuan &amp; Customer Service
            </h4>
            <p className="text-xs text-slate-500">
              Punya kendala transaksi atau pertanyaan? Hubungi Customer Service 24 jam Skyblox:
            </p>
            <a
              href="https://wa.me/6281765382412?text=Halo%20Admin%20Customer%20Service%20Skyblox,%20saya%20butuh%20bantuan%20seputar%20top%20up%20Robux"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-extrabold text-xs transition-all shadow-md shadow-sky-500/20 hover:-translate-y-0.5 active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp CS: 0817-6538-2412</span>
            </a>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-6 border-t border-sky-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Skyblox. Seluruh hak cipta dilindungi.</p>
          <p className="text-center sm:text-right max-w-md">
            Roblox dan karakter Roblox adalah merek dagang terdaftar milik Roblox Corporation. Skyblox bertindak sebagai distributor independen terpercaya.
          </p>
        </div>
      </div>
    </footer>
  );
};
