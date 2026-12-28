import React, { useState } from 'react';
import { X, Search, Clock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { OrderRecord } from '../types/store';
import { formatRupiah } from '../data/robuxData';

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

  const filteredOrders = orders.filter(
    (o) =>
      o.invoice.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
      o.username.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
      o.whatsapp.includes(searchTerm.trim())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-scaleUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-lg">Lacak Pesanan</span>
            <span className="text-red-200 text-xs font-semibold">| Skyblox</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Masukkan Nomor Invoice (contoh: <span className="font-mono font-semibold text-slate-800">SKY-RBX-...</span>), Username Roblox, atau Nomor WhatsApp kamu.
          </p>

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setHasSearched(true);
              }}
              placeholder="Cari No Invoice / Username..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 text-sm outline-none font-medium"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>

          {/* Recent Orders List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pt-1">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>{searchTerm ? 'Hasil Pencarian' : 'Riwayat Pesanan Terbaru'}</span>
              <span>{filteredOrders.length} Ditemukan</span>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-6 text-center text-slate-500 space-y-2 bg-slate-50 rounded-xl border border-slate-200">
                <AlertCircle className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs">
                  {hasSearched
                    ? 'Pesanan tidak ditemukan. Pastikan nomor invoice sudah benar.'
                    : 'Belum ada riwayat pesanan di perangkat ini.'}
                </p>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.invoice}
                  onClick={() => onSelectOrder(ord)}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-red-400 bg-white hover:bg-red-50/30 transition-all cursor-pointer space-y-2 shadow-xs"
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
                    <span className="font-bold text-blue-600 tabular-nums">{formatRupiah(ord.total)}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>{ord.createdAt}</span>
                    <div className="flex items-center gap-1 text-red-600 font-semibold">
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
