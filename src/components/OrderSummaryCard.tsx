import React, { useEffect, useState } from 'react';
import { Check, ShoppingBag, Tag, UserX } from 'lucide-react';
import {
  AgeGroup,
  PaymentMethod,
  ProductCategory,
  ProductItem,
  RobloxLookupStatus,
  RobloxProfileInfo,
} from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface OrderSummaryCardProps {
  username: string;
  category: ProductCategory;
  selectedProduct: ProductItem | null;
  selectedPayment: PaymentMethod | null;
  ageGroup: AgeGroup;
  totalPrice: number;
  fee: number;
  onPayNow: () => void;
  canCheckout: boolean;
  robloxProfile?: RobloxProfileInfo | null;
  robloxLookupStatus?: RobloxLookupStatus;
}

export const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({
  username,
  category,
  selectedProduct,
  selectedPayment,
  ageGroup,
  totalPrice,
  fee,
  onPayNow,
  canCheckout,
  robloxProfile,
  robloxLookupStatus,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [robloxProfile?.avatarUrl]);
  const [promoCode, setPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  const isViaUsername = category === 'via_username';
  const trimmedUsername = username.trim();

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setPromoMessage({ type: 'error', text: 'Masukkan kode promo terlebih dahulu.' });
      return;
    }
    setPromoMessage({ type: 'info', text: `Kode "${code}" tidak aktif saat ini.` });
  };

  return (
    <aside className="bg-white rounded-3xl p-5 border border-sky-100 shadow-[0_14px_34px_-16px_rgba(2,132,199,0.22)] text-slate-900 space-y-4 lg:sticky lg:top-24">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          Ringkasan
        </span>
        <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
          Detail Pesanan
        </h3>
      </div>

      {/* Username Box */}
      <div
        className={`rounded-2xl border p-3 flex items-center gap-3 ${
          robloxLookupStatus === 'not_found'
            ? 'bg-rose-50/70 border-rose-200'
            : robloxLookupStatus === 'found'
              ? 'bg-emerald-50/50 border-emerald-200'
              : 'bg-slate-50 border-slate-200/80'
        }`}
      >
        {robloxLookupStatus === 'found' && robloxProfile?.avatarUrl && !avatarFailed ? (
          <img
            src={robloxProfile.avatarUrl}
            alt={`Avatar Roblox ${robloxProfile.username}`}
            className="w-10 h-10 rounded-full object-cover border border-emerald-300 bg-white shrink-0"
            onError={() => setAvatarFailed(true)}
          />
        ) : robloxLookupStatus === 'not_found' ? (
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <UserX className="w-5 h-5" />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 font-black text-xs flex items-center justify-center shrink-0">
            RBX
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-slate-900 truncate">
            {robloxLookupStatus === 'found' && robloxProfile
              ? robloxProfile.displayName
              : 'Username Roblox'}
          </p>
          <p
            className={`text-[11px] truncate ${
              robloxLookupStatus === 'not_found'
                ? 'text-rose-600 font-bold'
                : robloxLookupStatus === 'found'
                  ? 'text-emerald-700 font-bold'
                  : trimmedUsername.length >= 3
                    ? 'text-slate-700 font-semibold'
                    : 'text-slate-400'
            }`}
          >
            {robloxLookupStatus === 'not_found'
              ? 'not found'
              : robloxLookupStatus === 'found' && robloxProfile
                ? `@${robloxProfile.username}`
                : trimmedUsername.length >= 3
                  ? `@${trimmedUsername}`
                  : 'Belum diisi'}
          </p>
        </div>
      </div>

      {/* Detail Rows */}
      <div className="space-y-2.5 text-xs pt-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Layanan:</span>
          <span className="font-bold text-slate-900 text-right">
            {isViaUsername ? 'Robux via Username' : 'Roblox Gift Card US'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Proses Masuk:</span>
          {isViaUsername ? (
            ageGroup === '18_plus' ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[10px]">
                Langsung Masuk (Tanpa Pending)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-bold text-[10px]">
                Ditahan Persetujuan Ortu
              </span>
            )
          ) : (
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 font-bold text-[10px]">
              Kode Digital via WhatsApp
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">
            {isViaUsername ? 'Jumlah Robux:' : 'Produk:'}
          </span>
          <span className="font-extrabold text-slate-900 tabular-nums">
            {selectedProduct
              ? isViaUsername
                ? selectedProduct.amount.toLocaleString('id-ID')
                : selectedProduct.name
              : '-'}
          </span>
        </div>

        {isViaUsername && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Kategori Usia:</span>
            <span
              className={`font-bold ${
                ageGroup === '18_plus' ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {ageGroup === '18_plus' ? '18+ Tahun' : 'Di Bawah 18 Tahun'}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Metode Bayar:</span>
          <span className="font-bold text-slate-900">
            {selectedPayment ? selectedPayment.name : '-'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Biaya Admin:</span>
          <span className="font-bold text-slate-900 tabular-nums">
            {fee > 0 ? `+${formatRupiah(fee)}` : 'Gratis'}
          </span>
        </div>
      </div>

      {/* Total Pembayaran Box */}
      <div className="rounded-2xl bg-sky-50/90 border border-sky-100 px-4 py-3.5 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-600">
            Total Pembayaran
          </p>
          <p className="text-[10px] text-slate-500">
            {fee > 0 ? 'Termasuk biaya admin gateway' : 'Bebas biaya admin'}
          </p>
        </div>
        <span className="text-lg sm:text-xl font-black text-sky-600 tabular-nums tracking-tight">
          {formatRupiah(totalPrice)}
        </span>
      </div>

      {/* Promo Code Input */}
      <div className="space-y-1.5 pt-1">
        <label
          htmlFor="promo-code"
          className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1"
        >
          <Tag className="w-3 h-3" />
          <span>PUNYA KODE PROMO / VOUCHER</span>
        </label>
        <div className="flex items-center gap-2">
          <input
            id="promo-code"
            type="text"
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value.toUpperCase());
              if (promoMessage) setPromoMessage(null);
            }}
            placeholder="KODE PROMO"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-full border border-slate-200 focus:border-sky-400 text-xs font-bold uppercase text-slate-800 placeholder:text-slate-400 outline-none bg-slate-50/50 transition-colors"
          />
          <button
            type="button"
            onClick={handleApplyPromo}
            className="px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-colors shrink-0 cursor-pointer active:scale-95"
          >
            Pakai
          </button>
        </div>
        {promoMessage && (
          <p
            className={`text-[11px] font-medium px-1 ${
              promoMessage.type === 'error' ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            {promoMessage.text}
          </p>
        )}
      </div>

      {/* Primary Action Button */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onPayNow}
          disabled={!selectedProduct}
          className={`flex-1 py-3.5 px-4 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer shadow-md active:scale-[0.98] ${
            canCheckout
              ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-sky-500/30'
              : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-500/20'
          } disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:shadow-none`}
        >
          {canCheckout ? <Check className="w-4 h-4 stroke-[3]" /> : null}
          <span>Bayar Sekarang</span>
        </button>
        <div
          className="w-11 h-11 rounded-full border border-sky-200 bg-sky-50 text-sky-600 flex items-center justify-center shrink-0"
          title="Keranjang Pesanan"
        >
          <ShoppingBag className="w-4 h-4" />
        </div>
      </div>
    </aside>
  );
};
