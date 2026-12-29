import React, { useState, useEffect, useRef } from 'react';
import { X, Copy, Check, Clock, CheckCircle2, RefreshCw, Download, Upload, AlertTriangle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { OrderRecord, PaymentVerificationStatus } from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface CheckoutModalProps {
  order: OrderRecord;
  onClose: () => void;
  onOrderCompleted: (order: OrderRecord) => void;
}

function getInitialPaymentStatus(order: OrderRecord): PaymentVerificationStatus {
  if (order.paymentStatus) return order.paymentStatus;
  if (order.status === 'PROSES' || order.status === 'SUKSES') return 'PEMBAYARAN_BERHASIL';
  if (order.status === 'EXPIRED') return 'KEDALUWARSA';
  if (order.status === 'FAILED') return 'GAGAL';
  return 'MENUNGGU_PEMBAYARAN';
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  order,
  onClose,
  onOrderCompleted,
}) => {
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [copiedNominal, setCopiedNominal] = useState(false);
  const [copiedDanaNumber, setCopiedDanaNumber] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() =>
    Math.max(0, Math.floor((order.expiresAt - Date.now()) / 1000))
  );
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentVerificationStatus>(() =>
    getInitialPaymentStatus(order)
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [proofImageName, setProofImageName] = useState<string | null>(null);
  const proofInputRef = useRef<HTMLInputElement>(null);
  const confettiFiredRef = useRef(false);

  const isGoPay = order.payment.id === 'gopay' || order.payment.id === 'dana';
  const gopayNumber = '083895676558';
  const uploadedQrisPath = '/assets/aistudio/qr_ID1026486235736_28.12.26_1798451531_1798451531712_2b4fdaf6.jpg';
  const hasDynamicQris = Boolean(order.qrContent);

  // Render dynamic QRIS strictly from server-provided DANA qrContent (no static QR payload)
  useEffect(() => {
    if (isGoPay || !order.qrContent) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(order.qrContent, {
      width: 480,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Error generating dynamic QR code', err);
        setQrDataUrl('');
      });
  }, [isGoPay, order.qrContent]);

  // Real read-only status sync with backend (never marks order paid from client click)
  const syncStatusFromServer = async (isManual = false) => {
    if (isManual) {
      setIsCheckingStatus(true);
      setStatusFeedback(null);
    }
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.invoice)}`);
      if (!res.ok) {
        if (isManual) {
          setStatusFeedback('Status pesanan belum dapat diperiksa di server saat ini.');
        }
        return;
      }
      const data = (await res.json()) as {
        order?: {
          status: OrderRecord['status'];
          paymentStatus: PaymentVerificationStatus;
          danaReferenceNo?: string;
          paidAt?: string;
        };
      };
      if (!data.order) return;

      const serverStatus = data.order.paymentStatus;
      setPaymentStatus(serverStatus);

      if (serverStatus !== getInitialPaymentStatus(order)) {
        const updatedOrder: OrderRecord = {
          ...order,
          status: data.order.status,
          paymentStatus: serverStatus,
          danaReferenceNo: data.order.danaReferenceNo ?? order.danaReferenceNo,
          paidAt: data.order.paidAt ?? order.paidAt,
        };
        onOrderCompleted(updatedOrder);
      }

      if (serverStatus === 'PEMBAYARAN_BERHASIL' && !confettiFiredRef.current) {
        confettiFiredRef.current = true;
        try {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
        } catch {
          // ignore
        }
      } else if (isManual && serverStatus === 'MENUNGGU_PEMBAYARAN') {
        setStatusFeedback(
          'Menunggu Pembayaran — notifikasi konfirmasi resmi dari DANA belum diterima server.'
        );
      }
    } catch {
      if (isManual) {
        setStatusFeedback('Gagal menghubungi server. Silakan coba beberapa saat lagi.');
      }
    } finally {
      if (isManual) setIsCheckingStatus(false);
    }
  };

  // Countdown timer driven by order.expiresAt
  useEffect(() => {
    if (paymentStatus !== 'MENUNGGU_PEMBAYARAN') return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((order.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        setPaymentStatus('KEDALUWARSA');
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [order.expiresAt, paymentStatus]);

  // Poll backend every 5 seconds while waiting for official DANA webhook
  useEffect(() => {
    if (paymentStatus !== 'MENUNGGU_PEMBAYARAN') return;
    const poll = setInterval(() => {
      syncStatusFromServer(false);
    }, 5000);
    return () => clearInterval(poll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.invoice, paymentStatus]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyInvoice = () => {
    navigator.clipboard.writeText(order.invoice);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  };

  const handleCopyNominal = () => {
    navigator.clipboard.writeText(order.total.toString());
    setCopiedNominal(true);
    setTimeout(() => setCopiedNominal(false), 2000);
  };

  const handleCopyDana = () => {
    navigator.clipboard.writeText(gopayNumber);
    setCopiedDanaNumber(true);
    setTimeout(() => setCopiedDanaNumber(false), 2000);
  };

  const handleDownloadQris = () => {
    const downloadSrc = hasDynamicQris && qrDataUrl ? qrDataUrl : uploadedQrisPath;
    if (!downloadSrc) return;
    const a = document.createElement('a');
    a.href = downloadSrc;
    a.download = `QRIS-SKYBLOX-${order.invoice}.${hasDynamicQris ? 'png' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofImageName(file.name);
    }
  };

  const handleCheckPayment = () => {
    syncStatusFromServer(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border-2 border-sky-200 overflow-hidden my-4 animate-scaleUp text-slate-900">
        {/* Biru Putih Header */}
        <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-sky-600 px-5 py-4 text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <img
              src="/assets/aistudio/Logo_Top_Up_Roblox_Skyblox_Bermahkota_2237024a.png"
              alt="Logo Skyblox"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover border border-white/60 shadow-xs shrink-0"
            />
            <span className="font-display font-black text-lg tracking-tight">Skyblox</span>
            <span className="text-sky-100 text-xs font-bold uppercase">
              |{' '}
              {paymentStatus === 'PEMBAYARAN_BERHASIL'
                ? 'Pembayaran Berhasil'
                : paymentStatus === 'KEDALUWARSA'
                  ? 'Kedaluwarsa'
                  : paymentStatus === 'GAGAL'
                    ? 'Pembayaran Gagal'
                    : isGoPay
                      ? 'Transfer GoPay'
                      : 'DANA QRIS Dinamis'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentStatus === 'PEMBAYARAN_BERHASIL' ? (
          /* Verified Paid State — only triggered by verified server webhook */
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-400 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm relative">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black uppercase tracking-wider mb-1.5">
                <span>PEMBAYARAN BERHASIL</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 font-display">Pembayaran Terkonfirmasi!</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                DANA telah mengonfirmasi pembayaran! Pesanan <span className="font-bold text-sky-600">{order.product.name}</span> untuk username <span className="font-bold text-slate-900 font-mono">@{order.username}</span> sedang diproses oleh tim Skyblox.
              </p>
            </div>

            {/* Order summary box */}
            <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-4 text-left text-xs space-y-2.5 overflow-hidden">
              <div className="flex justify-between items-center py-2 px-3 bg-white rounded-xl border border-emerald-200">
                <span className="text-slate-600 font-bold">Status Pembayaran:</span>
                <span className="font-black text-[11px] bg-emerald-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Pembayaran Berhasil</span>
                </span>
              </div>

              <div className="flex justify-between pt-1">
                <span className="text-slate-500">No. Invoice</span>
                <span className="font-mono font-bold text-sky-600">{order.invoice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Username Roblox</span>
                <span className="font-bold text-slate-900 font-mono">@{order.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Item Produk</span>
                <span className="font-bold text-slate-900">{order.product.name}</span>
              </div>
              {order.ageGroup && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Kategori Usia</span>
                  <span className="font-bold text-emerald-700">
                    {order.ageGroup === '18_plus' ? '18+ Tahun (Langsung Masuk)' : 'Di Bawah 18 Tahun (Persetujuan Ortu)'}
                  </span>
                </div>
              )}
              {order.adminNote && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Catatan</span>
                  <span className="font-medium text-slate-800 text-right">{order.adminNote}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Bayar</span>
                <span className="font-semibold text-slate-900">
                  {isGoPay ? 'GoPay (083895676558)' : 'QRIS (Skystore, Sembako)'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-sky-200/80">
                <span className="font-bold text-slate-800">Total Pembayaran</span>
                <span className="font-black text-sky-600 text-base tabular-nums">{formatRupiah(order.total)}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Estimasi Robux masuk adalah <strong>1-10 Menit</strong>. Silakan cek akun Roblox kamu secara berkala!
              </span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <a
                href={`https://wa.me/6281765382412?text=${encodeURIComponent(
                  `Halo Admin Customer Service Skyblox, saya sudah bayar via ${isGoPay ? 'GoPay (083895676558)' : 'QRIS'}.\nInvoice: ${order.invoice}\nUsername Roblox: ${order.username}${order.ageGroup ? `\nUsia Akun: ${order.ageGroup === '18_plus' ? '18+ Tahun (Langsung Masuk)' : 'Di Bawah 18 Tahun'}` : ''}\nProduk: ${order.product.name}${order.adminNote ? `\nCatatan: ${order.adminNote}` : ''}\nTotal: ${formatRupiah(order.total)}\nMohon bantu percepat proses pesanan saya.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <span>Konfirmasi WA CS (0817-6538-2412)</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full font-bold text-xs transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          /* Payment Processing Interface */
          <div className="p-4 sm:p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            {/* Status badge + Countdown timer & Invoice bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-50/80 p-3 rounded-2xl border border-sky-100">
              <div className="flex items-center gap-2">
                {paymentStatus === 'KEDALUWARSA' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-[11px] font-black">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Kedaluwarsa</span>
                  </span>
                ) : paymentStatus === 'GAGAL' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[11px] font-black">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Pembayaran Gagal</span>
                  </span>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-sky-600 animate-pulse" />
                    <span className="text-xs text-slate-600 font-medium">Menunggu Pembayaran:</span>
                    <span className="font-mono font-black text-sky-600 text-sm tabular-nums">
                      {formatTime(timeLeft)}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-slate-900">{order.invoice}</span>
                <button
                  type="button"
                  onClick={handleCopyInvoice}
                  className="p-1 hover:bg-sky-100 rounded text-sky-600 transition-colors cursor-pointer"
                  title="Salin No. Invoice"
                >
                  {copiedInvoice ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Total tagihan */}
            <div className="text-center p-3.5 bg-gradient-to-b from-sky-50 to-white rounded-2xl border border-sky-200 space-y-1">
              <span className="text-xs text-slate-600 font-medium">Total Jumlah yang Harus Dibayar:</span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl sm:text-3xl font-black text-sky-600 font-display tabular-nums">
                  {formatRupiah(order.total)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNominal}
                  className="p-1.5 bg-white hover:bg-sky-50 border border-sky-200 rounded-lg text-sky-600 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  {copiedNominal ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedNominal ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Transfer tepat sesuai nominal agar pesanan segera diproses.
              </p>
            </div>

            {isGoPay ? (
              /* GoPay Direct Transfer Box (083895676558) */
              <div className="bg-sky-50/70 border-2 border-sky-200 rounded-2xl p-4 sm:p-5 space-y-3.5 text-slate-900">
                <div className="flex items-center justify-between pb-2 border-b border-sky-200/70">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center font-black text-white text-xs shadow-sm">
                      G
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 font-display">Transfer Manual GoPay</h4>
                      <p className="text-[10px] text-sky-700 font-medium">Nomor Akun Resmi Skyblox</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-white text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full uppercase">
                    Bebas Admin
                  </span>
                </div>

                <div className="space-y-2 p-3 bg-white border border-sky-200 rounded-xl">
                  <span className="text-[11px] text-slate-500 font-semibold block">Nomor Tujuan GoPay:</span>
                  <div className="flex items-center justify-between bg-sky-50/70 p-2.5 rounded-lg border border-sky-200">
                    <span className="font-mono text-lg font-black text-sky-700">{gopayNumber}</span>
                    <button
                      type="button"
                      onClick={handleCopyDana}
                      className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-full text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {copiedDanaNumber ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedDanaNumber ? 'Tersalin' : 'Salin Nomor'}</span>
                    </button>
                  </div>
                </div>

                {/* Upload Bukti Transfer */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5 text-sky-600" />
                    <span>Upload Bukti Transfer (Opsional):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => proofInputRef.current?.click()}
                    className="w-full py-2.5 px-3 rounded-xl border border-dashed border-sky-300 hover:border-sky-500 bg-white text-xs font-semibold text-sky-600 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>{proofImageName ? `Foto Terpilih: ${proofImageName}` : 'Pilih Foto Bukti Transfer dari HP'}</span>
                  </button>
                  <input
                    ref={proofInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProofChange}
                    className="hidden"
                  />
                </div>
              </div>
            ) : (
              /* QRIS Standee Card */
              <div className="relative overflow-hidden bg-white border-2 border-sky-200 rounded-2xl p-4 sm:p-5 shadow-md text-slate-900 space-y-3">
                {hasDynamicQris ? (
                  <>
                    {/* Dynamic QRIS Header */}
                    <div className="relative z-10 flex items-center justify-between pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <div className="bg-slate-950 text-white text-[14px] font-mono font-black px-1.5 py-0.5 rounded-xs leading-none">
                          QRIS
                        </div>
                        <div className="leading-tight text-left">
                          <p className="text-[9px] font-bold text-slate-900 tracking-tight">QR Code Standar</p>
                          <p className="text-[9px] font-bold text-slate-900 tracking-tight">Pembayaran Nasional</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-slate-900 tracking-tighter">GPN</span>
                    </div>

                    <div className="relative z-10 text-center space-y-0.5 pt-1">
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
                        Skystore, Sembako
                      </h3>
                      <p className="text-xs font-mono font-bold text-slate-700 tracking-wide">
                        NMID : ID1026486235736
                      </p>
                      <p className="text-xs font-mono font-bold text-slate-600">A01</p>
                    </div>

                    <div className="relative z-10 flex justify-center py-1">
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm max-w-[220px] w-full aspect-square flex items-center justify-center">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`QRIS Dinamis ${order.invoice}`}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <RefreshCw className="w-8 h-8 text-slate-400 animate-spin" />
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Exact Uploaded QRIS Image (Skystore, Sembako - NMID: ID1026486235736) */
                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <img
                        src={uploadedQrisPath}
                        alt="QRIS Skystore, Sembako (NMID: ID1026486235736)"
                        className="w-full max-w-[300px] rounded-xl border border-slate-200 shadow-sm object-contain bg-white"
                      />
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-2 text-left">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        QRIS statis <strong>Skystore, Sembako</strong> ditampilkan. Konfirmasi otomatis aktif setelah kredensial <strong>DANA QRIS API</strong> dipasang di backend — sementara itu kirim bukti bayar ke CS WA agar admin memproses.
                      </span>
                    </div>
                  </div>
                )}

                {/* GoPay Alternative Transfer Callout inside QRIS */}
                <div className="relative z-10 p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-sky-700 block font-semibold">
                      Atau Transfer Langsung ke GoPay:
                    </span>
                    <span className="font-mono font-bold text-sky-900">{gopayNumber}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyDana}
                    className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedDanaNumber ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedDanaNumber ? 'Tersalin' : 'Salin GoPay'}</span>
                  </button>
                </div>

                {/* Steps Icons */}
                <div className="relative z-10 pt-2 border-t border-slate-200 text-center">
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-600">
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">1. Buka Aplikasi</span>
                      <span className="text-[9px] text-slate-500">Berlogo QRIS</span>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">2. Scan QR</span>
                      <span className="text-[9px] text-slate-500">Cek Skystore</span>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">3. Bayar</span>
                      <span className="text-[9px] text-slate-500">Masukkan PIN</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* QR Download Action */}
            {!isGoPay && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDownloadQris}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-sky-200 hover:bg-sky-50 text-sky-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-sky-600" />
                  <span>{hasDynamicQris ? 'Unduh QRIS Dinamis' : 'Unduh Gambar QRIS'}</span>
                </button>
              </div>
            )}

            {/* Read-only Status Check Button (never fakes payment success) */}
            <div className="pt-2 space-y-2">
              {statusFeedback && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-start gap-2"
                >
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusFeedback}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckPayment}
                disabled={isCheckingStatus || paymentStatus === 'KEDALUWARSA' || paymentStatus === 'GAGAL'}
                className="w-full py-4 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30 disabled:shadow-none active:scale-98 transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                {isCheckingStatus ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Memeriksa Status ke Server...</span>
                  </>
                ) : paymentStatus === 'KEDALUWARSA' ? (
                  <>
                    <Clock className="w-5 h-5" />
                    <span>Pembayaran Kedaluwarsa</span>
                  </>
                ) : paymentStatus === 'GAGAL' ? (
                  <>
                    <XCircle className="w-5 h-5" />
                    <span>Pembayaran Gagal</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    <span>Cek Status Pembayaran</span>
                  </>
                )}
              </button>
              {paymentStatus === 'MENUNGGU_PEMBAYARAN' && (
                <p className="text-[11px] text-center text-slate-500">
                  Status berubah otomatis menjadi <strong>Pembayaran Berhasil</strong> hanya setelah konfirmasi resmi diterima dari DANA.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
