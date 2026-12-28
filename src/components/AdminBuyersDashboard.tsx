import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MessageCircle,
  ExternalLink,
  Download,
  Trash2,
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  DollarSign,
  AlertCircle,
  TrendingUp,
  UserCheck,
  Phone,
  Copy,
  Check,
  Plus,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { OrderRecord } from '../types/store';
import { formatRupiah } from '../data/robuxData';
import { ProductCatalog } from '../data/productCatalog';
import { AdminPriceManager } from './AdminPriceManager';

interface AdminBuyersDashboardProps {
  orders: OrderRecord[];
  onUpdateOrderStatus: (invoice: string, newStatus: OrderRecord['status']) => void;
  onDeleteOrder: (invoice: string) => void;
  onBackToStore: () => void;
  catalog: ProductCatalog;
  onUpdateCatalog: (newCatalog: ProductCatalog) => void;
  onResetCatalog: () => void;
}

export const AdminBuyersDashboard: React.FC<AdminBuyersDashboardProps> = ({
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onBackToStore,
  catalog,
  onUpdateCatalog,
  onResetCatalog,
}) => {
  // Active Tab: 'orders' | 'pricing'
  const [adminTab, setAdminTab] = useState<'orders' | 'pricing'>('orders');

  // Password protection state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('jeystore_admin_auth') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PROSES' | 'SUKSES' | 'PENDING'>('ALL');
  const [methodFilter, setMethodFilter] = useState<'ALL' | 'qris' | 'dana'>('ALL');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'Kopimanis') {
      sessionStorage.setItem('jeystore_admin_auth', 'true');
      setIsAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError('Kata sandi salah! Akses ditolak.');
    }
  };

  const handleLogoutAdmin = () => {
    sessionStorage.removeItem('jeystore_admin_auth');
    setIsAuthenticated(false);
    setPasswordInput('');
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 1800);
  };

  // Metrics
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'EXPIRED' ? o.total : 0), 0);
    const inProcess = orders.filter((o) => o.status === 'PROSES').length;
    const completed = orders.filter((o) => o.status === 'SUKSES').length;
    const totalBuyers = new Set(orders.map((o) => o.username.toLowerCase())).size;

    return {
      totalRevenue,
      inProcess,
      completed,
      totalOrders: orders.length,
      totalBuyers,
    };
  }, [orders]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        order.username.toLowerCase().includes(q) ||
        order.whatsapp.toLowerCase().includes(q) ||
        order.invoice.toLowerCase().includes(q) ||
        order.product.name.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'ALL' || order.status === statusFilter;

      const matchMethod =
        methodFilter === 'ALL' ||
        (methodFilter === 'dana' && order.payment.id === 'dana') ||
        (methodFilter === 'qris' && order.payment.id !== 'dana');

      return matchSearch && matchStatus && matchMethod;
    });
  }, [orders, searchQuery, statusFilter, methodFilter]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Invoice,Tanggal,Username Roblox,No WhatsApp,Nominal Robux,Metode Bayar,Total (Rp),Status'];
    const rows = orders.map((o) =>
      [
        o.invoice,
        `"${o.createdAt}"`,
        `"${o.username}"`,
        `"${o.whatsapp}"`,
        `"${o.product.name}"`,
        `"${o.payment.name}"`,
        o.total,
        o.status,
      ].join(',')
    );

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `data-pembeli-skyblox-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: OrderRecord['status']) => {
    switch (status) {
      case 'PROSES':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
            <span>Sedang Diproses</span>
          </span>
        );
      case 'SUKSES':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Selesai Terkirim</span>
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Menunggu Bayar</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>Kadaluarsa</span>
          </span>
        );
    }
  };

  // PASSWORD LOCK SCREEN IF NOT AUTHENTICATED
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 text-center animate-scaleUp">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Akses Khusus Pemilik Toko</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-display">
              Data Pembeli Skyblox
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Halaman ini diproteksi. Masukkan kata sandi admin untuk melihat data transaksi dan nomor pembeli.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 text-left">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Kata Sandi Admin:
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan kata sandi..."
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  autoFocus
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-hidden focus:border-red-500 focus:bg-white transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm shadow-md shadow-red-500/20 transition-all cursor-pointer"
            >
              Buka Data Pembeli
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onBackToStore}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Toko</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Admin Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToStore}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kembali ke Toko</span>
            </button>
            <div className="h-5 w-px bg-slate-700 hidden sm:block"></div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-lg text-white">Skyblox</span>
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  Admin Panel
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Data Pembeli & Riwayat Pesanan Robux</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh Rekap CSV</span>
              <span className="sm:hidden">Unduh</span>
            </button>

            {/* Lock / Logout Admin Button */}
            <button
              onClick={handleLogoutAdmin}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 hover:text-rose-300 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
              title="Kunci kembali data pembeli"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Kunci Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sub-header Navigation Tabs: Pesanan & Pembeli vs Setting Harga Diamond & Robux */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 sticky top-16 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-3 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setAdminTab('orders')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              adminTab === 'orders'
                ? 'border-red-500 text-white font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-red-500" />
            <span>Data Pembeli & Transaksi ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('pricing')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              adminTab === 'pricing'
                ? 'border-cyan-400 text-cyan-300 font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <DollarSign className="w-4 h-4 text-cyan-400" />
            <span>⚙️ Atur Harga Robux &amp; Gift Card (Admin Only)</span>
            <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
              AKTIF
            </span>
          </button>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {adminTab === 'pricing' ? (
          <AdminPriceManager
            catalog={catalog}
            onUpdateCatalog={onUpdateCatalog}
            onResetCatalog={onResetCatalog}
          />
        ) : (
          <>
            {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Total Pesanan</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">{metrics.totalOrders}</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">{metrics.totalBuyers} username pembeli</span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Perlu Diproses</span>
              <span className="text-xl sm:text-2xl font-black text-amber-600">{metrics.inProcess}</span>
              <span className="text-[11px] text-amber-700 block mt-0.5">Harus dikirim Robux</span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Pesanan Selesai</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-600">{metrics.completed}</span>
              <span className="text-[11px] text-emerald-700 block mt-0.5">Sukses terkirim</span>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 block">Total Omzet Penjualan</span>
              <span className="text-lg sm:text-xl font-black text-slate-900 truncate block">
                {formatRupiah(metrics.totalRevenue)}
              </span>
              <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">Saldo Masuk</span>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama username Roblox, No WhatsApp, atau Invoice..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-red-500 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'ALL' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua ({orders.length})
                </button>
                <button
                  onClick={() => setStatusFilter('PROSES')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'PROSES' ? 'bg-amber-500 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Diproses ({metrics.inProcess})
                </button>
                <button
                  onClick={() => setStatusFilter('SUKSES')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    statusFilter === 'SUKSES' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Selesai ({metrics.completed})
                </button>
              </div>

              {/* Payment filter */}
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value as any)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-semibold focus:outline-hidden focus:border-red-500"
              >
                <option value="ALL">Semua Pembayaran</option>
                <option value="qris">QRIS Saja</option>
                <option value="dana">DANA Saja</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table of Orders */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-red-600" />
              <h2 className="font-extrabold text-sm sm:text-base text-slate-900">
                Daftar Orang yang Beli ({filteredOrders.length} Pesanan)
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Data tersimpan otomatis di sistem Skyblox
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-700">Tidak ada data pembeli yang cocok</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Coba sesuaikan kata kunci pencarian atau ganti filter status di atas.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/80 text-slate-600 border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Invoice & Waktu</th>
                    <th className="py-3 px-4">Username Roblox</th>
                    <th className="py-3 px-4">No. WhatsApp</th>
                    <th className="py-3 px-4">Item & Nominal</th>
                    <th className="py-3 px-4">Metode & Total</th>
                    <th className="py-3 px-4">Status Pesanan</th>
                    <th className="py-3 px-4 text-center">Tindakan Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => {
                    const cleanPhone = order.whatsapp.replace(/\D/g, '');
                    const waFormatted = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
                    const waMessage = encodeURIComponent(
                      `Halo kak ${order.username}! Saya dari Admin Skyblox mengenai pesanan Roblox ${order.product.name} (Invoice: ${order.invoice}). `
                    );

                    return (
                      <tr key={order.invoice} className="hover:bg-slate-50/70 transition-colors">
                        {/* Invoice & Time */}
                        <td className="py-3.5 px-4 font-mono">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <span>{order.invoice}</span>
                            <button
                              onClick={() => copyToClipboard(order.invoice, `inv-${order.invoice}`)}
                              className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                              title="Salin No. Invoice"
                            >
                              {copiedText === `inv-${order.invoice}` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <span className="text-[11px] text-slate-500 block mt-0.5">{order.createdAt}</span>
                        </td>

                        {/* Username Roblox */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-black bg-black text-white px-1.5 py-0.5 rounded">
                              RBX
                            </span>
                            <span className="font-extrabold bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-200">
                              {order.username}
                            </span>
                            <button
                              onClick={() => copyToClipboard(order.username, `user-${order.invoice}`)}
                              className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                              title="Salin Username Pembeli"
                            >
                              {copiedText === `user-${order.invoice}` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap mt-1">
                            <a
                              href={`https://www.roblox.com/search/users?keyword=${encodeURIComponent(order.username)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-blue-600 hover:underline flex items-center gap-0.5"
                            >
                              <span>Cek Profil Roblox</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                            {order.ageGroup && (
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                  order.ageGroup === '18_plus'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {order.ageGroup === '18_plus' ? '18+ Instan' : '< 18 Thn'}
                              </span>
                            )}
                          </div>
                          {order.adminNote && (
                            <p className="text-[10px] text-slate-500 mt-1 italic max-w-[200px] truncate" title={order.adminNote}>
                              Catatan: {order.adminNote}
                            </p>
                          )}
                        </td>

                        {/* WhatsApp */}
                        <td className="py-3.5 px-4">
                          {order.whatsapp ? (
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1 font-mono text-slate-700 font-semibold">
                                <span>{order.whatsapp}</span>
                                <button
                                  onClick={() => copyToClipboard(order.whatsapp, `wa-${order.invoice}`)}
                                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                                >
                                  {copiedText === `wa-${order.invoice}` ? (
                                    <Check className="w-3 h-3 text-emerald-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                              <a
                                href={`https://wa.me/${waFormatted}?text=${waMessage}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 transition-colors"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>Chat WA Pembeli</span>
                              </a>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-xs italic">-</span>
                          )}
                        </td>

                        {/* Product */}
                        <td className="py-3.5 px-4">
                          <span className="font-extrabold text-slate-900 block">{order.product.name}</span>
                          <span className="text-[11px] text-slate-500">
                            {order.product.category === 'via_username' ? 'Via Username Roblox' : 'Gift Card Digital'}
                          </span>
                        </td>

                        {/* Payment & Total */}
                        <td className="py-3.5 px-4">
                          <span className="font-extrabold text-blue-600 block tabular-nums">
                            {formatRupiah(order.total)}
                          </span>
                          <span className="text-[11px] text-slate-600 font-medium">
                            {order.payment.name}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {getStatusBadge(order.status)}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {order.status === 'PROSES' ? (
                              <button
                                onClick={() => onUpdateOrderStatus(order.invoice, 'SUKSES')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                                title="Tandai Robux sudah sukses dikirim ke akun pembeli"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Selesai Kirim</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => onUpdateOrderStatus(order.invoice, 'PROSES')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                                title="Ubah kembali status ke Sedang Diproses"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Proses Ulang</span>
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus data pesanan ${order.invoice} (${order.username})?`)) {
                                  onDeleteOrder(order.invoice);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Hapus riwayat ini"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        </>
        )}
      </main>
    </div>
  );
};
