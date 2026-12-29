import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HomeBeranda } from './components/HomeBeranda';
import { RobloxHeader } from './components/RobloxHeader';
import { ProductSelector } from './components/ProductSelector';
import { AccountDataSection } from './components/AccountDataSection';
import { ContactSection } from './components/ContactSection';
import { PaymentSection } from './components/PaymentSection';
import { OrderSummaryCard } from './components/OrderSummaryCard';
import { BottomBar } from './components/BottomBar';
import { Footer } from './components/Footer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { LoginModal } from './components/LoginModal';
import { RecentOrdersToast } from './components/RecentOrdersToast';
import { FloatingCustomerService } from './components/FloatingCustomerService';
import { SnowEffect } from './components/SnowEffect';
import { SkybloxEventModal } from './components/SkybloxEventCard';
import { BackToTopButton, ScrollReveal } from './components/InteractiveEffects';
import { installGlobalClickSound } from './lib/clickSound';
import {
  VIA_USERNAME_PRODUCTS,
  PAYMENT_GROUPS,
} from './data/robuxData';
import {
  loadProductCatalog,
  saveProductCatalog,
  resetProductCatalog,
  ProductCatalog,
} from './data/productCatalog';
import {
  AgeGroup,
  ProductItem,
  PaymentMethod,
  OrderRecord,
  UserProfile,
  ActiveGame,
  ProductCategory,
  RobloxProfileInfo,
  RobloxLookupStatus,
} from './types/store';
import { AdminBuyersDashboard } from './components/AdminBuyersDashboard';

