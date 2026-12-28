import React from 'react';
import { Check } from 'lucide-react';
import { PaymentGroup, PaymentMethod, ProductItem, UserProfile } from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface PaymentSectionProps {
  groups: PaymentGroup[];
  selectedProduct: ProductItem | null;
  selectedPayment: PaymentMethod | null;
  onSelectPayment: (method: PaymentMethod) => void;
  user: UserProfile;
  onOpenLogin: () => void;
}

export const PaymentSection: React.FC<PaymentSectionProps> = ({
  groups,
  selectedProduct,
  selectedPayment,
  onSelectPayment,
  user,
  onOpenLogin,
}) => {
  const calculateMethodPrice = (method: PaymentMethod): number => {
    if (!selectedProduct) return 0;
    const base = selectedProduct.basePrice;
    const fee = method.feeFixed + Math.round((base * method.feePercent) / 100);
    return base + fee;
  };

  const allMethods = groups.flatMap((g) => g.items);

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 border border-red-100 shadow-sm space-y-4 text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
            LANGKAH 4
          </div>
          <h2 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
            Pilih Cara Bayar
          </h2>
        </div>
        <span className="text-[10px] bg-red-50 text-red-600 border border-red-200 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          2 Metode Resmi
        </span>
      </div>

      <div className="space-y-4 pt-1">
        {/* JEY STORE Points Promotional Banner */}
        <div className="rounded-2xl overflow-hidden border border-red-100 bg-red-50/70 p-3.5">
          {!user.isLoggedIn ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-base">🪙</span>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Masuk dulu untuk menggunakan Skyblox Poin
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Dapatkan cashback poin di setiap transaksi top up Robux!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full transition-all shadow-xs shrink-0 cursor-pointer"
              >
                Masuk
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-base">🪙</span>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Skyblox Poin Kamu
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {user.points.toLocaleString('id-ID')} Poin tersedia
                  </p>
                </div>
              </div>
              <span className="text-xs font-black text-red-600 bg-white border border-red-200 px-2.5 py-1 rounded-full">
                Hemat Rp {user.points.toLocaleString('id-ID')}
              </span>
            </div>
          )}
        </div>

        {/* 2 Payment Methods */}
        <div className="grid grid-cols-1 gap-3">
          {allMethods.map((method) => {
            const isSelected = selectedPayment?.id === method.id;
            const price = calculateMethodPrice(method);

            return (
              <button
                key={method.id}
                type="button"
                onClick={() => onSelectPayment(method)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'border-red-500 bg-red-50/50 shadow-sm ring-2 ring-red-500/15'
                    : 'border-slate-200 hover:border-red-300 bg-white hover:bg-red-50/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-11 rounded-xl bg-white border border-red-200 flex items-center justify-center p-1.5 shadow-xs shrink-0">
                      {method.id === 'qris' ? (
                        <div className="text-center font-mono font-black text-xs text-red-600">
                          QRIS
                        </div>
                      ) : (
                        <div className="text-center font-black text-xs text-sky-600">
                          GoPay
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900 font-display">
                          {method.name}
                        </span>
                        {method.id === 'gopay' && (
                          <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200 font-bold px-2 py-0.5 rounded-full">
                            Transfer Manual
                          </span>
                        )}
                        {method.id === 'qris' && (
                          <span className="text-[10px] bg-red-50 text-red-600 border border-red-200 font-bold px-2 py-0.5 rounded-full">
                            Semua E-Wallet / Bank
                          </span>
                        )}
                      </div>

                      {method.id === 'gopay' ? (
                        <p className="text-xs text-slate-600 mt-1">
                          Transfer langsung ke GoPay: <strong className="text-slate-900 font-mono">083895676558</strong>
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 mt-1">
                          Scan QRIS Skystore, Sembako via GoPay, DANA, OVO, ShopeePay, BCA, BRI, Mandiri, dll.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm sm:text-base font-black text-red-600 block tabular-nums">
                      {formatRupiah(price)}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ml-auto mt-1 transition-all ${
                        isSelected
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'border-2 border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
