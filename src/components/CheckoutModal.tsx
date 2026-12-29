import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Copy,
  Check,
  Clock,
  CheckCircle2,
  RefreshCw,
  Download,
  Upload,
  XCircle,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { OrderRecord, PaymentVerificationStatus } from '../types/store';
import { formatRupiah } from '../data/robuxData';

interface CheckoutModalProps {
  order: OrderRecord;
  onClose: () => void;
  onOrderCompleted: (order: OrderRecord) => void;
}

const STATIC_QRIS_IMAGE_URL =
  '/assets/aistudio/qr_ID1026486235736_28.12.26_1798451531_1798451531712_2b4fdaf6.jpg';
const GOPAY_NUMBER = '083895676558';
const CS_WA_DIGITS = '6281765382412';
const CS_WA_DISPLAY = '0817-6538-2412';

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
  const [copiedGopay, setCopiedGopay] = useState(false);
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
  const hasDynamicQris = Boolean(order.qrContent);
  const staticQrisSrc = order.qrisImageUrl || STATIC_QRIS_IMAGE_URL;

  // Render dynamic QRIS only if server returned dynamic qrContent; otherwise display the exact static QRIS image.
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

  // Read-only status sync with backend (never marks an order as paid from a client click).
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

      if (
        serverStatus !== getInitialPaymentStatus(order) ||
        data.order.status !== order.status
      ) {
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
          'Menunggu Pembayaran — setelah transfer QRIS/GoPay, silakan kirim bukti pembayaran ke WhatsApp CS agar admin segera memverifikasi pesanan.'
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

  // Poll backend every 6 seconds while waiting for admin verification or optional webhook
  useEffect(() => {
    if (paymentStatus !== 'MENUNGGU_PEMBAYARAN') return;
    const poll = setInterval(() => {
      syncStatusFromServer(false);
    }, 6000);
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

  const handleCopyGopay = () => {
    navigator.clipboard.writeText(GOPAY_NUMBER);
    setCopiedGopay(true);
    setTimeout(() => setCopiedGopay(false), 2000);
  };

  const handleDownloadQris = () => {
    const downloadSrc = hasDynamicQris && qrDataUrl ? qrDataUrl : staticQrisSrc;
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

  const waConfirmText = encodeURIComponent(
    `Halo Admin Customer Service Skyblox, saya sudah melakukan pembayaran via ${
      isGoPay ? `GoPay (${GOPAY_NUMBER})` : 'QRIS Statis (Skystore, Sembako)'
    }.\n\nInvoice: ${order.invoice}\nUsername Roblox: ${order.username}${
      order.ageGroup
        ? `\nUsia Akun: ${
            order.ageGroup === '18_plus'
              ? '18+ Tahun (Langsung Masuk)'
              : 'Di Bawah 18 Tahun'
          }`
        : ''
    }\nProduk: ${order.product.name}${
      order.adminNote ? `\nCatatan: ${order.adminNote}` : ''
    }\nTotal Transfer: ${formatRupiah(order.total)}${
      proofImageName ? `\nNama file bukti: ${proofImageName}` : ''
    }\n\nMohon bantu cek dan proses pesanan saya ya!`
  );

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
                      : hasDynamicQris
                        ? 'QRIS Dinamis'
                        : 'QRIS Statis'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentStatus === 'PEMBAYARAN_BERHASIL' ? (
          /* Verified Paid State — updated only from server status */
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-400 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm relative">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black uppercase tracking-wider mb-1.5">
                <span>
                  {order.status === 'SUKSES' ? 'PESANAN SELESAI' : 'PEMBAYARAN TERKONFIRMASI'}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-900 font-display">
                {order.status === 'SUKSES'
                  ? 'Robux Telah Dikirim!'
                  : 'Pembayaran Terkonfirmasi!'}
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                Pesanan <span className="font-bold text-sky-600">{order.product.name}</span> untuk username{' '}
                <span className="font-bold text-slate-900 font-mono">@{order.username}</span>{' '}
                {order.status === 'SUKSES'
                  ? 'telah selesai dikirim oleh tim Skyblox.'
                  : 'sedang diproses oleh tim Skyblox.'}
              </p>
            </div>

            <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-4 text-left text-xs space-y-2.5 overflow-hidden">
              <div className="flex justify-between items-center py-2 px-3 bg-white rounded-xl border border-emerald-200">
                <span className="text-slate-600 font-bold">Status:</span>
                <span className="font-black text-[11px] bg-emerald-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{order.status === 'SUKSES' ? 'Selesai Terkirim' : 'Diproses'}</span>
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
                    {order.ageGroup === '18_plus'
                      ? '18+ Tahun (Langsung Masuk)'
                      : 'Di Bawah 18 Tahun (Persetujuan Ortu)'}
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
                  {isGoPay ? `GoPay (${GOPAY_NUMBER})` : 'QRIS (Skystore, Sembako)'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-sky-200/80">
                <span className="font-bold text-slate-800">Total Pembayaran</span>
                <span className="font-black text-sky-600 text-base tabular-nums">
                  {formatRupiah(order.total)}
                </span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Estimasi Robux masuk adalah <strong>1–10 Menit</strong>. Silakan cek akun Roblox kamu secara berkala!
              </span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <a
                href={`https://wa.me/${CS_WA_DIGITS}?text=${waConfirmText}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi WA CS ({CS_WA_DISPLAY})</span>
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
                    <span className="text-xs text-slate-600 font-medium">Batas Bayar:</span>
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
                  {copiedInvoice ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Total tagihan */}
            <div className="text-center p-3.5 bg-gradient-to-b from-sky-50 to-white rounded-2xl border border-sky-200 space-y-1">
              <span className="text-xs text-slate-600 font-medium">
                Nominal Pembayaran Pesanan ({order.product.name}):
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl sm:text-3xl font-black text-sky-600 font-display tabular-nums">
                  {formatRupiah(order.total)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyNominal}
                  className="p-1.5 bg-white hover:bg-sky-50 border border-sky-200 rounded-lg text-sky-600 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  {copiedNominal ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedNominal ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Masukkan nominal tepat <strong>{formatRupiah(order.total)}</strong> saat membayar.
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
                      <h4 className="font-extrabold text-sm text-slate-900 font-display">
                        Transfer Manual GoPay
                      </h4>
                      <p className="text-[10px] text-sky-700 font-medium">Nomor Akun Resmi Skyblox</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-white text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full uppercase">
                    Bebas Admin
                  </span>
                </div>

                <div className="space-y-2 p-3 bg-white border border-sky-200 rounded-xl">
                  <span className="text-[11px] text-slate-500 font-semibold block">
                    Nomor Tujuan GoPay:
                  </span>
                  <div className="flex items-center justify-between bg-sky-50/70 p-2.5 rounded-lg border border-sky-200">
                    <span className="font-mono text-lg font-black text-sky-700">{GOPAY_NUMBER}</span>
                    <button
                      type="button"
                      onClick={handleCopyGopay}
                      className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-full text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {copiedGopay ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedGopay ? 'Tersalin' : 'Salin Nomor'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* QRIS Standee Card — Exact Original Static QRIS DANA Bisnis (or Dynamic when configured) */
              <div className="relative overflow-hidden bg-white border-2 border-sky-200 rounded-2xl p-4 sm:p-5 shadow-md text-slate-900 space-y-3">
                {hasDynamicQris ? (
                  <>
                    <div className="relative z-10 flex items-center justify-between pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <div className="bg-slate-950 text-white text-[14px] font-mono font-black px-1.5 py-0.5 rounded-xs leading-none">
                          QRIS
                        </div>
                        <div className="leading-tight text-left">
                          <p className="text-[9px] font-bold text-slate-900 tracking-tight">
                            QR Code Standar
                          </p>
                          <p className="text-[9px] font-bold text-slate-900 tracking-tight">
                            Pembayaran Nasional
                          </p>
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
                    </div>

                    <div className="relative z-10 flex justify-center py-1">
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm max-w-[230px] w-full aspect-square flex items-center justify-center">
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
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-sky-100">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-sky-600" />
                        <span className="text-xs font-extrabold text-slate-900">
                          QRIS Statis DANA Bisnis
                        </span>
                      </div>
                      <span className="text-[10px] font-black text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                        RESMI
                      </span>
                    </div>

                    <div className="flex justify-center">
                      <img
                        src={staticQrisSrc}
                        alt="QRIS Skystore, Sembako (NMID: ID1026486235736)"
                        className="w-full max-w-[300px] rounded-xl border border-slate-200 shadow-sm object-contain bg-white"
                      />
                    </div>

                    <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-[11px] leading-relaxed text-center">
                      Scan QRIS asli <strong>Skystore, Sembako</strong> di atas lalu masukkan nominal{' '}
                      <strong className="text-sky-700">{formatRupiah(order.total)}</strong>. Setelah bayar, kirim bukti ke WhatsApp CS agar pesanan segera diproses.
                    </div>
                  </div>
                )}

                {/* GoPay Alternative Transfer Callout */}
                <div className="relative z-10 p-2.5 rounded-xl bg-sky-50/70 border border-sky-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-sky-700 block font-semibold">
                      Alternatif Transfer GoPay:
                    </span>
                    <span className="font-mono font-bold text-sky-900">{GOPAY_NUMBER}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyGopay}
                    className="px-2.5 py-1 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedGopay ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedGopay ? 'Tersalin' : 'Salin GoPay'}</span>
                  </button>
                </div>

                {/* Steps Icons */}
                <div className="relative z-10 pt-2 border-t border-slate-200 text-center">
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-600">
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">1. Buka E-Wallet</span>
                      <span className="text-[9px] text-slate-500">DANA / Bank / GoPay</span>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">2. Scan QR</span>
                      <span className="text-[9px] text-slate-500">Isi {formatRupiah(order.total)}</span>
                    </div>
                    <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                      <span className="block font-bold text-slate-800">3. Kirim Bukti</span>
                      <span className="text-[9px] text-slate-500">Ke WhatsApp CS</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Proof Upload Helper & Download QR */}
            <div className="space-y-2">
              {!isGoPay && (
                <button
                  type="button"
                  onClick={handleDownloadQris}
                  className="w-full py-2.5 px-3 rounded-xl border border-sky-200 hover:bg-sky-50 text-sky-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-sky-600" />
                  <span>{hasDynamicQris ? 'Unduh QRIS Dinamis' : 'Unduh Gambar QRIS'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => proofInputRef.current?.click()}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-sky-300 hover:border-sky-500 bg-white text-[11px] font-semibold text-sky-700 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-sky-600" />
                <span>
                  {proofImageName
                    ? `Catatan bukti: ${proofImageName} (kirim fotonya di WA CS)`
                    : 'Catat Nama Foto Bukti Bayar (Opsional)'}
                </span>
              </button>
              <input
                ref={proofInputRef}
                type="file"
                accept="image/*"
                onChange={handleProofChange}
                className="hidden"
              />
            </div>

            {/* Action Buttons: Konfirmasi WA CS + Read-only Cek Status */}
            <div className="pt-1 space-y-2.5">
              {order.qrisMessage && (
                <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-[11px]">
                  {order.qrisMessage}
                </div>
              )}

              {statusFeedback && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-start gap-2"
                >
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{statusFeedback}</span>
                </div>
              )}

              <a
                href={`https://wa.me/${CS_WA_DIGITS}?text=${waConfirmText}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 active:scale-98 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Konfirmasi Bayar ke WA CS</span>
              </a>

              <button
                type="button"
                onClick={handleCheckPayment}
                disabled={
                  isCheckingStatus ||
                  paymentStatus === 'KEDALUWARSA' ||
                  paymentStatus === 'GAGAL'
                }
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-sky-500/25 disabled:shadow-none active:scale-98 transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                {isCheckingStatus ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Memeriksa Status ke Server...</span>
                  </>
                ) : paymentStatus === 'KEDALUWARSA' ? (
                  <>
                    <Clock className="w-4 h-4" />
                    <span>Pembayaran Kedaluwarsa</span>
                  </>
                ) : paymentStatus === 'GAGAL' ? (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Pembayaran Gagal</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Cek Status Pembayaran</span>
                  </>
                )}
              </button>

              {paymentStatus === 'MENUNGGU_PEMBAYARAN' && (
                <p className="text-[11px] text-center text-slate-500">
                  Invoice <strong>{order.invoice}</strong> tersimpan di server. Status berubah setelah dikonfirmasi oleh Admin atau notifikasi pembayaran resmi.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
