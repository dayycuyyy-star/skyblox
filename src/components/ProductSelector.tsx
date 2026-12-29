import React from 'react';
import { ProductItem, ActiveGame, ProductCategory } from '../types/store';
import { formatRupiah } from '../data/robuxData';
import { Check, Coins, Flame } from 'lucide-react';
import { TiltCard } from './InteractiveEffects';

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
    <section className="bg-white rounded-3xl p-4 sm:p-6 border border-sky-100 shadow-[0_10px_30px_-14px_rgba(2,132,199,0.16)] space-y-4 text-slate-900">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
            Langkah 1
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
            {category === 'via_username' ? 'Pilih Nominal Robux' : 'Pilih Nominal Gift Card US'}
          </h2>
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline font-medium">
          Tersedia {products.length} Pilihan Paket
        </span>
      </div>

      {/* Grid of Roblox items with subtle 3D Tilt & Spotlight */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
        {products.map((item) => {
          const isSelected = selectedProduct?.id === item.id;

          return (
            <TiltCard
              key={item.id}
              asButton
              onClick={() => onSelectProduct(item)}
              maxTilt={5}
              spotlightColor="rgba(14, 165, 233, 0.14)"
              className={`text-left p-3.5 sm:p-4 rounded-2xl flex flex-col justify-between border-2 cursor-pointer group ${
                isSelected
                  ? 'border-sky-500 bg-sky-50/70 shadow-sm ring-2 ring-sky-500/15'
                  : 'border-slate-200/90 hover:border-sky-300 hover:bg-sky-50/25 bg-white'
              }`}
            >
              <div className="w-full space-y-1 text-left">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-sm sm:text-base font-extrabold transition-colors ${
                      isSelected ? 'text-sky-700' : 'text-slate-900 group-hover:text-sky-600'
                    }`}
                  >
                    {item.name}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      isSelected
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-300 group-hover:text-sky-400'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                  <span>
                    {category === 'via_username'
                      ? `${item.amount.toLocaleString('id-ID')} R$`
                      : 'Voucher US'}
                  </span>
                  {item.popular && (
                    <>
                      <span aria-hidden="true" className="text-sky-300">·</span>
                      <span className="inline-flex items-center gap-0.5 text-sky-600 font-bold">
                        <Flame className="w-2.5 h-2.5 fill-current" />
                        <span>Favorit</span>
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="w-full mt-3 pt-2 border-t border-sky-100/80 flex items-baseline justify-between">
                <span className="text-xs sm:text-sm font-black tracking-tight tabular-nums text-sky-600">
                  {formatRupiah(item.basePrice)}
                </span>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </section>
  );
};