export default function App() {
  // Global click sound for all menus, buttons, tabs, and links
  useEffect(() => installGlobalClickSound(), []);

  // Product Catalog (with persistent custom admin prices)
  const [productCatalog, setProductCatalog] = useState<ProductCatalog>(loadProductCatalog);

  // View mode: 'home' | 'store' | 'admin'
  const [currentView, setCurrentView] = useState<'home' | 'store' | 'admin'>('home');

  // Exclusively Roblox
  const activeGame: ActiveGame = 'roblox';

  // Category selection: 'via_username' | 'gift_card'
  const [category, setCategory] = useState<ProductCategory>('via_username');

  // Form states
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(() => {
    const list = loadProductCatalog().via_username;
    return list.find((p) => p.id === 'rbx-1000') || list[0] || VIA_USERNAME_PRODUCTS[0];
  });
  const [username, setUsername] = useState<string>('');
  const [robloxProfile, setRobloxProfile] = useState<RobloxProfileInfo | null>(null);
  const [robloxLookupStatus, setRobloxLookupStatus] = useState<RobloxLookupStatus>('idle');
  const [twoFactorConfirmed, setTwoFactorConfirmed] = useState<boolean>(false);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18_plus');
  const [adminNote, setAdminNote] = useState<string>('');
  const [whatsapp, setWhatsapp] = useState<string>('');

  const handleRobloxProfileChange = useCallback(
    (profile: RobloxProfileInfo | null, status: RobloxLookupStatus) => {
      setRobloxProfile(profile);
      setRobloxLookupStatus(status);
    },
    []
  );
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(
    PAYMENT_GROUPS[0].items[0]
  );

  // User auth state
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('jeystore_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      isLoggedIn: false,
      name: '',
      phone: '',
      points: 5000,
    };
  });

  // Orders history (Roblox only)
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    const saved = localStorage.getItem('jeystore_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as OrderRecord[];
        const robloxOnly = parsed.filter((o) => !o.game || o.game === 'roblox');
        if (robloxOnly.length > 0) return robloxOnly;
      } catch {
        // fallback
      }
    }
    return [
      {
        invoice: 'JEY-RBX-86431',
        createdAt: 'Hari ini, 19:40 WIB',
        username: 'Reforwork',
        whatsapp: '083831606432',
        product:
          loadProductCatalog().via_username.find((p) => p.id === 'rbx-1000') ||
          VIA_USERNAME_PRODUCTS[1] ||
          VIA_USERNAME_PRODUCTS[0],
        payment: PAYMENT_GROUPS[0].items[0],
        subtotal: 110000,
        fee: 0,
        total: 110000,
        status: 'SUKSES',
        expiresAt: Date.now() + 900000,
        game: 'roblox',
        ageGroup: '18_plus',
        twoFactorConfirmed: true,
      },
      {
        invoice: 'JEY-RBX-74129',
        createdAt: 'Hari ini, 20:10 WIB',
        username: 'ecayeo4',
        whatsapp: '082199001122',
        product:
          loadProductCatalog().via_username.find((p) => p.id === 'rbx-300') ||
          VIA_USERNAME_PRODUCTS[0],
        payment: PAYMENT_GROUPS[0].items[0],
        subtotal: 35000,
        fee: 0,
        total: 35000,
        status: 'PROSES',
        expiresAt: Date.now() + 900000,
        game: 'roblox',
        ageGroup: '18_plus',
        twoFactorConfirmed: true,
      },
    ];
  });

  // Admin order actions
  const handleUpdateOrderStatus = (invoice: string, newStatus: OrderRecord['status']) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.invoice === invoice ? { ...o, status: newStatus } : o));
      localStorage.setItem('jeystore_orders', JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteOrder = (invoice: string) => {
    setOrders((prev) => {
      const filtered = prev.filter((o) => o.invoice !== invoice);
      localStorage.setItem('jeystore_orders', JSON.stringify(filtered));
      return filtered;
    });
  };

  // Catalog update & reset handlers (Admin Only)
  const handleUpdateCatalog = (newCatalog: ProductCatalog) => {
    setProductCatalog(newCatalog);
    saveProductCatalog(newCatalog);
    if (selectedProduct) {
      const allCurrent = Object.values(newCatalog).flat();
      const updated = allCurrent.find((p) => p.id === selectedProduct.id);
      if (updated) {
        setSelectedProduct(updated);
      }
    }
  };

  const handleResetCatalog = () => {
    const defaultCat = resetProductCatalog();
    setProductCatalog(defaultCat);
    if (selectedProduct) {
      const allCurrent = Object.values(defaultCat).flat();
      const updated = allCurrent.find((p) => p.id === selectedProduct.id);
      if (updated) {
        setSelectedProduct(updated);
      }
    }
  };

  // Modals
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isEventOpen, setIsEventOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Automatically select default payment when product is chosen
  const handleSelectProduct = (product: ProductItem) => {
    setSelectedProduct(product);
    if (!selectedPayment) {
      setSelectedPayment(PAYMENT_GROUPS[0].items[0]);
    }
    setValidationError(null);
  };

  // Switch Roblox category (with optional target product ID)
  const handleSelectCategory = (cat: ProductCategory, productId?: string) => {
    const nextCat: ProductCategory = cat === 'gift_card' ? 'gift_card' : 'via_username';
    setCategory(nextCat);
    if (nextCat === 'via_username') {
      const list = productCatalog.via_username;
      const target = productId ? list.find((p) => p.id === productId) : undefined;
      setSelectedProduct(target || list.find((p) => p.id === 'rbx-1000') || list[0] || null);
    } else {
      const list = productCatalog.gift_card;
      const target = productId ? list.find((p) => p.id === productId) : undefined;
      setSelectedProduct(target || list[0] || null);
    }
    setValidationError(null);
  };

  // Keep game selection locked to Roblox
  const handleSelectGame = (_game: ActiveGame) => {
    setValidationError(null);
  };

  // Price calculations
  const currentPayment = selectedPayment || PAYMENT_GROUPS[0].items[0];
  const subtotal = selectedProduct ? selectedProduct.basePrice : 0;
  const fee = selectedProduct
    ? currentPayment.feeFixed + Math.round((subtotal * currentPayment.feePercent) / 100)
    : 0;
  const totalPrice = subtotal + fee;

  const isViaUsername = category === 'via_username';
  const canCheckout = Boolean(
    selectedProduct &&
      whatsapp.trim().length >= 8 &&
      (!isViaUsername ||
        (username.trim().length >= 3 &&
          robloxLookupStatus !== 'not_found' &&
          robloxLookupStatus !== 'invalid' &&
          twoFactorConfirmed))
  );

  // Handlers for modal checkout (server-authoritative order creation)
  const handlePayNow = async () => {
    if (!selectedProduct) {
      setValidationError('Pilih nominal Robux atau Gift Card terlebih dahulu');
      window.scrollTo({ top: 100, behavior: 'smooth' });
      return;
    }

    if (isViaUsername) {
      if (!username || username.trim().length < 3) {
        setValidationError('Username Roblox minimal 3 karakter.');
        const el = document.getElementById('roblox-username');
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      if (robloxLookupStatus === 'not_found') {
        setValidationError('Username Roblox not found. Pastikan username sudah benar.');
        const el = document.getElementById('roblox-username');
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      if (!twoFactorConfirmed) {
        setValidationError(
          'Mohon centang konfirmasi bahwa fitur 2-Step Verification: Email (Secure) telah aktif pada akun Roblox penerima.'
        );
        const el = document.getElementById('confirm-2sv');
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    if (!whatsapp || whatsapp.trim().length < 8) {
      setValidationError('Silakan masukkan nomor WhatsApp aktif kamu');
      const el = document.getElementById('whatsapp-number');
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const chosenPayment = selectedPayment || PAYMENT_GROUPS[0].items[0];
    if (!selectedPayment) {
      setSelectedPayment(chosenPayment);
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          paymentMethodId: chosenPayment.id === 'gopay' ? 'gopay' : 'qris',
          username: username.trim() || 'GiftCard-Buyer',
          whatsapp: whatsapp.trim(),
          ageGroup: isViaUsername ? ageGroup : undefined,
          adminNote: adminNote.trim() || undefined,
          twoFactorConfirmed: isViaUsername ? twoFactorConfirmed : undefined,
        }),
      });

      const data = (await response.json()) as {
        order?: {
          invoice: string;
          createdAt: string;
          expiresAt: number;
          subtotal: number;
          fee: number;
          total: number;
          status: OrderRecord['status'];
          paymentStatus: OrderRecord['paymentStatus'];
          danaMode: OrderRecord['danaMode'];
          danaReferenceNo?: string;
          qrContent?: string | null;
          paidAt?: string;
        };
        qrisMessage?: string | null;
        error?: string;
      };

      if (!response.ok || !data.order) {
        setValidationError(data.error || 'Gagal membuat pesanan di server. Silakan coba lagi.');
        return;
      }

      const newOrder: OrderRecord = {
        invoice: data.order.invoice,
        createdAt: data.order.createdAt,
        username: username.trim() || 'GiftCard-Buyer',
        whatsapp: whatsapp.trim(),
        product: selectedProduct,
        payment: chosenPayment,
        subtotal: data.order.subtotal,
        fee: data.order.fee,
        total: data.order.total,
        status: data.order.status,
        paymentStatus: data.order.paymentStatus,
        danaMode: data.order.danaMode,
        danaReferenceNo: data.order.danaReferenceNo,
        qrContent: data.order.qrContent,
        qrisMessage: data.qrisMessage,
        paidAt: data.order.paidAt,
        expiresAt: data.order.expiresAt,
        game: 'roblox',
        ageGroup: isViaUsername ? ageGroup : undefined,
        adminNote: adminNote.trim() || undefined,
        twoFactorConfirmed: isViaUsername ? twoFactorConfirmed : undefined,
      };

      setActiveOrder(newOrder);
      setIsCheckoutOpen(true);
      setValidationError(null);

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        localStorage.setItem('jeystore_orders', JSON.stringify(next));
        return next;
      });
    } catch {
      setValidationError('Gagal menghubungi server pembayaran. Periksa koneksi lalu coba lagi.');
    }
  };

  const handleOrderCompleted = (completedOrder: OrderRecord) => {
    setActiveOrder(completedOrder);
    setOrders((prev) => {
      const updated = prev.map((ord) =>
        ord.invoice === completedOrder.invoice ? completedOrder : ord
      );
      localStorage.setItem('jeystore_orders', JSON.stringify(updated));
      return updated;
    });
  };

  // Hydrate server-verified Google / Discord OAuth session (no tokens in localStorage)
  const syncOAuthUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        user?: {
          provider: 'google' | 'discord';
          name: string;
          email?: string;
          avatar?: string;
        } | null;
      };
      if (data.user) {
        setUser({
          isLoggedIn: true,
          name: data.user.name,
          phone: '',
          email: data.user.email,
          avatar: data.user.avatar,
          provider: data.user.provider,
          points: 12500,
        });
      }
    } catch {
      // Ignore when offline or backend unreachable
    }
  }, []);

  useEffect(() => {
    syncOAuthUser();
  }, [syncOAuthUser]);

  const handleLogin = (name: string, phone: string) => {
    const updatedUser: UserProfile = {
      isLoggedIn: true,
      name,
      phone,
      provider: 'whatsapp',
      points: 12500,
    };
    setUser(updatedUser);
    localStorage.setItem('jeystore_user', JSON.stringify(updatedUser));
  };

  const handleLogout = async () => {
    if (user.provider === 'google' || user.provider === 'discord') {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
      } catch {
        // Proceed clearing local UI state
      }
    }
    const defaultUser: UserProfile = {
      isLoggedIn: false,
      name: '',
      phone: '',
      points: 0,
    };
    setUser(defaultUser);
    localStorage.removeItem('jeystore_user');
  };

  const activeProducts =
    category === 'via_username' ? productCatalog.via_username : productCatalog.gift_card;

  // View: Admin Dashboard
  if (currentView === 'admin') {
    return (
      <AdminBuyersDashboard
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onBackToStore={() => setCurrentView('store')}
        catalog={productCatalog}
        onUpdateCatalog={handleUpdateCatalog}
        onResetCatalog={handleResetCatalog}
      />
    );
  }

  // View: Beranda (Home - Biru Putih with Falling Snow)
  if (currentView === 'home') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#e8f4ff] via-[#f8fcff] to-[#e0f2fe] text-slate-900 selection:bg-sky-600 selection:text-white relative">
        <SnowEffect />
        <Navbar
          user={user}
          ordersCount={orders.length}
          currentView="home"
          onGoHome={() => {
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTopUp={(cat) => {
            if (cat) handleSelectCategory(cat);
            setCurrentView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenLogin={() => setIsLoginOpen(true)}
          onOpenTracker={() => setIsTrackerOpen(true)}
          onOpenAdmin={() => setCurrentView('admin')}
          onOpenEvent={() => setIsEventOpen(true)}
        />

        <main className="flex-1">
          <HomeBeranda
            onSelectGame={(game) => {
              handleSelectGame(game);
              setCurrentView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={(cat, productId) => {
              handleSelectCategory(cat, productId);
              setCurrentView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGameTopUp={() => {
              handleSelectCategory('via_username');
              setCurrentView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTracker={() => setIsTrackerOpen(true)}
            catalog={productCatalog}
          />
        </main>

        <Footer onOpenAdmin={() => setCurrentView('admin')} />
        <RecentOrdersToast />
        <BackToTopButton />
        <FloatingCustomerService />

        {isTrackerOpen && (
          <OrderTrackerModal
            orders={orders}
            onClose={() => setIsTrackerOpen(false)}
            onSelectOrder={(ord) => {
              setActiveOrder(ord);
              setIsTrackerOpen(false);
              setIsCheckoutOpen(true);
            }}
          />
        )}

        {isLoginOpen && (
          <LoginModal
            user={user}
            onClose={() => setIsLoginOpen(false)}
            onLogin={handleLogin}
            onOAuthConnected={syncOAuthUser}
            onLogout={handleLogout}
          />
        )}

        {isEventOpen && (
          <SkybloxEventModal
            onClose={() => setIsEventOpen(false)}
            onTopUp={() => {
              handleSelectCategory('via_username');
              setCurrentView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>
    );
  }

  // View: Store Top Up (Exclusively Roblox, Biru Putih with Falling Snow)
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#e8f4ff] via-[#f8fcff] to-[#e0f2fe] text-slate-900 selection:bg-sky-600 selection:text-white relative">
      <SnowEffect />
      <Navbar
        user={user}
        ordersCount={orders.length}
        currentView="store"
        onGoHome={() => {
          setCurrentView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenTopUp={(cat) => {
          if (cat) handleSelectCategory(cat);
          setCurrentView('store');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenAdmin={() => setCurrentView('admin')}
        onOpenEvent={() => setIsEventOpen(true)}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-3.5 sm:px-6 py-4 sm:py-6 pb-36 lg:pb-16 space-y-5">
        {/* Roblox Header & Tabs */}
        <RobloxHeader
          activeGame={activeGame}
          onSelectGame={handleSelectGame}
          category={category}
          onSelectCategory={handleSelectCategory}
          onGoHome={() => setCurrentView('home')}
        />

        {/* Validation Error Toast Alert */}
        {validationError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm">
            <span>{validationError}</span>
            <button
              type="button"
              onClick={() => setValidationError(null)}
              className="text-rose-700 hover:text-rose-900 font-bold ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* 2-Column Checkout Grid: Left Form Steps | Right Sticky Order Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-5">
            {/* 1. Pilih Nominal Robux */}
            <ProductSelector
              products={activeProducts}
              selectedProduct={selectedProduct}
              onSelectProduct={handleSelectProduct}
              category={category}
              game={activeGame}
            />

            {/* 2. Masukkan Username Roblox, 2SV, Klasifikasi Usia, Catatan */}
            <ScrollReveal>
              <AccountDataSection
                selectedProduct={selectedProduct}
                username={username}
                onChangeUsername={setUsername}
                category={category}
                twoFactorConfirmed={twoFactorConfirmed}
                onChangeTwoFactorConfirmed={setTwoFactorConfirmed}
                ageGroup={ageGroup}
                onChangeAgeGroup={setAgeGroup}
                adminNote={adminNote}
                onChangeAdminNote={setAdminNote}
                onRobloxProfileChange={handleRobloxProfileChange}
              />
            </ScrollReveal>

            {/* 3. Detail Kontak */}
            <ScrollReveal delayMs={50}>
              <ContactSection
                whatsapp={whatsapp}
                onChangeWhatsapp={setWhatsapp}
                selectedProduct={selectedProduct}
                selectedPayment={selectedPayment}
                totalPrice={totalPrice}
              />
            </ScrollReveal>

            {/* 4. Pilih Metode Pembayaran */}
            <ScrollReveal delayMs={80}>
              <PaymentSection
                groups={PAYMENT_GROUPS}
                selectedProduct={selectedProduct}
                selectedPayment={selectedPayment}
                onSelectPayment={setSelectedPayment}
                user={user}
                onOpenLogin={() => setIsLoginOpen(true)}
              />
            </ScrollReveal>
          </div>

          <div className="lg:col-span-4">
            <OrderSummaryCard
              username={username}
              category={category}
              selectedProduct={selectedProduct}
              selectedPayment={selectedPayment}
              ageGroup={ageGroup}
              totalPrice={totalPrice}
              fee={fee}
              onPayNow={handlePayNow}
              canCheckout={canCheckout}
              robloxProfile={robloxProfile}
              robloxLookupStatus={robloxLookupStatus}
            />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden">
        <BottomBar
          selectedProduct={selectedProduct}
          selectedPayment={selectedPayment}
          totalPrice={totalPrice}
          onPayNow={handlePayNow}
          canCheckout={canCheckout}
        />
      </div>

      <RecentOrdersToast />
      <BackToTopButton />
      <FloatingCustomerService />
      <Footer onOpenAdmin={() => setCurrentView('admin')} />

      {isCheckoutOpen && activeOrder && (
        <CheckoutModal
          order={activeOrder}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderCompleted={handleOrderCompleted}
        />
      )}

      {isTrackerOpen && (
        <OrderTrackerModal
          orders={orders}
          onClose={() => setIsTrackerOpen(false)}
          onSelectOrder={(ord) => {
            setActiveOrder(ord);
            setIsTrackerOpen(false);
            setIsCheckoutOpen(true);
          }}
        />
      )}

      {isLoginOpen && (
        <LoginModal
          user={user}
          onClose={() => setIsLoginOpen(false)}
          onLogin={handleLogin}
          onOAuthConnected={syncOAuthUser}
          onLogout={handleLogout}
        />
      )}

      {isEventOpen && (
        <SkybloxEventModal
          onClose={() => setIsEventOpen(false)}
          onTopUp={() => {
            handleSelectCategory('via_username');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}
