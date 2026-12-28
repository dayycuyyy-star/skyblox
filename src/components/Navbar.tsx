import React from 'react';
import { Crown, Gift, Headphones, Home, ReceiptText, ShoppingBag, User as UserIcon, Users } from 'lucide-react';
import { UserProfile } from '../types/store';

interface NavbarProps {
  user: UserProfile;
  ordersCount: number;
  currentView?: 'home' | 'store' | 'admin';
  onGoHome: () => void;
  onOpenLogin: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
  onOpenTopUp?: () => void;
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
  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-red-100 shadow-[0_4px_20px_rgba(220,38,38,0.06)]">
      {/* Thin festive Merah Putih accent line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-red-600 via-rose-500 to-red-600" />

      <div className="max-w-7xl mx-auto px-4 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Left: Skyblox Brand Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 cursor-pointer text-left group shrink-0"
          title="Skyblox - Beranda"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shadow-md shadow-red-500/25 group-hover:scale-105 transition-transform">
            <Crown className="w-5 h-5 text-white fill-white" />
          </div>

          <div className="flex flex-col leading-none">
            <span className="text-xl sm:text-2xl font-black tracking-tight font-display text-red-600">
              Sky<span className="text-slate-900">blox</span>
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold tracking-wider text-red-500 uppercase mt-0.5">
              Top Up Robux Resmi
            </span>
          </div>
        </button>

        {/* Center: Floating White Rounded Pill Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-white/95 px-2 py-1.5 rounded-full border border-red-100 shadow-[0_4px_16px_rgba(220,38,38,0.08)]">
          <button
            type="button"
            onClick={onGoHome}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              currentView === 'home'
                ? 'bg-red-50 text-red-600 shadow-xs'
                : 'text-slate-600 hover:text-red-600 hover:bg-red-50/50'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </button>

          <button
            type="button"
            onClick={onOpenTopUp || onGoHome}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              currentView === 'store'
                ? 'bg-red-50 text-red-600 shadow-xs'
                : 'text-slate-600 hover:text-red-600 hover:bg-red-50/50'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Top Up Robux</span>
          </button>

          <button
            type="button"
            onClick={onOpenTracker}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/50 transition-all cursor-pointer"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>Cek Pesanan</span>
          </button>

          {onOpenEvent && (
            <button
              type="button"
              onClick={onOpenEvent}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Event</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAdmin}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              currentView === 'admin'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-red-600 hover:bg-red-50/50'
            }`}
            title="Panel Admin"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Admin</span>
            {ordersCount > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center font-black">
                {ordersCount}
              </span>
            )}
          </button>

          <a
            href="https://wa.me/6281765382412?text=Halo%20Admin%20Customer%20Service%20Skyblox,%20saya%20mau%20tanya%20seputar%20top%20up%20Robux"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50/50 transition-all cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Kontak</span>
          </a>
        </nav>

        {/* Right: Actions & Login Pill */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenEvent && (
            <button
              type="button"
              onClick={onOpenEvent}
              className="md:hidden w-9 h-9 rounded-full bg-red-50 text-red-600 border border-red-200 flex items-center justify-center cursor-pointer"
              title="Hadiah Event Skyblox"
            >
              <Gift className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenTracker}
            className="md:hidden w-9 h-9 rounded-full bg-red-50 text-red-600 border border-red-100 flex items-center justify-center cursor-pointer"
            title="Cek Pesanan"
          >
            <ReceiptText className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenTopUp || onGoHome}
            className="hidden sm:flex w-9 h-9 rounded-full bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 border border-red-100 items-center justify-center transition-colors cursor-pointer shadow-xs"
            title="Belanja Robux"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>

          {user.isLoggedIn ? (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold bg-red-600 hover:bg-red-700 text-white rounded-full transition-all shadow-md shadow-red-500/25 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span className="max-w-[90px] truncate">{user.name}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 rounded-full transition-all shadow-md shadow-red-500/25 active:scale-95 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Masuk</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
