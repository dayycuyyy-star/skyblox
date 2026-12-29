import React from 'react';
import { PhoneCall } from 'lucide-react';
import { ProductItem, PaymentMethod } from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface ContactSectionProps {
  whatsapp: string;
  onChangeWhatsapp: (value: string) => void;
  selectedProduct: ProductItem | null;
  selectedPayment: PaymentMethod | null;
  totalPrice: number;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  whatsapp,
  onChangeWhatsapp,
  selectedProduct,
  selectedPayment,
  totalPrice,
}) => {
  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 border border-sky-100 shadow-[0_10px_30px_-14px_rgba(2,132,199,0.16)] space-y-4 text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
            Langkah 3
          </div>
          <h2 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
            Detail Kontak WhatsApp
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
          Notifikasi &amp; Bukti Transaksi
        </span>
      </div>

      <div className="space-y-3 pt-1">
        {/* Label */}
        <label htmlFor="whatsapp-number" className="block text-xs sm:text-sm font-bold text-slate-800">
          Nomor Whatsapp <span className="text-sky-600">(Wajib Diisi)</span>
        </label>

        {/* Input with Indonesian Flag 🇮🇩 */}
        <div className="flex rounded-xl border border-slate-300 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 overflow-hidden transition-all bg-white">
          <div className="bg-slate-50 px-3 py-3 border-r border-slate-200 flex items-center gap-1.5 select-none shrink-0">
            {/* Indonesian Flag Icon */}
            <span className="text-lg leading-none" role="img" aria-label="Indonesia flag">🇮🇩</span>
            <span className="text-xs font-bold text-slate-700">+62</span>
          </div>
          <input
            id="whatsapp-number"
            type="tel"
            value={whatsapp}
            onChange={(e) => {
              // Only allow numbers and plus
              const val = e.target.value.replace(/[^0-9]/g, '');
              onChangeWhatsapp(val);
            }}
            placeholder="Masukan nomor whatsapp"
            className="w-full px-3.5 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none"
          />
        </div>

        {/* Helper Note with red phone icon matching video */}
        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
          <PhoneCall className="w-4 h-4 text-sky-600 shrink-0" />
          <span>Jika terdapat kendala kami akan menghubungi kamu</span>
        </div>

        {/* Summary Card if both product & payment are selected (matching video screen) */}
        {selectedProduct && selectedPayment && (
          <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">{selectedProduct.name}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 font-medium">{selectedPayment.name}</span>
            </div>
            <div className="flex items-baseline justify-between sm:justify-end gap-2">
              <span className="text-slate-500">Total Pembayaran:</span>
              <span className="text-sm font-extrabold text-blue-600 tabular-nums">
                {formatRupiah(totalPrice)}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
