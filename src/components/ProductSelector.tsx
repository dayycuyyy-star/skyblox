import React from 'react';
import { ProductItem, ActiveGame, ProductCategory } from '../types/store';
import { formatRupiah } from '../data/robuxData';
import { Check, Coins, Flame } from 'lucide-react';

interface ProductSelectorProps {
  products: ProductItem[];
  selectedProduct: ProductItem | null;
  onSelectProduct: (product: ProductItem) => void;
  category: ProductCategory;
  game?: ActiveGame;
}

export const ProductSelector: React.FC<ProductSelectorProps> = ({
  products,
  selectedProduct,
  onSelectProduct,
  category,
}) => {
  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-sm space-y-4 text-slate-900">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="bg-rose-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
            LANGKAH 1
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
            {category === 'via_username' ? 'Pilih Nominal Robux' : 'Pilih Nominal Gift Card US'}
          </h2>
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline font-medium">
          Tersedia {products.length} Pilihan Paket
        </span>
      </div>

      {/* Grid of Roblox items */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
        {products.map((item) => {
          const isSelected = selectedProduct?.id === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProduct(item)}
              className={`relative text-left p-3.5 sm:p-4 rounded-2xl transition-all duration-150 flex flex-col justify-between border-2 cursor-pointer group ${
                isSelected
                  ? 'border-rose-500 bg-rose-50/50 shadow-sm ring-2 ring-rose-500/15'
                  : 'border-slate-200 hover:border-rose-300 hover:bg-slate-50/80 bg-white'
              }`}
            >
              {item.popular && (
                <div className="absolute -top-2.5 right-2 bg-gradient-to-r from-rose-600 to-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5 shadow-xs">
                  <Flame className="w-2.5 h-2.5 fill-current" />
                  <span>Favorit</span>
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-sm sm:text-base font-extrabold transition-colors ${
                      isSelected ? 'text-rose-700' : 'text-slate-900 group-hover:text-rose-600'
                    }`}
                  >
                    {item.name}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-300 group-hover:text-slate-400'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 font-medium">
                  {category === 'via_username'
                    ? `${item.amount.toLocaleString('id-ID')} R$ Saldo Game`
                    : 'Kode Voucher Digital US'}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-baseline justify-between">
                <span className="text-xs sm:text-sm font-black tracking-tight tabular-nums text-rose-600">
                  {formatRupiah(item.basePrice)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
