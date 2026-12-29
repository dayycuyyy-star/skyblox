import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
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
  Copy,
  Check,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Loader2,
  Database,
} from 'lucide-react';
import { OrderRecord } from '../types/store';
import { formatRupiah, PAYMENT_GROUPS } from '../data/robuxData';
import { ProductCatalog } from '../data/productCatalog';
import { AdminPriceManager } from './AdminPriceManager';

interface AdminBuyersDashboardProps {
  onBackToStore: () => void;
  catalog: ProductCatalog;
  onUpdateCatalog: (newCatalog: ProductCatalog) => void;
  onResetCatalog: () => void;
}

interface AdminApiOrder {
  invoice: string;
  createdAt: string;
  expiresAt: number;
  productId: string;
  productName: string;
  amountUnits: number;
  category: 'via_username' | 'gift_card';
  paymentMethodId: 'qris' | 'gopay' | 'dana';
  username: string;
  whatsapp: string;
  subtotal: number;
  fee: number;
  total: number;
  status: OrderRecord['status'];
  paymentStatus: OrderRecord['paymentStatus'];
  danaMode: OrderRecord['danaMode'];
  qrisMode?: OrderRecord['qrisMode'];
  qrisImageUrl?: string;
  danaReferenceNo?: string;
  paidAt?: string;
  ageGroup?: OrderRecord['ageGroup'];
  adminNote?: string;
  twoFactorConfirmed?: boolean;
}

function mapAdminApiOrder(o: AdminApiOrder): OrderRecord {
  const paymentItem =
    o.paymentMethodId === 'gopay' || o.paymentMethodId === 'dana'
      ? PAYMENT_GROUPS[1].items[0]
      : PAYMENT_GROUPS[0].items[0];
  return {
    invoice: o.invoice,
    createdAt: o.createdAt,
    expiresAt: o.expiresAt,
    username: o.username,
    whatsapp: o.whatsapp || '',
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
    paidAt: o.paidAt,
    game: 'roblox',
    ageGroup: o.ageGroup,
    adminNote: o.adminNote,
    twoFactorConfirmed: o.twoFactorConfirmed,
  };
}

