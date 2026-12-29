import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { ProductItem, PaymentMethod } from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface BottomBarProps {
  selectedProduct: ProductItem | null;
  selectedPayment: PaymentMethod | null;
  totalPrice: number;
  onPayNow: () => void;
  canCheckout: boolean;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  selectedProduct,
  selectedPayment,
  totalPrice,
  onPayNow,
  canCheckout,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-sky-200 backdrop-blur-xl shadow-[0_-8px_24px_rgba(2,132,199,0.14)] py-3.5 px-4 transition-all text-slate-900">
      <div className="max-w-3xl mx-auto flex flex-col gap-2">
        {!selectedProduct ? (
          <>
            <div className="flex items-center gap-1.5 text-xs text-sky-700 font-medium">
              <AlertCircle className="w-4 h-4 text-sky-500 shrink-0" />
              <span>Pilih produk terlebih dahulu untuk melihat total harga pembayaran</span>
            </div>
            <button
              disabled
              type="button"
              className="w-full py-3.5 px-4 rounded-full bg-slate-100 border border-slate-200 text-slate-400 font-black text-sm uppercase tracking-wider cursor-not-allowed"
            >
              Bayar Sekarang
            </button>
          </>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-display">
                  {selectedProduct.name}
                </span>
                {selectedPayment && (
                  <>
                    <span className="text-sky-200">|</span>
                    <span className="text-xs font-bold text-sky-600">
                      {selectedPayment.name}
                    </span>
                  </>
                )}
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-500 block leading-none font-semibold">
                  Total Pembayaran
                </span>
                <span className="text-base sm:text-lg font-black text-sky-600 tabular-nums">
                  {formatRupiah(totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onPayNow}
              className={`w-full py-3.5 px-4 rounded-full font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md ${
                canCheckout
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-sky-500/30 active:scale-[0.99]'
                  : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-500/20'
              }`}
            >
              <span>Bayar Sekarang</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
