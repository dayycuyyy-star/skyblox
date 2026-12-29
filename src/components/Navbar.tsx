import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Gift,
  Headphones,
  Home,
  ReceiptText,
  ShoppingBag,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import { UserProfile } from '../types/store';
import { MagneticButton } from './InteractiveEffects';

interface NavbarProps {
  user: UserProfile;
  ordersCount: number;
  currentView?: 'home' | 'store' | 'admin';
  onGoHome: () => void;
  onOpenLogin: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
  onOpenTopUp?: (category?: 'via_username' | 'gift_card') => void;
  onOpenEvent?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  ordersCount,
  currentView = 'home',
  onGoHome,
  onOpenLogin,
  onOpenTracker,
  onOpenAdmin,
  onOpenTopUp,
  onOpenEvent,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 border-b ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-xl border-sky-200/90 shadow-[0_10px_28px_-14px_rgba(2,132,199,0.28)]'
          : 'bg-white/85 backdrop-blur-lg border-sky-100 shadow-[0_4px_20px_rgba(2,132,199,0.08)]'
      }`}
    >
      {/* Thin Sky Blue & Royal Blue Accent Top Line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-blue-600 to-sky-400" />

      <div
        className={`max-w-7xl mx-auto px-4 flex items-center justify-between gap-3 transition-all duration-200 ${
          isScrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-[72px]'
        }`}
      >
        {/* Left: Skyblox Brand Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 cursor-pointer text-left group shrink-0 whitespace-nowrap"
          title="Skyblox - Beranda"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden shadow-md shadow-sky-500/30 border border-sky-200/80 bg-sky-500 shrink-0 group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-200">
            <img
              src="/assets/aistudio/Logo_Top_Up_Roblox_Skyblox_Bermahkota_2237024a.png"
              alt="Logo Skyblox"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col leading-none">
            <span className="text-xl sm:text-2xl font-black tracking-tight font-display text-sky-600">
              Sky<span className="text-slate-900">blox</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold tracking-wider text-blue-600 mt-0.5">
              Top Up Robux Resmi
            </span>
          </div>
        </button>

        {/* Center: Clean White Rounded Navigation with Interactive Dropdown */}
        <nav className="hidden md:flex items-center gap-1 bg-white/95 px-2 py-1.5 rounded-full border border-sky-100 shadow-[0_4px_16px_rgba(2,132,199,0.08)]">
          <button
            type="button"
            onClick={onGoHome}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              currentView === 'home'
                ? 'bg-sky-50 text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50/70'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>

          {/* Interactive Dropdown Menu: Layanan */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                currentView === 'store' || dropdownOpen
                  ? 'bg-sky-50 text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50/70'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Layanan</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180 text-sky-600' : ''
                }`}
              />
            </button>

            <div
              role="menu"
              className={`absolute left-0 top-full pt-2 w-60 z-50 transition-all duration-200 origin-top ${
                dropdownOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
              }`}
            >
              <div className="bg-white/98 backdrop-blur-xl rounded-2xl border border-sky-100 shadow-[0_18px_40px_-12px_rgba(2,132,199,0.28)] p-2 space-y-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenTopUp ? onOpenTopUp('via_username') : onGoHome();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-sky-50 transition-colors cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 group-hover:text-sky-700">
                      Robux Via Username
                    </p>
                    <p className="text-[11px] text-slate-500">Mulai Rp 11.213 · Legal</p>
                  </div>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenTopUp ? onOpenTopUp('gift_card') : onGoHome();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-sky-50 transition-colors cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Gift className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 group-hover:text-blue-700">
                      Gift Card US
                    </p>
                    <p className="text-[11px] text-slate-500">Kode Digital Resmi</p>
                  </div>
                </button>

                <div className="h-px bg-sky-100 my-1" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenTracker();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer"
                >
                  <ReceiptText className="w-3.5 h-3.5 text-sky-600" />
                  <span>Cek Status Pesanan</span>
                </button>

                {onOpenEvent && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenEvent();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5 text-blue-600" />
                    <span>Event 50.000 Robux</span>
                  </button>
                )}

                <a
                  role="menuitem"
                  href="https://wa.me/6281765382412?text=Halo%20Admin%20Customer%20Service%20Skyblox,%20saya%20mau%20tanya%20seputar%20top%20up%20Robux"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDropdownOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors"
                >
                  <Headphones className="w-3.5 h-3.5 text-sky-600" />
                  <span>Hubungi CS WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenTracker}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-sky-700 hover:bg-sky-50/70 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>Cek Pesanan</span>
          </button>

          {onOpenEvent && (
            <button
              type="button"
              onClick={onOpenEvent}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Event</span>
            </button>
          )}
        </nav>

        {/* Right: Actions & Magnetic Login Button */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenEvent && (
            <button
              type="button"
              onClick={onOpenEvent}
              className="md:hidden w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center hover:bg-sky-100 active:scale-95 transition-all cursor-pointer"
              title="Hadiah Event Skyblox"
            >
              <Gift className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTracker}
            className="md:hidden w-9 h-9 rounded-full bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center hover:bg-sky-100 active:scale-95 transition-all cursor-pointer"
            title="Cek Pesanan"
          >
            <ReceiptText className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => (onOpenTopUp ? onOpenTopUp('via_username') : onGoHome())}
            className="hidden sm:flex w-9 h-9 rounded-full bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-600 border border-sky-100 items-center justify-center transition-all duration-150 hover:-translate-y-0.5 cursor-pointer shadow-xs"
            title="Belanja Robux"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>

          {user.isLoggedIn ? (
            <MagneticButton
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white rounded-full shadow-md shadow-sky-500/25 cursor-pointer whitespace-nowrap"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span className="max-w-[90px] truncate">{user.name}</span>
            </MagneticButton>
          ) : (
            <MagneticButton
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 rounded-full shadow-md shadow-sky-500/30 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Masuk</span>
            </MagneticButton>
          )}
        </div>
      </div>

      {/* Live Scroll Progress Bar at the bottom of the sticky header */}
      <div className="h-[2px] w-full bg-sky-100/60 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-sky-400 via-blue-600 to-cyan-400 transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  );
};