export const AdminBuyersDashboard: React.FC<AdminBuyersDashboardProps> = ({
  onBackToStore,
  catalog,
  onUpdateCatalog,
  onResetCatalog,
}) => {
  const [adminTab, setAdminTab] = useState<'orders' | 'pricing'>('orders');

  // Server-verified session state (no hardcoded password in frontend code)
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Persisted orders from backend
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string | null>(null);
  const [busyInvoice, setBusyInvoice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'PROSES' | 'SUKSES'>('ALL');
  const [methodFilter, setMethodFilter] = useState<'ALL' | 'qris' | 'gopay'>('ALL');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetch('/api/admin/orders', { credentials: 'include' });
      const data = (await res.json()) as {
        orders?: AdminApiOrder[];
        storageMode?: string;
        error?: string;
      };
      if (res.status === 401) {
        setIsAuthenticated(false);
        setOrders([]);
        return;
      }
      if (!res.ok) {
        setOrdersError(data.error || 'Gagal memuat pesanan dari server.');
        return;
      }
      setOrders((data.orders || []).map(mapAdminApiOrder));
      setStorageMode(data.storageMode || null);
    } catch {
      setOrdersError('Gagal menghubungi server untuk memuat data pesanan.');
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/session', { credentials: 'include' });
        const data = (await res.json()) as {
          authenticated?: boolean;
          persistence?: string;
        };
        if (!active) return;
        setStorageMode(data.persistence || null);
        if (data.authenticated) {
          setIsAuthenticated(true);
          await fetchOrders();
        }
      } catch {
        // stay locked
      } finally {
        if (active) setIsCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchOrders]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || 'Kata sandi salah! Akses ditolak.');
        return;
      }
      setIsAuthenticated(true);
      setPasswordInput('');
      await fetchOrders();
    } catch {
      setLoginError('Gagal menghubungi server autentikasi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogoutAdmin = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
    setOrders([]);
    setPasswordInput('');
  };

  const handleUpdateOrderStatus = async (invoice: string, newStatus: OrderRecord['status']) => {
    setBusyInvoice(invoice);
    setOrdersError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(invoice)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });
      const data = (await res.json()) as { order?: AdminApiOrder; error?: string };
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      if (!res.ok || !data.order) {
        setOrdersError(data.error || 'Gagal memperbarui status pesanan.');
        return;
      }
      const mapped = mapAdminApiOrder(data.order);
      setOrders((prev) => prev.map((o) => (o.invoice === invoice ? mapped : o)));
    } catch {
      setOrdersError('Gagal menghubungi server saat memperbarui status.');
    } finally {
      setBusyInvoice(null);
    }
  };

  const handleDeleteOrder = async (invoice: string) => {
    setBusyInvoice(invoice);
    setOrdersError(null);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(invoice)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await res.json()) as { error?: string };
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setOrdersError(data.error || 'Gagal menghapus pesanan.');
        return;
      }
      setOrders((prev) => prev.filter((o) => o.invoice !== invoice));
    } catch {
      setOrdersError('Gagal menghubungi server saat menghapus pesanan.');
    } finally {
      setBusyInvoice(null);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 1800);
  };

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, o) => sum + (o.status === 'PROSES' || o.status === 'SUKSES' ? o.total : 0),
      0
    );
    const pending = orders.filter((o) => o.status === 'PENDING').length;
    const inProcess = orders.filter((o) => o.status === 'PROSES').length;
    const completed = orders.filter((o) => o.status === 'SUKSES').length;
    const totalBuyers = new Set(orders.map((o) => o.username.toLowerCase())).size;

    return {
      totalRevenue,
      pending,
      inProcess,
      completed,
      totalOrders: orders.length,
      totalBuyers,
    };
  }, [orders]);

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
        (methodFilter === 'gopay' &&
          (order.payment.id === 'gopay' || order.payment.id === 'dana')) ||
        (methodFilter === 'qris' &&
          order.payment.id !== 'gopay' &&
          order.payment.id !== 'dana');

      return matchSearch && matchStatus && matchMethod;
    });
  }, [orders, searchQuery, statusFilter, methodFilter]);

  const handleExportCSV = () => {
    const headers = [
      'Invoice,Tanggal,Username Roblox,No WhatsApp,Nominal Robux,Metode Bayar,Total (Rp),Status',
    ];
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
    link.setAttribute(
      'download',
      `data-pembeli-skyblox-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: OrderRecord['status']) => {
    switch (status) {
      case 'PROSES':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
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
            <span>Kedaluwarsa</span>
          </span>
        );
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-white">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
          <span>Memeriksa sesi admin...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 text-center animate-scaleUp">
          <div className="w-16 h-16 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Akses Khusus Pemilik Toko</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-display">
              Data Pembeli Skyblox
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Autentikasi diverifikasi di server. Masukkan kata sandi admin untuk melihat dan mengelola pesanan pembeli.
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
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all font-mono"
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
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-xl font-bold text-sm shadow-md shadow-sky-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Buka Data Pembeli</span>
              )}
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

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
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
                <span className="bg-sky-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  Admin Panel
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Data Pembeli & Riwayat Pesanan Robux</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={isLoadingOrders}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
              title="Muat ulang data dari server"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOrders ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh Rekap CSV</span>
              <span className="sm:hidden">CSV</span>
            </button>

            <button
              type="button"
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

      <div className="bg-slate-900 border-b border-slate-800 px-4 sticky top-16 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-3 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setAdminTab('orders')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
              adminTab === 'orders'
                ? 'border-sky-400 text-white font-black'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-sky-400" />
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
            {storageMode === 'unconfigured_production' && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5">
                <Database className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>
                  Database persisten belum dikonfigurasi di Vercel. Tambahkan{' '}
                  <code className="font-mono font-bold">UPSTASH_REDIS_REST_URL</code> dan{' '}
                  <code className="font-mono font-bold">UPSTASH_REDIS_REST_TOKEN</code> (atau Vercel Upstash/KV) di Environment Variables agar invoice tersimpan permanen.
                </span>
              </div>
            )}

            {ordersError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{ordersError}</span>
              </div>
            )}

            {/* Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Total Pesanan</span>
                  <span className="text-xl sm:text-2xl font-black text-slate-900">
                    {metrics.totalOrders}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    {metrics.totalBuyers} username pembeli
                  </span>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Menunggu Bayar</span>
                  <span className="text-xl sm:text-2xl font-black text-slate-800">
                    {metrics.pending}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {metrics.inProcess} sedang diproses
                  </span>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Pesanan Selesai</span>
                  <span className="text-xl sm:text-2xl font-black text-emerald-600">
                    {metrics.completed}
                  </span>
                  <span className="text-[11px] text-emerald-700 block mt-0.5">Sukses terkirim</span>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block">Omzet Terkonfirmasi</span>
                  <span className="text-lg sm:text-xl font-black text-slate-900 truncate block">
                    {formatRupiah(metrics.totalRevenue)}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">
                    Proses + Selesai
                  </span>
                </div>
              </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari nama username Roblox, No WhatsApp, atau Invoice..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2 font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setStatusFilter('ALL')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        statusFilter === 'ALL'
                          ? 'bg-white shadow-xs text-slate-900 font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua ({orders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter('PENDING')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        statusFilter === 'PENDING'
                          ? 'bg-slate-700 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Pending ({metrics.pending})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter('PROSES')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        statusFilter === 'PROSES'
                          ? 'bg-amber-500 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Diproses ({metrics.inProcess})
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatusFilter('SUKSES')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        statusFilter === 'SUKSES'
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Selesai ({metrics.completed})
                    </button>
                  </div>

                  <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value as 'ALL' | 'qris' | 'gopay')}
                    className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-semibold focus:outline-hidden focus:border-sky-500"
                  >
                    <option value="ALL">Semua Pembayaran</option>
                    <option value="qris">QRIS Statis</option>
                    <option value="gopay">GoPay</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Table of Orders */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-sky-600" />
                  <h2 className="font-extrabold text-sm sm:text-base text-slate-900">
                    Daftar Pesanan ({filteredOrders.length})
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  {storageMode === 'upstash_redis'
                    ? 'Database permanen aktif'
                    : storageMode === 'memory_dev_only'
                      ? 'Mode dev lokal'
                      : 'Sumber: server'}
                </span>
              </div>

              {isLoadingOrders && orders.length === 0 ? (
                <div className="p-12 text-center space-y-2 text-slate-500">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-sky-500" />
                  <p className="text-xs font-semibold">Memuat data pesanan dari server...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Belum ada data pesanan</p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Pesanan baru dari pembeli akan otomatis muncul di sini.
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
                        const waFormatted = cleanPhone.startsWith('0')
                          ? '62' + cleanPhone.slice(1)
                          : cleanPhone;
                        const waMessage = encodeURIComponent(
                          `Halo kak ${order.username}! Saya dari Admin Skyblox mengenai pesanan Roblox ${order.product.name} (Invoice: ${order.invoice}). `
                        );
                        const isBusy = busyInvoice === order.invoice;

                        return (
                          <tr key={order.invoice} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono">
                              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                <span>{order.invoice}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyToClipboard(order.invoice, `inv-${order.invoice}`)
                                  }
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
                              <span className="text-[11px] text-slate-500 block mt-0.5">
                                {order.createdAt}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-black bg-black text-white px-1.5 py-0.5 rounded">
                                  RBX
                                </span>
                                <span className="font-extrabold bg-sky-50 text-sky-700 px-2 py-0.5 rounded border border-sky-200">
                                  {order.username}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyToClipboard(order.username, `user-${order.invoice}`)
                                  }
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
                                <p
                                  className="text-[10px] text-slate-500 mt-1 italic max-w-[200px] truncate"
                                  title={order.adminNote}
                                >
                                  Catatan: {order.adminNote}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              {order.whatsapp ? (
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1 font-mono text-slate-700 font-semibold">
                                    <span>{order.whatsapp}</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyToClipboard(order.whatsapp, `wa-${order.invoice}`)
                                      }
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

                            <td className="py-3.5 px-4">
                              <span className="font-extrabold text-slate-900 block">
                                {order.product.name}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {order.product.category === 'via_username'
                                  ? 'Via Username Roblox'
                                  : 'Gift Card Digital'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="font-extrabold text-blue-600 block tabular-nums">
                                {formatRupiah(order.total)}
                              </span>
                              <span className="text-[11px] text-slate-600 font-medium">
                                {order.payment.name}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">{getStatusBadge(order.status)}</td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-1.5">
                                {order.status === 'PENDING' ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.invoice, 'PROSES')
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                                    title="Konfirmasi pembayaran masuk & mulai proses"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Konfirmasi Bayar</span>
                                  </button>
                                ) : order.status === 'PROSES' ? (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.invoice, 'SUKSES')
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                                    title="Tandai Robux sudah sukses dikirim ke akun pembeli"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Selesai Kirim</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleUpdateOrderStatus(order.invoice, 'PROSES')
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                                    title="Ubah kembali status ke Sedang Diproses"
                                  >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    <span>Proses Ulang</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Hapus data pesanan ${order.invoice} (${order.username})?`
                                      )
                                    ) {
                                      handleDeleteOrder(order.invoice);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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
