import React, { useEffect, useRef, useState } from 'react';
import { X, User, Phone, Sparkles, LogOut, AlertCircle, Loader2 } from 'lucide-react';
import { UserProfile } from '../types/store';
import { getSafeAvatarUrl, isTrustedOAuthOrigin } from '../lib/oauthOrigin';

interface LoginModalProps {
  user: UserProfile;
  onClose: () => void;
  onLogin: (name: string, phone: string) => void;
  onOAuthConnected: () => Promise<void>;
  onLogout: () => void;
}

type OAuthProvider = 'google' | 'discord';

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.11A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29a7.17 7.17 0 0 1 0-4.58V6.6H1.28a12 12 0 0 0 0 10.8l4-3.11z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.11c.95-2.84 3.6-4.95 6.72-4.95z"
    />
  </svg>
);

const DiscordIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 fill-current" aria-hidden="true">
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

export const LoginModal: React.FC<LoginModalProps> = ({
  user,
  onClose,
  onLogin,
  onOAuthConnected,
  onLogout,
}) => {
  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [connectingProvider, setConnectingProvider] = useState<OAuthProvider | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        setAuthError(null);
        await onOAuthConnected();
        onClose();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        setAuthError(
          typeof event.data.error === 'string'
            ? event.data.error
            : 'Gagal masuk dengan akun eksternal.'
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [onClose, onOAuthConnected]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onLogin(name.trim(), phone.trim());
    onClose();
  };

  const handleOAuthLogin = async (provider: OAuthProvider) => {
    setAuthError(null);
    setConnectingProvider(provider);

    try {
      const response = await fetch(`/api/auth/url?provider=${encodeURIComponent(provider)}`, {
        credentials: 'include',
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error || `Gagal memulai login ${provider === 'google' ? 'Google' : 'Discord'}.`);
      }

      // Open the OAuth provider authorization URL directly (never a container route)
      const popup = window.open(data.url, 'oauth_popup', 'width=560,height=680');
      if (!popup) {
        setConnectingProvider(null);
        setAuthError('Popup diblokir browser. Izinkan popup untuk situs ini agar bisa login.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setConnectingProvider(null);
        try {
          const statusRes = await fetch('/api/auth/status', { credentials: 'include' });
          if (statusRes.ok) {
            const statusData = (await statusRes.json()) as { connected?: boolean };
            if (statusData.connected) {
              await onOAuthConnected();
              onClose();
            }
          }
        } catch {
          // Ignore transient network errors on manual close
        }
      }, 500);
    } catch (err) {
      setConnectingProvider(null);
      setAuthError(err instanceof Error ? err.message : 'Terjadi kesalahan saat login.');
    }
  };

  const safeAvatar = getSafeAvatarUrl(user.avatar);
  const providerLabel =
    user.provider === 'google'
      ? 'Google'
      : user.provider === 'discord'
        ? 'Discord'
        : 'WhatsApp';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-sky-100 overflow-hidden my-6 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-lg">
              {user.isLoggedIn
                ? 'Akun Saya'
                : isRegisterMode
                  ? 'Daftar Skyblox'
                  : 'Masuk Skyblox'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user.isLoggedIn ? (
          /* Profile Card */
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-2xl">
              {safeAvatar ? (
                <img
                  src={safeAvatar}
                  alt={user.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-sky-200 shadow-sm shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-sky-600 text-white font-black text-lg flex items-center justify-center shadow-md shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-slate-900 text-sm truncate">{user.name}</h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      user.provider === 'discord'
                        ? 'bg-[#5865F2]/10 text-[#5865F2]'
                        : user.provider === 'google'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {providerLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {user.email || user.phone || 'Akun Skyblox aktif'}
                </p>
              </div>
            </div>

            {/* Skyblox Poin balance card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-md space-y-1">
              <div className="flex items-center justify-between text-xs text-amber-100 font-semibold">
                <span>SALDO SKYBLOX POIN</span>
                <span>Point Reward</span>
              </div>
              <p className="text-2xl font-black font-display tracking-tight">
                {user.points.toLocaleString('id-ID')} Poin
              </p>
              <p className="text-[11px] text-amber-100">
                Nilai tukar: 1 Poin = Rp 1 Potongan Langsung
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-full font-bold text-xs transition-colors cursor-pointer"
              >
                Mulai Top Up
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-slate-500" />
                <span>Keluar dari Akun</span>
              </button>
            </div>
          </div>
        ) : (
          /* Login / Register Form + Google & Discord OAuth */
          <div className="p-5 space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                {isRegisterMode
                  ? 'Daftar akun baru Skyblox untuk mengumpulkan poin reward di setiap pesanan Robux!'
                  : 'Masuk untuk mengumpulkan Skyblox Poin dan nikmati promo di setiap pesanan Robux!'}
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Panggilan / Nama Pengguna
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Ryan"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-xs font-semibold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="08xxxxxxxxxx"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-xs font-semibold outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Dapatkan bonus sambutan <strong>5.000 Poin</strong> setelah masuk!
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#009460] hover:bg-[#007c50] text-white rounded-full font-black text-xs sm:text-sm uppercase tracking-wide shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {isRegisterMode ? 'DAFTAR DENGAN WHATSAPP' : 'MASUK DENGAN WHATSAPP'}
              </button>
            </form>

            {/* Register / Login Toggle Link */}
            <p className="text-center text-xs font-bold text-slate-700">
              {isRegisterMode ? 'SUDAH PUNYA AKUN? ' : 'BARU KE SKYBLOX? '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode((prev) => !prev);
                  setAuthError(null);
                }}
                className="text-sky-600 underline underline-offset-2 hover:text-blue-700 cursor-pointer"
              >
                {isRegisterMode ? 'MASUK SEKARANG' : 'DAFTAR SEKARANG'}
              </button>
            </p>

            {/* ATAU Divider */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                ATAU
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* OAuth Error Message */}
            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-snug">{authError}</span>
              </div>
            )}

            {/* Google & Discord OAuth Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={connectingProvider !== null}
                onClick={() => handleOAuthLogin('google')}
                className="w-full py-3 px-4 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-sm shadow-xs flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {connectingProvider === 'google' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                ) : (
                  <GoogleIcon />
                )}
                <span>
                  {connectingProvider === 'google' ? 'Menghubungkan...' : 'Lanjut dengan Google'}
                </span>
              </button>

              <button
                type="button"
                disabled={connectingProvider !== null}
                onClick={() => handleOAuthLogin('discord')}
                className="w-full py-3 px-4 rounded-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-sm shadow-md shadow-[#5865F2]/25 flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {connectingProvider === 'discord' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <DiscordIcon />
                )}
                <span>
                  {connectingProvider === 'discord' ? 'Menghubungkan...' : 'Lanjut dengan Discord'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
