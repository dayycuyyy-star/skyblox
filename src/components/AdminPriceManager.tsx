import React, { useState } from 'react';
import {
  DollarSign,
  Search,
  Plus,
  Trash2,
  RotateCcw,
  Save,
  Check,
  Flame,
  Percent,
  TrendingDown,
  TrendingUp,
  Tag,
  ShieldCheck,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';
import { ProductCategory, ProductItem, ActiveGame } from '../types/store';
import { ProductCatalog, DEFAULT_CATALOG } from '../data/productCatalog';
import { formatRupiah } from '../data/robuxData';

interface AdminPriceManagerProps {
  catalog: ProductCatalog;
  onUpdateCatalog: (newCatalog: ProductCatalog) => void;
  onResetCatalog: () => void;
}

interface GameTabConfig {
  id: ProductCategory;
  label: string;
  gameName: string;
  icon: string;
  unit: string;
  color: string;
  borderColor: string;
  activeColor: string;
}

const GAME_TABS: GameTabConfig[] = [
  {
    id: 'via_username',
    label: 'Roblox (Username)',
    gameName: 'Roblox Via Username',
    icon: '🎲',
    unit: 'Robux',
    color: 'from-slate-800 to-zinc-900',
    borderColor: 'border-cyan-400/50',
    activeColor: 'bg-cyan-500 text-slate-950 font-black shadow-cyan-400/30 shadow-lg',
  },
  {
    id: 'gift_card',
    label: 'Roblox (Gift Card)',
    gameName: 'Roblox Digital Gift Card',
    icon: '💳',
    unit: 'Robux / Code',
    color: 'from-zinc-800 to-slate-900',
    borderColor: 'border-cyan-400/50',
    activeColor: 'bg-cyan-500 text-slate-950 font-black shadow-cyan-400/30 shadow-lg',
  },
];

export const AdminPriceManager: React.FC<AdminPriceManagerProps> = ({
  catalog,
  onUpdateCatalog,
  onResetCatalog,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('via_username');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Local draft state of the active category
  const [localCatalog, setLocalCatalog] = useState<ProductCatalog>(catalog);

  // Bulk adjustment state
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkType, setBulkType] = useState<'percent' | 'fixed'>('percent');
  const [bulkDirection, setBulkDirection] = useState<'increase' | 'decrease'>('decrease');
  const [bulkValue, setBulkValue] = useState<string>('5');

  // Add new item state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [newItemBasePrice, setNewItemBasePrice] = useState('');
  const [newItemOriginalPrice, setNewItemOriginalPrice] = useState('');
  const [newItemPopular, setNewItemPopular] = useState(false);
  const [newItemBonus, setNewItemBonus] = useState('');

  // Confirmation for reset
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const currentTab = GAME_TABS.find((t) => t.id === activeCategory) || GAME_TABS[0];
  const currentProducts = localCatalog[activeCategory] || [];

  // Filtered products for search
  const filteredProducts = currentProducts.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.amount.toString().includes(q) ||
      p.basePrice.toString().includes(q)
    );
  });

  // Handle single price change
  const handlePriceChange = (productId: string, field: 'basePrice' | 'originalPrice', value: number) => {
    setLocalCatalog((prev) => {
      const updatedList = (prev[activeCategory] || []).map((item) => {
        if (item.id !== productId) return item;

        const updated = { ...item, [field]: value };
        if (updated.originalPrice && updated.originalPrice > updated.basePrice) {
          updated.discountPercent = Math.round(
            ((updated.originalPrice - updated.basePrice) / updated.originalPrice) * 100
          );
        } else {
          updated.discountPercent = undefined;
        }
        return updated;
      });

      return {
        ...prev,
        [activeCategory]: updatedList,
      };
    });

    setHasUnsavedChanges(true);
  };

  // Toggle popular
  const handleTogglePopular = (productId: string) => {
    setLocalCatalog((prev) => {
      const updatedList = (prev[activeCategory] || []).map((item) =>
        item.id === productId ? { ...item, popular: !item.popular } : item
      );
      return {
        ...prev,
        [activeCategory]: updatedList,
      };
    });
    setHasUnsavedChanges(true);
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    if (!window.confirm(`Hapus produk ini dari daftar ${currentTab.label}?`)) return;

    setLocalCatalog((prev) => {
      const updatedList = (prev[activeCategory] || []).filter((item) => item.id !== productId);
      return {
        ...prev,
        [activeCategory]: updatedList,
      };
    });
    setHasUnsavedChanges(true);
    triggerToast('Produk berhasil dihapus.');
  };

  // Add new product
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(newItemAmount, 10) || 0;
    const basePriceNum = parseInt(newItemBasePrice, 10) || 0;
    const originalPriceNum = newItemOriginalPrice ? parseInt(newItemOriginalPrice, 10) : undefined;

    if (!newItemName.trim() || basePriceNum <= 0) {
      alert('Mohon isi nama produk dan harga jual dengan benar.');
      return;
    }

    const generatedId = `${activeCategory.slice(0, 3)}-${Date.now().toString().slice(-5)}`;
    let discountPercent: number | undefined;
    if (originalPriceNum && originalPriceNum > basePriceNum) {
      discountPercent = Math.round(((originalPriceNum - basePriceNum) / originalPriceNum) * 100);
    }

    const newProd: ProductItem = {
      id: generatedId,
      name: newItemName.trim(),
      amount: amountNum,
      basePrice: basePriceNum,
      originalPrice: originalPriceNum,
      discountPercent,
      category: activeCategory,
      popular: newItemPopular,
      bonus: newItemBonus.trim() || undefined,
    };

    setLocalCatalog((prev) => ({
      ...prev,
      [activeCategory]: [...(prev[activeCategory] || []), newProd],
    }));

    setHasUnsavedChanges(true);
    setIsAddModalOpen(false);
    setNewItemName('');
    setNewItemAmount('');
    setNewItemBasePrice('');
    setNewItemOriginalPrice('');
    setNewItemPopular(false);
    setNewItemBonus('');
    triggerToast(`Produk baru "${newProd.name}" berhasil ditambahkan.`);
  };

  // Apply bulk adjustment
  const handleApplyBulk = () => {
    const val = parseFloat(bulkValue);
    if (isNaN(val) || val <= 0) {
      alert('Masukkan nilai penyesuaian yang valid.');
      return;
    }

    setLocalCatalog((prev) => {
      const updatedList = (prev[activeCategory] || []).map((item) => {
        let newPrice = item.basePrice;
        if (bulkType === 'percent') {
          const delta = Math.round((item.basePrice * val) / 100);
          newPrice = bulkDirection === 'increase' ? item.basePrice + delta : item.basePrice - delta;
        } else {
          newPrice = bulkDirection === 'increase' ? item.basePrice + val : item.basePrice - val;
        }

        // Prevent negative or zero prices
        newPrice = Math.max(100, Math.round(newPrice));

        let discountPercent = item.discountPercent;
        if (item.originalPrice && item.originalPrice > newPrice) {
          discountPercent = Math.round(((item.originalPrice - newPrice) / item.originalPrice) * 100);
        }

        return {
          ...item,
          basePrice: newPrice,
          discountPercent,
        };
      });

      return {
        ...prev,
        [activeCategory]: updatedList,
      };
    });

    setHasUnsavedChanges(true);
    setIsBulkOpen(false);
    triggerToast(
      `Semua harga ${currentTab.label} berhasil diubah ${bulkDirection === 'increase' ? '+' : '-'}${bulkValue}${
        bulkType === 'percent' ? '%' : ' Rupiah'
      }!`
    );
  };

  // Save changes to parent & storage
  const handleSaveAllChanges = () => {
    onUpdateCatalog(localCatalog);
    setHasUnsavedChanges(false);
    triggerToast('✅ Semua harga berhasil disimpan dan langsung aktif di toko!');
  };

  // Reset to default
  const handleConfirmReset = () => {
    onResetCatalog();
    setLocalCatalog(DEFAULT_CATALOG);
    setHasUnsavedChanges(false);
    setShowResetConfirm(false);
    triggerToast('🔄 Semua harga telah dikembalikan ke harga default resmi.');
  };

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => {
      setSaveToast(null);
    }, 3500);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {saveToast && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-xl bg-cyan-950 border border-cyan-400 text-cyan-200 shadow-[0_0_30px_rgba(6,182,212,0.6)] flex items-center gap-3 animate-fade-in text-xs sm:text-sm font-bold">
          <Check className="w-5 h-5 text-cyan-400 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Header & Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#091534] border border-cyan-500/40 relative overflow-hidden shadow-xl shadow-cyan-950/40">
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 text-[10px] font-black uppercase tracking-wider">
              ADMIN ONLY
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Akses Super Admin Terverifikasi</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-display text-white flex items-center gap-2">
            <span>⚙️ Pengaturan Harga Robux &amp; Gift Card</span>
          </h2>
          <p className="text-xs text-cyan-200/80 max-w-xl">
            Ubah harga jual, harga promo/coret, tag favorit, atau tambah nominal baru. Harga yang diubah di sini langsung otomatis berlaku pada toko, kalkulasi pesanan, dan checkout pembeli.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Kembalikan semua harga ke default"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAllChanges}
            disabled={!hasUnsavedChanges}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              hasUnsavedChanges
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.5)] animate-pulse'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>{hasUnsavedChanges ? 'Simpan Perubahan' : 'Tersimpan'}</span>
          </button>
        </div>
      </div>

      {/* Game Tabs (Mobile Legends, Roblox, Free Fire, eFootball, dll) */}
      <div className="overflow-x-auto pb-2 scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {GAME_TABS.map((tab) => {
            const count = (localCatalog[tab.id] || []).length;
            const isActive = activeCategory === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.id);
                  setSearchQuery('');
                }}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer border ${
                  isActive
                    ? `${tab.activeColor} border-white/30`
                    : 'bg-[#091534]/80 text-slate-300 border-cyan-900/40 hover:border-cyan-400/60 hover:text-white'
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-black/30 text-white' : 'bg-cyan-950 text-cyan-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Bar (Search, Bulk Price Adjust, Add New Product) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#091534]/70 p-3.5 rounded-xl border border-cyan-500/30">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder={`Cari nominal ${currentTab.label}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#020617] border border-cyan-900 focus:border-cyan-400 rounded-lg text-xs text-white placeholder-slate-500 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2">
          {/* Bulk Price Adjust */}
          <button
            type="button"
            onClick={() => setIsBulkOpen(!isBulkOpen)}
            className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#040e29] hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ubah Massal ({currentTab.label})</span>
          </button>

          {/* Add Item */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 rounded-lg text-xs font-black bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Tambah Nominal Baru</span>
          </button>
        </div>
      </div>

      {/* Bulk Adjust Drawer/Panel if opened */}
      {isBulkOpen && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-[#081a3d] via-[#05112e] to-[#081a3d] border-2 border-cyan-400/60 space-y-3 animate-fade-in shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h4 className="font-bold text-xs text-white uppercase tracking-wider">
                Ubah Harga Massal untuk Seluruh {currentTab.gameName}
              </h4>
            </div>
            <button
              onClick={() => setIsBulkOpen(false)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              Tutup ✕
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            {/* Direction */}
            <div>
              <label className="text-[10px] text-cyan-300 font-bold block mb-1">Arah Penyesuaian</label>
              <select
                value={bulkDirection}
                onChange={(e) => setBulkDirection(e.target.value as any)}
                className="w-full bg-[#020617] border border-cyan-500/40 rounded-lg p-2 text-xs text-white font-bold outline-none"
              >
                <option value="decrease">🔻 Diskon / Turunkan Harga</option>
                <option value="increase">🔺 Naikkan Harga</option>
              </select>
            </div>

            {/* Type */}
            <div>
              <label className="text-[10px] text-cyan-300 font-bold block mb-1">Tipe Penyesuaian</label>
              <select
                value={bulkType}
                onChange={(e) => setBulkType(e.target.value as any)}
                className="w-full bg-[#020617] border border-cyan-500/40 rounded-lg p-2 text-xs text-white font-bold outline-none"
              >
                <option value="percent">Persentase (%)</option>
                <option value="fixed">Nominal Tetap (Rp)</option>
              </select>
            </div>

            {/* Value */}
            <div>
              <label className="text-[10px] text-cyan-300 font-bold block mb-1">
                Besaran {bulkType === 'percent' ? '(%)' : '(Rupiah)'}
              </label>
              <input
                type="number"
                min="1"
                step={bulkType === 'percent' ? '1' : '500'}
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                className="w-full bg-[#020617] border border-cyan-500/40 rounded-lg p-2 text-xs text-white font-mono font-bold outline-none"
                placeholder={bulkType === 'percent' ? 'Contoh: 10' : 'Contoh: 1000'}
              />
            </div>

            {/* Apply Button */}
            <div className="pt-4 sm:pt-4">
              <button
                type="button"
                onClick={handleApplyBulk}
                className="w-full py-2 px-3 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Terapkan Massal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Table / Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span>Menampilkan {filteredProducts.length} dari total {currentProducts.length} nominal produk</span>
          <span className="text-[11px] text-cyan-400 font-medium flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            <span>Ketik nominal baru di kolom Harga Jual, lalu tekan Simpan.</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredProducts.map((item) => {
            const hasDiscount = Boolean(item.originalPrice && item.originalPrice > item.basePrice);

            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-[#091534]/90 border border-cyan-900/60 hover:border-cyan-500/50 transition-all duration-200 space-y-3 relative group"
              >
                {/* Top Info */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{currentTab.icon}</span>
                      <h4 className="font-bold text-sm text-white font-display">{item.name}</h4>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="font-mono bg-[#03091e] px-1.5 py-0.5 rounded border border-cyan-950 text-cyan-400">
                        ID: {item.id}
                      </span>
                      <span>•</span>
                      <span>Nominal: {item.amount.toLocaleString('id-ID')} {currentTab.unit}</span>
                      {item.bonus && (
                        <>
                          <span>•</span>
                          <span className="text-amber-400 font-semibold">{item.bonus}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions: Popular toggle & delete */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePopular(item.id)}
                      className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all cursor-pointer ${
                        item.popular
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                          : 'bg-[#03091e] border-slate-700 text-slate-500 hover:text-slate-300'
                      }`}
                      title={item.popular ? 'Batalkan status Favorit' : 'Jadikan Favorit/Populer'}
                    >
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span className="text-[10px] font-bold hidden sm:inline">
                        {item.popular ? 'Favorit' : 'Biasa'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(item.id)}
                      className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-800/40 text-red-400 hover:text-red-200 transition-colors cursor-pointer"
                      title="Hapus nominal ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Price Edit Inputs */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-cyan-900/40">
                  {/* Harga Jual */}
                  <div>
                    <label className="text-[10px] font-black text-cyan-300 uppercase tracking-wider block mb-1">
                      Harga Jual (Rp)
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-cyan-500">
                        Rp
                      </span>
                      <input
                        type="number"
                        min="100"
                        step="100"
                        value={item.basePrice}
                        onChange={(e) =>
                          handlePriceChange(item.id, 'basePrice', parseInt(e.target.value, 10) || 0)
                        }
                        className="w-full pl-8 pr-2.5 py-1.5 bg-[#020617] border border-cyan-500/50 focus:border-cyan-300 rounded-lg text-xs font-mono font-black text-cyan-200 outline-none transition-colors"
                      />
                    </div>
                    <span className="text-[10px] text-cyan-400/80 font-mono block mt-0.5">
                      {formatRupiah(item.basePrice)}
                    </span>
                  </div>

                  {/* Harga Coret / Normal */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Harga Coret (Opsional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                        Rp
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={item.originalPrice || ''}
                        placeholder="Tidak ada"
                        onChange={(e) =>
                          handlePriceChange(
                            item.id,
                            'originalPrice',
                            e.target.value ? parseInt(e.target.value, 10) : 0
                          )
                        }
                        className="w-full pl-8 pr-2.5 py-1.5 bg-[#020617] border border-slate-700 focus:border-cyan-400 rounded-lg text-xs font-mono font-bold text-slate-300 outline-none transition-colors"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] mt-0.5">
                      <span className="text-slate-500 font-mono">
                        {item.originalPrice ? formatRupiah(item.originalPrice) : '-'}
                      </span>
                      {hasDiscount && (
                        <span className="text-emerald-400 font-bold">
                          Diskon {item.discountPercent}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-[#091534]/40 border border-dashed border-cyan-900 text-slate-400 space-y-2">
            <p className="text-sm font-bold">Tidak ada produk yang cocok dengan pencarian "{searchQuery}"</p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-cyan-400 font-bold hover:underline cursor-pointer"
            >
              Bersihkan Pencarian
            </button>
          </div>
        )}
      </div>

      {/* Floating Save Reminder if unsaved changes exist */}
      {hasUnsavedChanges && (
        <div className="sticky bottom-6 z-40 p-4 rounded-2xl bg-gradient-to-r from-cyan-950 via-[#03091e] to-cyan-950 border-2 border-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.8)] flex flex-col sm:flex-row items-center justify-between gap-3 animate-bounce-subtle">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <div className="w-8 h-8 rounded-full bg-cyan-400 text-slate-950 font-black flex items-center justify-center shrink-0">
              !
            </div>
            <div>
              <h5 className="font-bold text-xs text-white">Ada Perubahan Harga yang Belum Disimpan!</h5>
              <p className="text-[11px] text-cyan-300/80">
                Klik tombol di bawah ini agar harga baru langsung berlaku untuk pembeli toko.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSaveAllChanges}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-400/50 cursor-pointer active:scale-95 transition-all"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Simpan Sekarang &gt;&gt;</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal: Tambah Produk Baru */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#050f26] border-2 border-cyan-400 rounded-2xl p-5 shadow-[0_0_40px_rgba(6,182,212,0.5)] space-y-4 animate-scale-up text-white">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/30">
              <div className="flex items-center gap-2">
                <span className="text-xl">{currentTab.icon}</span>
                <h3 className="font-display font-black text-sm uppercase tracking-wider text-cyan-200">
                  Tambah Nominal {currentTab.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1">
                  Nama Nominal / Paket <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 1500 Diamonds (1350 + 150 Bonus)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#020617] border border-cyan-900 focus:border-cyan-400 outline-none text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">
                    Jumlah {currentTab.unit} <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Contoh: 1500"
                    value={newItemAmount}
                    onChange={(e) => setNewItemAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#020617] border border-cyan-900 focus:border-cyan-400 outline-none text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-cyan-300 block mb-1">
                    Harga Jual (Rp) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    step="100"
                    placeholder="Contoh: 195000"
                    value={newItemBasePrice}
                    onChange={(e) => setNewItemBasePrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#020617] border border-cyan-500/50 focus:border-cyan-400 outline-none text-cyan-200 font-mono font-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">
                    Harga Coret (Rp Normal)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="Contoh: 250000"
                    value={newItemOriginalPrice}
                    onChange={(e) => setNewItemOriginalPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#020617] border border-cyan-900 focus:border-cyan-400 outline-none text-slate-300 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">
                    Badge Bonus (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: +10% Bonus"
                    value={newItemBonus}
                    onChange={(e) => setNewItemBonus(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#020617] border border-cyan-900 focus:border-cyan-400 outline-none text-slate-300 font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="new-item-popular"
                  checked={newItemPopular}
                  onChange={(e) => setNewItemPopular(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 bg-[#020617] border-cyan-700"
                />
                <label htmlFor="new-item-popular" className="font-bold text-amber-300 flex items-center gap-1 cursor-pointer">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>Tandai sebagai Favorit / Populer</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-cyan-900/50">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 font-black flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.5)] cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Tambahkan Produk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Konfirmasi Reset Default */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#050f26] border-2 border-red-500/80 rounded-2xl p-5 shadow-[0_0_40px_rgba(239,68,68,0.4)] space-y-4 animate-scale-up text-white text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/40">
              <RotateCcw className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-base text-white">Reset Semua Harga ke Default?</h3>
              <p className="text-xs text-slate-300">
                Tindakan ini akan mengembalikan semua harga Robux &amp; Gift Card Roblox ke harga awal resmi. Perubahan kustom Anda akan dihapus.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer shadow-lg shadow-red-600/30"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
