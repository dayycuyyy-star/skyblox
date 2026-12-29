import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Gift, Trophy, X } from 'lucide-react';

// Target: 23 Januari 2027 23:59:59 WIB (UTC+7)
const EVENT_END_TIME = new Date('2027-01-23T23:59:59+07:00').getTime();

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ended: boolean;
}

function getCountdown(): CountdownState {
  const diff = EVENT_END_TIME - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, ended: false };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

const WINNERS = [
  {
    rank: 'Juara 1',
    prize: '25.000 Robux',
    circleBg: 'bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-white shadow-amber-300/60',
    num: '1',
  },
  {
    rank: 'Juara 2',
    prize: '15.000 Robux',
    circleBg: 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400 text-white shadow-slate-300/60',
    num: '2',
  },
  {
    rank: 'Juara 3',
    prize: '10.000 Robux',
    circleBg: 'bg-gradient-to-br from-amber-600 via-orange-700 to-amber-800 text-white shadow-amber-700/40',
    num: '3',
  },
];

const STEPS = [
  'Top up Robux di Skyblox seperti biasa.',
  'Rekam video kamu selama proses top up. Wajah dan ekspresi kamu wajib terlihat jelas.',
  'Tunjukkan momen sebelum dan sesudah Robux masuk ke akun Roblox kamu.',
  'Upload videonya ke TikTok kamu dan wajib tag akun TikTok Skyblox.',
];

interface SkybloxEventCardProps {
  onTopUp?: () => void;
  showClose?: boolean;
  onClose?: () => void;
}

export const SkybloxEventCard: React.FC<SkybloxEventCardProps> = ({
  onTopUp,
  showClose = false,
  onClose,
}) => {
  const [countdown, setCountdown] = useState<CountdownState>(getCountdown);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const timerTiles = [
    { label: 'HARI', value: pad2(countdown.days) },
    { label: 'JAM', value: pad2(countdown.hours) },
    { label: 'MENIT', value: pad2(countdown.minutes) },
    { label: 'DETIK', value: pad2(countdown.seconds) },
  ];

  return (
    <div className="bg-white rounded-[2rem] border-2 border-sky-100 shadow-[0_20px_50px_-20px_rgba(2,132,199,0.25)] p-5 sm:p-7 space-y-5 relative overflow-hidden">
      {/* Soft top sky glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-sky-100/70 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-blue-100/60 blur-3xl pointer-events-none" />

      {/* Header Row */}
      <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-sky-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-200 border border-amber-300/70 flex items-center justify-center shadow-xs shrink-0">
            <Gift className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-sky-700 leading-tight font-display">
              Hadiah Event Skyblox
            </h3>
            <p className="text-xs font-medium text-slate-500">Event Desember 2026</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`px-3.5 py-1 rounded-full text-xs font-bold border ${
              countdown.ended
                ? 'bg-slate-100 text-slate-500 border-slate-200'
                : 'bg-sky-50 text-sky-700 border-sky-200'
            }`}
          >
            {countdown.ended ? 'Berakhir' : 'Berlangsung'}
          </span>

          {showClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-sky-600 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Tutup event"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Total Prize Banner */}
      <div className="relative z-10 rounded-3xl bg-gradient-to-r from-sky-500 via-blue-600 to-sky-600 p-6 sm:p-7 text-white shadow-lg shadow-sky-500/25 overflow-hidden">
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/15 blur-xl pointer-events-none" />
        <div className="absolute -left-8 -bottom-10 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-sky-100">
          Total Hadiah
        </p>
        <p className="text-3xl sm:text-5xl font-black font-display tracking-tight mt-1 tabular-nums">
          50.000 Robux
        </p>
      </div>

      {/* Winners Breakdown */}
      <div className="relative z-10 rounded-3xl border border-sky-100 bg-white divide-y divide-sky-100/80 overflow-hidden shadow-xs">
        {WINNERS.map((winner) => (
          <div
            key={winner.rank}
            className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-sky-50/40 transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-sm shrink-0 ${winner.circleBg}`}
              >
                <Trophy className="w-5 h-5" />
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white text-slate-800 text-[9px] font-black flex items-center justify-center border border-slate-200">
                  {winner.num}
                </span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-slate-900">
                {winner.rank}
              </span>
            </div>

            <span className="text-sm sm:text-base font-black text-sky-600 tabular-nums">
              {winner.prize}
            </span>
          </div>
        ))}
      </div>

      {/* Period */}
      <div className="relative z-10 flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 px-1">
        <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
        <span>Periode 24 Desember 2026 – 23 Januari 2027</span>
      </div>

      {/* Countdown Box */}
      <div className="relative z-10 rounded-3xl border border-sky-100 bg-sky-50/50 p-4 sm:p-5 text-center space-y-3.5">
        <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.14em] text-sky-700">
          {countdown.ended ? 'Event Telah Berakhir' : 'Event Berakhir Dalam'}
        </p>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {timerTiles.map((tile) => (
            <div
              key={tile.label}
              className="rounded-2xl bg-white border border-sky-100 py-3 px-2 shadow-xs"
            >
              <div className="text-xl sm:text-3xl font-black text-slate-900 font-display tabular-nums leading-none">
                {tile.value}
              </div>
              <div className="text-[9px] sm:text-[10px] font-bold tracking-wider text-slate-500 uppercase mt-1.5">
                {tile.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How To Join */}
      <div className="relative z-10 rounded-3xl border border-sky-100 bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
        <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.14em] text-sky-700">
          Cara Ikut
        </p>

        <ol className="space-y-3">
          {STEPS.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full border-2 border-sky-400 bg-sky-50 text-sky-700 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Optional CTA */}
      {onTopUp && (
        <button
          type="button"
          onClick={onTopUp}
          className="relative z-10 w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-sm shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <span>Top Up Robux &amp; Ikut Event</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

interface SkybloxEventModalProps {
  onClose: () => void;
  onTopUp: () => void;
}

export const SkybloxEventModal: React.FC<SkybloxEventModalProps> = ({
  onClose,
  onTopUp,
}) => {
  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg my-auto max-h-[92vh] overflow-y-auto rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <SkybloxEventCard
          showClose
          onClose={onClose}
          onTopUp={() => {
            onClose();
            onTopUp();
          }}
        />
      </div>
    </div>
  );
};
