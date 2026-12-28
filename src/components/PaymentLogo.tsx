import React from 'react';

interface PaymentLogoProps {
  type: string;
  className?: string;
}

export const PaymentLogo: React.FC<PaymentLogoProps> = ({ type, className = "h-6 w-auto" }) => {
  switch (type.toLowerCase()) {
    case 'qris':
      return (
        <div className={`flex items-center gap-1 font-black tracking-tighter text-slate-900 ${className}`}>
          <div className="bg-slate-950 text-white text-[11px] font-mono px-1 py-0.5 rounded leading-none">
            QRIS
          </div>
          <span className="text-[10px] font-bold text-red-600 tracking-tight">INDONESIA</span>
        </div>
      );

    case 'dana':
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-[#118eea] flex items-center justify-center text-white font-black text-xs shadow-sm">
            D
          </div>
          <span className="text-[#118eea] font-black text-sm tracking-tight">DANA</span>
        </div>
      );

    case 'gopay':
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-[#00aed6] flex items-center justify-center text-white font-black text-xs shadow-sm">
            <span className="w-2.5 h-2.5 border-2 border-white rounded-full"></span>
          </div>
          <span className="text-[#00aed6] font-bold text-sm tracking-tight">gopay</span>
        </div>
      );

    case 'linkaja':
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-md bg-[#e31e24] flex items-center justify-center text-white font-bold text-[10px] shadow-sm">
            LA
          </div>
          <span className="text-[#e31e24] font-bold text-xs tracking-tight">LinkAja!</span>
        </div>
      );

    case 'shopeepay':
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-md bg-[#ee4d2d] flex items-center justify-center text-white font-bold text-xs shadow-sm">
            S
          </div>
          <span className="text-[#ee4d2d] font-bold text-xs tracking-tight">ShopeePay</span>
        </div>
      );

    case 'ovo':
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-[#4c3494] flex items-center justify-center text-white font-black text-xs shadow-sm">
            O
          </div>
          <span className="text-[#4c3494] font-black text-sm tracking-widest">OVO</span>
        </div>
      );

    case 'bni':
      return (
        <div className="flex items-center gap-1 font-bold text-[#f15a24]">
          <span className="bg-[#005e6a] text-white text-[10px] px-1 py-0.5 rounded font-black">BNI</span>
          <span className="text-xs text-slate-700 font-semibold">46</span>
        </div>
      );

    case 'bri':
      return (
        <div className="flex items-center gap-1">
          <span className="text-[#00529c] font-black text-sm tracking-wider">BANK BRI</span>
        </div>
      );

    case 'bca':
      return (
        <div className="flex items-center gap-1">
          <span className="text-[#003d79] font-black text-base italic tracking-tight">BCA</span>
        </div>
      );

    case 'mandiri':
      return (
        <div className="flex items-center gap-1">
          <span className="text-[#002f6c] font-black text-sm tracking-tight">mandırı</span>
        </div>
      );

    case 'permata':
      return (
        <div className="flex items-center gap-1">
          <div className="w-3.5 h-3.5 rotate-45 bg-[#009b4d] rounded-xs" />
          <span className="text-slate-800 font-bold text-xs">Permata</span>
        </div>
      );

    case 'alfamart':
      return (
        <div className="flex items-center gap-1">
          <div className="bg-[#d01919] text-white text-[10px] font-black px-1.5 py-0.5 rounded">
            ALFA
          </div>
          <span className="text-[#00539f] font-bold text-xs">mart</span>
        </div>
      );

    case 'indomaret':
      return (
        <div className="flex items-center gap-1">
          <div className="border border-blue-600 px-1 py-0.5 rounded flex items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
          </div>
          <span className="text-[#004e9a] font-bold text-xs tracking-tight">Indomaret</span>
        </div>
      );

    default:
      return <span className="font-bold text-xs text-slate-700 uppercase">{type}</span>;
  }
};
