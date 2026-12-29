import React, { useState } from 'react';
import { X, Search, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { OrderRecord } from '../types/store';
import { formatRupiah, PAYMENT_GROUPS } from '../data/robuxData';

interface OrderTrackerModalProps {
  orders: OrderRecord[];
  onClose: () => void;
  onSelectOrder: (order: OrderRecord) => void;
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  orders,
  onClose,
  onSelectOrder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const normalizedTerm = searchTerm.toLowerCase().trim();
  const filteredOrders = orders.filter(
    (o) =>
      o.invoice.toLowerCase().includes(normalizedTerm) ||
      o.username.toLowerCase().includes(normalizedTerm) ||
      o.whatsapp.includes(searchTerm.trim())
  );

  const handleServerInvoiceLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const invoice = searchTerm.trim().toUpperCase();
    if (!invoice) return;

    setIsLookingUp(true);
    setLookupError(null);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(invoice)}`);
      const data = (await res.json()) as {
        order?: {
          invoice: string;
          createdAt: string;
          expiresAt: number;
          productId: string;
          productName: string;
          amountUnits: number;
          category: 'via_username' | 'gift_card';
          paymentMethodId: 'qris' | 'gopay' | 'dana';
          username: string;
          subtotal: number;
          fee: number;
          total: number;
          status: OrderRecord['status'];
          paymentStatus: OrderRecord['paymentStatus'];
          danaMode: OrderRecord['danaMode'];
          qrisMode?: OrderRecord['qrisMode'];
          qrisImageUrl?: string;
          danaReferenceNo?: string;
          qrContent?: string | null;
          paidAt?: string;
          ageGroup?: OrderRecord['ageGroup'];
          adminNote?: string;
        };
        error?: string;
      };

      if (!res.ok || !data.order) {
        setLookupError(data.error || 'Invoice tidak ditemukan di server.');
        return;
      }

      const o = data.order;
      const paymentItem =
        o.paymentMethodId === 'gopay' || o.paymentMethodId === 'dana'
          ? PAYMENT_GROUPS[1].items[0]
          : PAYMENT_GROUPS[0].items[0];

      onSelectOrder({
        invoice: o.invoice,
        createdAt: o.createdAt,
        expiresAt: o.expiresAt,
        username: o.username,
        whatsapp: '',
        product: {
          id: o.productId,
          name: o.productName,
          amount: o.amountUnits,
          basePrice: o.subtotal,
          category: o.category,
        },
        payment: paymentItem,
        subtotal: o.subtotal,
        fee: o.fee,
        total: o.total,
        status: o.status,
        paymentStatus: o.paymentStatus,
        danaMode: o.danaMode,
        qrisMode: o.qrisMode,
        qrisImageUrl: o.qrisImageUrl,
        danaReferenceNo: o.danaReferenceNo,
        qrContent: o.qrContent,
        paidAt: o.paidAt,
        game: 'roblox',
        ageGroup: o.ageGroup,
        adminNote: o.adminNote,
      });
    } catch {
      setLookupError('Gagal menghubungi server untuk memeriksa invoice.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const looksLikeInvoice = /^SKY-[A-Z0-9-]{4,32}$/i.test(searchTerm.trim());

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-scaleUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-lg">Lacak Pesanan</span>
            <span className="text-sky-100 text-xs font-semibold">| Skyblox</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Masukkan Nomor Invoice (contoh:{' '}
            <span className="font-mono font-semibold text-slate-800">SKY-XXXXX-XXXXXX</span>), Username Roblox, atau Nomor WhatsApp kamu.
          </p>

          {/* Search Bar + Server Invoice Lookup */}
          <form onSubmit={handleServerInvoiceLookup} className="space-y-2">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setHasSearched(true);
                  if (lookupError) setLookupError(null);
                }}
                placeholder="Cari No Invoice / Username..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-sm outline-none font-medium"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            {looksLikeInvoice && (
              <button
                type="submit"
                disabled={isLookingUp}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {isLookingUp ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mencari di Server...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>Cek Invoice di Server</span>
                  </>
                )}
              </button>
            )}

            {lookupError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}
          </form>

          {/* Recent Local Orders List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pt-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>{searchTerm ? 'Hasil Pencarian Perangkat Ini' : 'Riwayat Pesanan Terbaru'}</span>
              <span>{filteredOrders.length} Ditemukan</span>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-6 text-center text-slate-500 space-y-2 bg-slate-50 rounded-xl border border-slate-200">
                <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs">
                  {hasSearched
                    ? 'Tidak ada di riwayat perangkat ini. Masukkan nomor invoice lengkap (SKY-...) lalu klik "Cek Invoice di Server".'
                    : 'Belum ada riwayat pesanan di perangkat ini.'}
                </p>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.invoice}
                  onClick={() => onSelectOrder(ord)}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-sky-400 bg-white hover:bg-sky-50/40 transition-all cursor-pointer space-y-2 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-slate-900">{ord.invoice}</span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                        ord.status === 'SUKSES'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.status === 'PROSES'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-800">{ord.product.name}</span>
                      <span className="text-slate-400"> ({ord.username})</span>
                    </div>
                    <span className="font-bold text-blue-600 tabular-nums">
                      {formatRupiah(ord.total)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>{ord.createdAt}</span>
                    <div className="flex items-center gap-1 text-sky-600 font-semibold">
                      <span>Lihat Detail</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
