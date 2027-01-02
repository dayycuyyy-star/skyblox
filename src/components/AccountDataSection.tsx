import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  AtSign,
  Check,
  CheckCircle2,
  ExternalLink,
  Gift,
  Loader2,
  Play,
  Search,
  ShieldCheck,
  UserX,
  X,
} from 'lucide-react';
import {
  AgeGroup,
  ProductCategory,
  ProductItem,
  RobloxLookupStatus,
  RobloxProfileInfo,
} from '../types/store';

interface AccountDataSectionProps {
  selectedProduct: ProductItem | null;
  username: string;
  onChangeUsername: (value: string) => void;
  category: ProductCategory;
  twoFactorConfirmed: boolean;
  onChangeTwoFactorConfirmed: (value: boolean) => void;
  ageGroup: AgeGroup;
  onChangeAgeGroup: (value: AgeGroup) => void;
  adminNote: string;
  onChangeAdminNote: (value: string) => void;
  onRobloxProfileChange?: (profile: RobloxProfileInfo | null, status: RobloxLookupStatus) => void;
}

export const AccountDataSection: React.FC<AccountDataSectionProps> = ({
  selectedProduct,
  username,
  onChangeUsername,
  category,
  twoFactorConfirmed,
  onChangeTwoFactorConfirmed,
  ageGroup,
  onChangeAgeGroup,
  adminNote,
  onChangeAdminNote,
  onRobloxProfileChange,
}) => {
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<RobloxLookupStatus>('idle');
  const [robloxProfile, setRobloxProfile] = useState<RobloxProfileInfo | null>(null);
  const [lookupMessage, setLookupMessage] = useState<string>('');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [manualTrigger, setManualTrigger] = useState(0);

  const isViaUsername = category === 'via_username';
  const trimmedUsername = username.trim();
  const isTooShort = isViaUsername && trimmedUsername.length < 3;
  const isValidSyntax = /^[a-zA-Z0-9_]{3,20}$/.test(trimmedUsername);

  const updateStatus = useCallback(
    (profile: RobloxProfileInfo | null, status: RobloxLookupStatus, message = '') => {
      setRobloxProfile(profile);
      setLookupStatus(status);
      setLookupMessage(message);
      setAvatarFailed(false);
      onRobloxProfileChange?.(profile, status);
    },
    [onRobloxProfileChange]
  );

  useEffect(() => {
    if (!trimmedUsername || trimmedUsername.length < 3) {
      updateStatus(null, 'idle');
      return;
    }

    if (!isValidSyntax) {
      updateStatus(
        null,
        'invalid',
        'Username Roblox hanya boleh huruf, angka, dan underscore (3–20 karakter).'
      );
      return;
    }

    const controller = new AbortController();
    updateStatus(null, 'loading');

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/roblox/avatar?username=${encodeURIComponent(trimmedUsername)}`,
          { signal: controller.signal }
        );
        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');
        const data = isJson
          ? ((await res.json()) as {
              found?: boolean;
              userId?: number;
              username?: string;
              displayName?: string;
              avatarUrl?: string | null;
              message?: string;
            })
          : null;

        if (controller.signal.aborted) return;

        if (!isJson) {
          updateStatus(
            null,
            'error',
            res.status === 404
              ? 'Endpoint /api/roblox/avatar belum aktif di server (HTTP 404). Pastikan deploy Vercel sudah terbaru.'
              : `Server mengembalikan respons tidak valid (HTTP ${res.status}). Silakan coba lagi.`
          );
          return;
        }

        if (res.status === 404 || !data || data.found === false) {
          if (res.status === 400) {
            updateStatus(null, 'invalid', data?.message || 'Format username tidak valid.');
          } else if (res.status >= 500) {
            updateStatus(
              null,
              'error',
              data?.message || 'Gagal menghubungi server Roblox. Silakan coba lagi.'
            );
          } else {
            updateStatus(null, 'not_found', 'not found');
          }
          return;
        }

        if (data.found && typeof data.userId === 'number' && data.username) {
          updateStatus(
            {
              userId: data.userId,
              username: data.username,
              displayName: data.displayName || data.username,
              avatarUrl: data.avatarUrl || null,
            },
            'found'
          );
          return;
        }

        updateStatus(null, 'not_found', 'not found');
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        updateStatus(null, 'error', 'Gagal menghubungi server Roblox. Silakan coba lagi.');
      }
    }, manualTrigger > 0 ? 0 : 450);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedUsername, isValidSyntax, manualTrigger, updateStatus]);

  const handleCheckNow = () => {
    setManualTrigger((n) => n + 1);
  };

  const renderLookupCard = () => {
    if (!trimmedUsername) return null;

    if (trimmedUsername.length < 3) {
      return isViaUsername ? (
        <p className="text-xs font-semibold text-rose-600 pt-0.5">
          Username Roblox minimal 3 karakter.
        </p>
      ) : null;
    }

    if (lookupStatus === 'loading') {
      return (
        <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200/70 flex items-center justify-center shrink-0">
            <Loader2 className="w-4 h-4 text-slate-500 animate-spin" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-bold text-slate-700">Mencari profil Roblox...</p>
            <p className="text-[11px] text-slate-500">Memeriksa @{trimmedUsername}</p>
          </div>
        </div>
      );
    }

    if (lookupStatus === 'found' && robloxProfile) {
      const hasImage = Boolean(robloxProfile.avatarUrl) && !avatarFailed;
      return (
        <div className="mt-2 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-full bg-white overflow-hidden flex items-center justify-center border-2 border-emerald-300 shadow-xs shrink-0">
              {hasImage ? (
                <img
                  src={robloxProfile.avatarUrl as string}
                  alt={`Foto profil Roblox ${robloxProfile.username}`}
                  className="w-full h-full object-cover"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span className="text-xs font-black text-emerald-700">
                  {robloxProfile.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="leading-tight min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                  {robloxProfile.displayName}
                </span>
                <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">
                  Ditemukan
                </span>
              </div>
              <p className="text-[11px] text-emerald-800 font-semibold truncate">
                @{robloxProfile.username}
              </p>
            </div>
          </div>
          <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Siap Kirim</span>
          </span>
        </div>
      );
    }

    if (lookupStatus === 'not_found') {
      return (
        <div
          role="alert"
          className="mt-2 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
              <UserX className="w-5 h-5" />
            </div>
            <div className="leading-tight min-w-0">
              <p className="text-xs sm:text-sm font-black text-rose-700">not found</p>
              <p className="text-[11px] text-rose-600 truncate">
                Akun @{trimmedUsername} tidak ditemukan di Roblox.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (lookupStatus === 'invalid' || lookupStatus === 'error') {
      return (
        <div
          role="alert"
          className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <p className="text-xs font-semibold text-amber-800">{lookupMessage}</p>
          </div>
          {lookupStatus === 'error' && (
            <button
              type="button"
              onClick={handleCheckNow}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
            >
              Coba Lagi
            </button>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 border border-sky-100 shadow-[0_10px_30px_-14px_rgba(2,132,199,0.16)] space-y-5 text-slate-900">
      {/* Step Header Badge */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
            Langkah 2
          </div>
          <h2 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
            {isViaUsername ? 'Masukkan Username Roblox' : 'Data Akun Penerima'}
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 font-semibold hidden sm:inline">
          {isViaUsername ? 'Via Username (Legal 100%)' : 'Voucher Digital US'}
        </span>
      </div>

      {!selectedProduct ? (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-xs sm:text-sm">
          <AlertCircle className="w-4 h-4 text-sky-500 shrink-0" />
          <span>Pilih nominal Roblox terlebih dahulu</span>
        </div>
      ) : !isViaUsername ? (
        /* Gift Card info & optional username */
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950 text-xs sm:text-sm flex items-start gap-3">
            <Gift className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-sky-900">
                Roblox Gift Card US Account Only
              </p>
              <p className="text-xs text-sky-800 leading-relaxed">
                Kode voucher digital akan dikirimkan langsung ke nomor WhatsApp kamu setelah pembayaran terverifikasi. Tidak memerlukan password akun Roblox.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="roblox-username"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600"
            >
              USERNAME ROBLOX (OPSIONAL)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <AtSign className="w-4 h-4" />
              </div>
              <input
                id="roblox-username"
                type="text"
                value={username}
                onChange={(e) => {
                  setManualTrigger(0);
                  onChangeUsername(e.target.value.replace(/\s+/g, ''));
                }}
                placeholder="contoh: ecayeo4"
                className="w-full pl-10 pr-20 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition-all bg-white"
              />
              {trimmedUsername.length >= 3 && isValidSyntax && (
                <button
                  type="button"
                  onClick={handleCheckNow}
                  className="absolute inset-y-1.5 right-1.5 px-3 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Cek</span>
                </button>
              )}
            </div>
            {renderLookupCard()}
          </div>

          {/* Catatan Tambahan */}
          <div className="space-y-1.5">
            <label
              htmlFor="admin-note"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600"
            >
              CATATAN TAMBAHAN (OPSIONAL)
            </label>
            <input
              id="admin-note"
              type="text"
              value={adminNote}
              onChange={(e) => onChangeAdminNote(e.target.value)}
              placeholder="Catatan khusus untuk admin..."
              className="w-full px-4 py-3 rounded-full border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all bg-white"
            />
          </div>
        </div>
      ) : (
        /* Via Username flow matching screenshot */
        <div className="space-y-4">
          {/* 1. USERNAME ROBLOX Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="roblox-username"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600"
            >
              USERNAME ROBLOX
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <AtSign className="w-4 h-4" />
              </div>
              <input
                id="roblox-username"
                type="text"
                value={username}
                onChange={(e) => {
                  setManualTrigger(0);
                  onChangeUsername(e.target.value.replace(/\s+/g, ''));
                }}
                placeholder="contoh: ecayeo4"
                className={`w-full pl-10 pr-20 py-3 rounded-xl border text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none transition-all bg-white ${
                  isTooShort || lookupStatus === 'not_found' || lookupStatus === 'invalid'
                    ? 'border-rose-500 ring-2 ring-rose-500/15 focus:border-rose-600'
                    : lookupStatus === 'found'
                      ? 'border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                      : 'border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20'
                }`}
              />
              <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1.5">
                {lookupStatus === 'loading' ? (
                  <Loader2 className="w-4 h-4 text-slate-400 animate-spin mr-1.5" />
                ) : lookupStatus === 'found' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-1.5" />
                ) : trimmedUsername.length >= 3 && isValidSyntax ? (
                  <button
                    type="button"
                    onClick={handleCheckNow}
                    className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Search className="w-3 h-3" />
                    <span>Cek</span>
                  </button>
                ) : null}
              </div>
            </div>

            {renderLookupCard()}
          </div>

          {/* 2. 2-Step Verification Warning Box */}
          <div className="rounded-2xl bg-amber-50/90 border border-amber-300/90 p-4 space-y-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                    Akun Roblox Penerima Wajib Menyalakan 2-Step Verification
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                    WAJIB
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-700 leading-relaxed">
                  Tanpa Verifikasi 2 Langkah, sistem Roblox hanya mengizinkan 500 Robux masuk per hari dan 1.000 per bulan. Dengan 2SV aktif (Email Secure), limit akun kamu melonjak jadi 5.000 Robux per hari dan 10.000 per 30 hari (per bulan) sehingga Robux dapat langsung terkirim tanpa tertahan.
                </p>

                {/* Two action buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => setShowVideoModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-[11px] sm:text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Tonton Video: Cara Menyalakan Verifikasi 2 Langkah</span>
                  </button>

                  <a
                    href="https://www.roblox.com/my/account#!/security"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-amber-100/70 text-amber-800 border border-amber-400 text-[11px] sm:text-xs font-bold transition-colors"
                  >
                    <span>Buka Pengaturan Keamanan Roblox</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Required Confirmation Checkbox */}
            <label
              htmlFor="confirm-2sv"
              className="flex items-start gap-2.5 pt-2 border-t border-amber-200/80 cursor-pointer select-none"
            >
              <input
                id="confirm-2sv"
                type="checkbox"
                checked={twoFactorConfirmed}
                onChange={(e) => onChangeTwoFactorConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-400 text-sky-600 focus:ring-sky-500 cursor-pointer shrink-0 accent-sky-600"
              />
              <span className="text-xs font-bold text-slate-800 leading-snug">
                Saya telah memastikan fitur 2-Step Verification: Email (Secure) telah aktif pada akun penerima ini.
              </span>
            </label>
          </div>

          {/* 3. Klasifikasi Usia Akun Roblox Penerima */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                  Klasifikasi Usia Akun Roblox Penerima
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold">
                  Aturan Privasi Roblox
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Roblox memberlakukan protokol proteksi di mana pengiriman Robux (Send Robux) untuk akun di bawah usia 18 tahun akan ditahan sementara sampai orang tua menyetujui via email konfirmasi. Mohon pilih kategori usia akun yang sesuai demi kelancaran pengiriman Robux kamu.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* 18+ Option */}
              <button
                type="button"
                onClick={() => onChangeAgeGroup('18_plus')}
                className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer space-y-1 ${
                  ageGroup === '18_plus'
                    ? 'border-emerald-500 bg-emerald-50/40 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                    18 Tahun ke Atas
                  </span>
                  {ageGroup === '18_plus' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Dipilih</span>
                    </span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-bold text-emerald-700">
                  Robux Langsung Masuk (Instan)
                </p>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Robux langsung terkirim tanpa perlu persetujuan email orang tua
                </p>
              </button>

              {/* Under 18 Option */}
              <button
                type="button"
                onClick={() => onChangeAgeGroup('under_18')}
                className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer space-y-1 ${
                  ageGroup === 'under_18'
                    ? 'border-amber-500 bg-amber-50/40 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                    Di Bawah 18 Tahun
                  </span>
                  {ageGroup === 'under_18' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                      <span>Dipilih</span>
                    </span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-bold text-amber-700">
                  Robux Ditahan Persetujuan Ortu
                </p>
                <p className="text-[11px] text-slate-500 leading-snug">
                  Roblox mengirim email konfirmasi ke orang tua sebelum Robux masuk
                </p>
              </button>
            </div>
          </div>

          {/* 4. Catatan Tambahan (Opsional) */}
          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="admin-note"
              className="block text-[11px] font-black uppercase tracking-wider text-slate-600"
            >
              CATATAN TAMBAHAN (OPSIONAL)
            </label>
            <input
              id="admin-note"
              type="text"
              value={adminNote}
              onChange={(e) => onChangeAdminNote(e.target.value)}
              placeholder="Catatan khusus untuk admin..."
              className="w-full px-4 py-3 rounded-full border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all bg-white"
            />
          </div>
        </div>
      )}

      {/* Inline Guide Modal for 2-Step Verification */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200 text-slate-900">
            <div className="bg-gradient-to-r from-sky-600 to-blue-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="font-bold text-sm sm:text-base">
                  Cara Menyalakan Verifikasi 2 Langkah
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                aria-label="Tutup panduan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <p className="text-slate-600 leading-relaxed">
                Ikuti langkah singkat berikut untuk mengaktifkan <strong>2-Step Verification (Email Secure)</strong> di akun Roblox kamu:
              </p>

              <ol className="space-y-2.5 text-slate-700">
                <li className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Login ke aplikasi atau website Roblox, lalu buka menu <strong>Settings (Pengaturan)</strong>.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Pastikan email kamu sudah terverifikasi di tab <strong>Account Info</strong>.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Buka tab <strong>Security</strong> lalu aktifkan toggle <strong>Email (Secure)</strong> pada bagian <strong>2-Step Verification</strong>.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    4
                  </span>
                  <span>Kembali ke halaman ini, centang kotak konfirmasi 2SV, lalu lanjutkan pembayaran.</span>
                </li>
              </ol>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <a
                  href="https://www.roblox.com/my/account#!/security"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <span>Buka Security Roblox</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
