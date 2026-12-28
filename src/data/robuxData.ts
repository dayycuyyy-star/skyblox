import { ProductItem, PaymentGroup } from '../types/store';

export const VIA_USERNAME_PRODUCTS: ProductItem[] = [
  { id: 'rbx-100', name: '100 Robux', amount: 100, basePrice: 11213, category: 'via_username' },
  { id: 'rbx-300', name: '300 Robux', amount: 300, basePrice: 35000, category: 'via_username' },
  { id: 'rbx-400', name: '400 Robux', amount: 400, basePrice: 43000, category: 'via_username' },
  { id: 'rbx-500', name: '500 Robux', amount: 500, basePrice: 55000, category: 'via_username', popular: true },
  { id: 'rbx-600', name: '600 Robux', amount: 600, basePrice: 77000, category: 'via_username' },
  { id: 'rbx-700', name: '700 Robux', amount: 700, basePrice: 70000, category: 'via_username' },
  { id: 'rbx-800', name: '800 Robux', amount: 800, basePrice: 80000, category: 'via_username' },
  { id: 'rbx-900', name: '900 Robux', amount: 900, basePrice: 95000, category: 'via_username' },
  { id: 'rbx-1000', name: '1000 Robux', amount: 1000, basePrice: 110000, category: 'via_username', popular: true },
  { id: 'rbx-1500', name: '1500 Robux', amount: 1500, basePrice: 165000, category: 'via_username' },
  { id: 'rbx-2000', name: '2000 Robux', amount: 2000, basePrice: 220000, category: 'via_username', popular: true },
  { id: 'rbx-2500', name: '2500 Robux', amount: 2500, basePrice: 275000, category: 'via_username' },
  { id: 'rbx-3000', name: '3000 Robux', amount: 3000, basePrice: 330000, category: 'via_username' },
  { id: 'rbx-3500', name: '3500 Robux', amount: 3500, basePrice: 385000, category: 'via_username' },
  { id: 'rbx-4000', name: '4000 Robux', amount: 4000, basePrice: 440000, category: 'via_username' },
  { id: 'rbx-5000', name: '5000 Robux', amount: 5000, basePrice: 550000, category: 'via_username', popular: true },
  { id: 'rbx-10000', name: '10000 Robux', amount: 10000, basePrice: 1100000, category: 'via_username' },
];

export const GIFT_CARD_PRODUCTS: ProductItem[] = [
  { id: 'gc-10', name: 'Roblox $10 USD (800 Robux)', amount: 800, basePrice: 168000, category: 'gift_card', game: 'roblox' },
  { id: 'gc-15', name: 'Roblox $15 USD (1200 Robux)', amount: 1200, basePrice: 252000, category: 'gift_card', game: 'roblox' },
  { id: 'gc-20', name: 'Roblox $20 USD (1700 Robux)', amount: 1700, basePrice: 335000, category: 'gift_card', popular: true, game: 'roblox' },
  { id: 'gc-25', name: 'Roblox $25 USD (2000 Robux)', amount: 2000, basePrice: 419000, category: 'gift_card', game: 'roblox' },
  { id: 'gc-50', name: 'Roblox $50 USD (4500 Robux)', amount: 4500, basePrice: 838000, category: 'gift_card', game: 'roblox' },
  { id: 'gc-100', name: 'Roblox $100 USD (10000 Robux)', amount: 10000, basePrice: 1675000, category: 'gift_card', game: 'roblox' },
];

export const FREE_FIRE_PRODUCTS: ProductItem[] = [
  { id: 'ff-5', name: '5 Diamonds', amount: 5, basePrice: 450, originalPrice: 901, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 4 },
  { id: 'ff-12', name: '12 Diamonds', amount: 12, basePrice: 901, originalPrice: 1802, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', popular: true, rewards: 9 },
  { id: 'ff-50', name: '50 Diamonds', amount: 50, basePrice: 3603, originalPrice: 7207, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 36 },
  { id: 'ff-70', name: '70 Diamonds', amount: 70, basePrice: 4504, originalPrice: 9009, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 45 },
  { id: 'ff-140', name: '140 Diamonds', amount: 140, basePrice: 9009, originalPrice: 18018, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 90 },
  { id: 'ff-355', name: '355 Diamonds', amount: 355, basePrice: 22522, originalPrice: 45045, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', popular: true, rewards: 225 },
  { id: 'ff-720', name: '720 Diamonds', amount: 720, basePrice: 45045, originalPrice: 90090, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 450 },
  { id: 'ff-1450', name: '1450 Diamonds', amount: 1450, basePrice: 90090, originalPrice: 180180, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 900 },
  { id: 'ff-2180', name: '2180 Diamonds', amount: 2180, basePrice: 135135, originalPrice: 270270, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 1351 },
  { id: 'ff-3640', name: '3640 Diamonds', amount: 3640, basePrice: 225225, originalPrice: 450450, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 2252 },
  { id: 'ff-7290', name: '7290 Diamonds', amount: 7290, basePrice: 450450, originalPrice: 900901, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 4504 },
  { id: 'ff-36500', name: '36500 Diamonds', amount: 36500, basePrice: 2252252, originalPrice: 4504505, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 22522 },
  { id: 'ff-73100', name: '73100 Diamonds', amount: 73100, basePrice: 4504504, originalPrice: 9009009, discountPercent: 50, category: 'free_fire_diamonds', game: 'free_fire', rewards: 45045 },
];

export const MOBILE_LEGENDS_PRODUCTS: ProductItem[] = [
  { id: 'ml-5', name: '5 Diamonds', amount: 5, basePrice: 843, originalPrice: 1687, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', popular: true, rewards: 8 },
  { id: 'ml-12', name: '12 Diamonds (11 + 1 Bonus)', amount: 12, basePrice: 1911, originalPrice: 3823, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 19 },
  { id: 'ml-19', name: '19 Diamonds (17 + 2 Bonus)', amount: 19, basePrice: 3003, originalPrice: 6006, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 30 },
  { id: 'ml-28', name: '28 Diamonds (25 + 3 Bonus)', amount: 28, basePrice: 4368, originalPrice: 8736, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 43 },
  { id: 'ml-44', name: '44 Diamonds (40 + 4 Bonus)', amount: 44, basePrice: 6552, originalPrice: 13105, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 65 },
  { id: 'ml-59', name: '59 Diamonds (53 + 6 Bonus)', amount: 59, basePrice: 8736, originalPrice: 17472, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 87 },
  { id: 'ml-85', name: '85 Diamonds (77 + 8 Bonus)', amount: 85, basePrice: 12558, originalPrice: 25116, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 125 },
  { id: 'ml-170', name: '170 Diamonds (154 + 16 Bonus)', amount: 170, basePrice: 25116, originalPrice: 50232, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 251 },
  { id: 'ml-240', name: '240 Diamonds (217 + 23 Bonus)', amount: 240, basePrice: 35490, originalPrice: 70980, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 354 },
  { id: 'ml-296', name: '296 Diamonds (256 + 40 Bonus)', amount: 296, basePrice: 43680, originalPrice: 87360, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', popular: true, rewards: 436 },
  { id: 'ml-408', name: '408 Diamonds (367 + 41 Bonus)', amount: 408, basePrice: 60060, originalPrice: 120121, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 600 },
  { id: 'ml-568', name: '568 Diamonds (503 + 65 Bonus)', amount: 568, basePrice: 81900, originalPrice: 163800, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 819 },
  { id: 'ml-875', name: '875 Diamonds (774 + 101 Bonus)', amount: 875, basePrice: 125580, originalPrice: 251160, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 1255 },
  { id: 'ml-2010', name: '2010 Diamonds (1708 + 302 Bonus)', amount: 2010, basePrice: 273000, originalPrice: 546000, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 2730 },
  { id: 'ml-4830', name: '4830 Diamonds (4003 + 827 Bonus)', amount: 4830, basePrice: 655200, originalPrice: 1310400, discountPercent: 50, category: 'mlbb_diamonds', game: 'mobile_legends', rewards: 6552 },
];

export const EFOOTBALL_PRODUCTS: ProductItem[] = [
  // Android Coins (from Screenshot 1)
  { id: 'ef-and-137', name: 'eFootball™ Coin 137', amount: 137, basePrice: 18000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-315', name: 'eFootball™ Coin 315', amount: 315, basePrice: 41000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-578', name: 'eFootball™ Coin 578', amount: 578, basePrice: 74000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-788', name: 'eFootball™ Coin 788', amount: 788, basePrice: 100000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-1092', name: 'eFootball™ Coin 1092', amount: 1092, basePrice: 138000, category: 'efootball_coins', game: 'efootball', platform: 'android', popular: true },
  { id: 'ef-and-2237', name: 'eFootball™ Coin 2237', amount: 2237, basePrice: 280000, category: 'efootball_coins', game: 'efootball', platform: 'android', popular: true },
  { id: 'ef-and-3413', name: 'eFootball™ Coin 3413', amount: 3413, basePrice: 420000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-5985', name: 'eFootball™ Coin 5985', amount: 5985, basePrice: 700000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-13440', name: 'eFootball™ Coin 13440', amount: 13440, basePrice: 1500000, category: 'efootball_coins', game: 'efootball', platform: 'android' },
  { id: 'ef-and-32200', name: 'eFootball™ Coin 32200', amount: 32200, basePrice: 3500000, category: 'efootball_coins', game: 'efootball', platform: 'android' },

  // Limited Starter Sets (from Screenshot 2)
  { id: 'ef-set-thiago', name: 'Starter Set: Thiago Alcantara', amount: 1, basePrice: 12000, category: 'efootball_coins', game: 'efootball', platform: 'limited', popular: true, bonus: 'Limit: 1 · iOS/Android' },
  { id: 'ef-set-casillas', name: 'Starter Set: Iker Casillas', amount: 1, basePrice: 36000, category: 'efootball_coins', game: 'efootball', platform: 'limited', popular: true, bonus: 'Limit: 1 · Steam' },
  { id: 'ef-set-suarez', name: 'Starter Set: Luis Suárez', amount: 1, basePrice: 12000, category: 'efootball_coins', game: 'efootball', platform: 'limited', bonus: 'Limit: 1 · Steam' },

  // Steam Coins (from Screenshot 3)
  { id: 'ef-stm-105', name: 'eFootball™ Coin 105 (Steam)', amount: 105, basePrice: 16000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-546', name: 'eFootball™ Coin 546 (Steam)', amount: 546, basePrice: 79000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-1103', name: 'eFootball™ Coin 1103 (Steam)', amount: 1103, basePrice: 159000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-2258', name: 'eFootball™ Coin 2258 (Steam)', amount: 2258, basePrice: 329000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-3465', name: 'eFootball™ Coin 3465 (Steam)', amount: 3465, basePrice: 479000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-6090', name: 'eFootball™ Coin 6090 (Steam)', amount: 6090, basePrice: 799000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-12600', name: 'eFootball™ Coin 12600 (Steam)', amount: 12600, basePrice: 1599000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
  { id: 'ef-stm-32600', name: 'eFootball™ Coin 32600 (Steam)', amount: 32600, basePrice: 3999000, category: 'efootball_coins', game: 'efootball', platform: 'steam' },
];

export const STEAM_WALLET_PRODUCTS: ProductItem[] = [
  { id: 'steam-12k', name: 'IDR 12.000 Wallet Code', amount: 12000, basePrice: 12000, originalPrice: 17800, discountPercent: 33, category: 'steam_wallet', game: 'steam', popular: true },
  { id: 'steam-45k', name: 'IDR 45.000 Wallet Code', amount: 45000, basePrice: 45000, originalPrice: 67000, discountPercent: 33, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-60k', name: 'IDR 60.000 Wallet Code', amount: 60000, basePrice: 60000, originalPrice: 89000, discountPercent: 33, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-90k', name: 'IDR 90.000 Wallet Code', amount: 90000, basePrice: 90000, originalPrice: 133000, discountPercent: 32, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-120k', name: 'IDR 120.000 Wallet Code', amount: 120000, basePrice: 120000, originalPrice: 178000, discountPercent: 33, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-250k', name: 'IDR 250.000 Wallet Code', amount: 250000, basePrice: 250000, originalPrice: 370000, discountPercent: 32, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-400k', name: 'IDR 400.000 Wallet Code', amount: 400000, basePrice: 400000, originalPrice: 592000, discountPercent: 32, category: 'steam_wallet', game: 'steam' },
  { id: 'steam-600k', name: 'IDR 600.000 Wallet Code', amount: 600000, basePrice: 600000, originalPrice: 888000, discountPercent: 32, category: 'steam_wallet', game: 'steam', popular: true },
];

export const MAGIC_CHESS_PRODUCTS: ProductItem[] = [
  // First Recharge Bonus
  { id: 'mc-100-first', name: '100 Diamonds (50+50) first recharge!', amount: 100, basePrice: 15907, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 79, popular: true, bonus: 'First Recharge Bonus 2x' },
  { id: 'mc-300-first', name: '300 Diamonds (150+150) first recharge!', amount: 300, basePrice: 47449, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 237, bonus: 'First Recharge Bonus 2x' },
  { id: 'mc-500-first', name: '500 Diamonds (250+250) first recharge!', amount: 500, basePrice: 79108, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 395, bonus: 'First Recharge Bonus 2x' },
  { id: 'mc-1000-first', name: '1000 Diamonds (500+500) first recharge!', amount: 1000, basePrice: 159068, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 795, bonus: 'First Recharge Bonus 2x' },

  // Regular Diamonds
  { id: 'mc-5', name: '5 Diamonds', amount: 5, basePrice: 1596, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 7 },
  { id: 'mc-12', name: '12 Diamonds', amount: 12, basePrice: 3511, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 17 },
  { id: 'mc-19', name: '19 Diamonds', amount: 19, basePrice: 5426, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 27 },
  { id: 'mc-28', name: '28 Diamonds', amount: 28, basePrice: 7980, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 39 },
  { id: 'mc-44', name: '44 Diamonds', amount: 44, basePrice: 12768, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 63 },
  { id: 'mc-59', name: '59 Diamonds', amount: 59, basePrice: 16918, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 84 },
  { id: 'mc-85', name: '85 Diamonds', amount: 85, basePrice: 24578, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 122 },
  { id: 'mc-170', name: '170 Diamonds', amount: 170, basePrice: 49157, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 245 },
  { id: 'mc-240', name: '240 Diamonds', amount: 240, basePrice: 69267, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 346 },
  { id: 'mc-296', name: '296 Diamonds', amount: 296, basePrice: 81715, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 408, popular: true },
  { id: 'mc-408', name: '408 Diamonds', amount: 408, basePrice: 117147, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 585 },
  { id: 'mc-568', name: '568 Diamonds', amount: 568, basePrice: 160558, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 802 },
  { id: 'mc-875', name: '875 Diamonds', amount: 875, basePrice: 247060, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 1235 },
  { id: 'mc-2010', name: '2010 Diamonds', amount: 2010, basePrice: 545194, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 2725 },
  { id: 'mc-4830', name: '4830 Diamonds', amount: 4830, basePrice: 1277758, category: 'magic_chess_diamonds', game: 'magic_chess', rewards: 6388 },
];

export const MAPLE_HAVEN_PRODUCTS: ProductItem[] = [
  // Packages (City Rush Gems & Cash)
  { id: 'mh-60', name: '60 Maple Gems (54 + 6 Bonus)', amount: 60, basePrice: 15000, category: 'maple_gems', game: 'maple_haven', rewards: 75 },
  { id: 'mh-300', name: '300 Maple Gems (270 + 30 Bonus)', amount: 300, basePrice: 75000, category: 'maple_gems', game: 'maple_haven', popular: true, rewards: 375, bonus: 'Bonus 30 Gems' },
  { id: 'mh-680', name: '680 Maple Gems (600 + 80 Bonus)', amount: 680, basePrice: 159000, category: 'maple_gems', game: 'maple_haven', rewards: 795, bonus: 'Bonus 80 Gems' },
  { id: 'mh-980', name: '980 Maple Gems (850 + 130 Bonus)', amount: 980, basePrice: 229000, category: 'maple_gems', game: 'maple_haven', rewards: 1145, bonus: 'Bonus 130 Gems' },
  { id: 'mh-1980', name: '1980 Maple Gems (1700 + 280 Bonus)', amount: 1980, basePrice: 459000, category: 'maple_gems', game: 'maple_haven', popular: true, rewards: 2295, bonus: 'Best Value Pack' },
  { id: 'mh-3280', name: '3280 Maple Gems (2800 + 480 Bonus)', amount: 3280, basePrice: 749000, category: 'maple_gems', game: 'maple_haven', rewards: 3745, bonus: 'Super Saver' },
  { id: 'mh-6480', name: '6480 Maple Gems (5500 + 980 Bonus)', amount: 6480, basePrice: 1489000, category: 'maple_gems', game: 'maple_haven', rewards: 7445, bonus: 'Mega Whale Pack' },
  // Passes & Special Packs
  { id: 'mh-pass-rush', name: 'City Rush Season Pass', amount: 1, basePrice: 65000, category: 'maple_gems', game: 'maple_haven', popular: true, bonus: 'VIP Access + Skin Eksklusif' },
  { id: 'mh-pass-weekly', name: 'Weekly Gem Card (90 Gems/Hari)', amount: 1, basePrice: 32000, category: 'maple_gems', game: 'maple_haven', bonus: 'Total 630 Gems per Minggu' },
  { id: 'mh-pass-monthly', name: 'Monthly Gem Priviledge Card', amount: 1, basePrice: 109000, category: 'maple_gems', game: 'maple_haven', popular: true, bonus: 'Total 3.600 Gems per Bulan' },
  { id: 'mh-bundle-newbie', name: 'Newbie Starter Rush Bundle', amount: 1, basePrice: 25000, category: 'maple_gems', game: 'maple_haven', bonus: '250 Gems + Speed Booster' },
];






export const PAYMENT_GROUPS: PaymentGroup[] = [
  {
    id: 'group-qris',
    title: 'QRIS',
    items: [
      {
        id: 'qris',
        name: 'QRIS',
        type: 'qris',
        logo: 'qris',
        feeFixed: 0,
        feePercent: 0,
        isAvailable: true,
        instructions: [
          'Buka aplikasi e-wallet (DANA, GoPay, OVO, ShopeePay, LinkAja) atau Mobile Banking apa saja.',
          'Pilih menu Scan QRIS / Bayar.',
          'Arahkan kamera ke QR Code atau simpan gambar QRIS Skystore, Sembako.',
          'Pastikan nama merchant adalah Skystore, Sembako (NMID: ID1026486235736).',
          'Selesaikan pembayaran sesuai total nominal tagihan.',
          'Robux akan diproses otomatis masuk ke akun kamu.'
        ]
      }
    ]
  },
  {
    id: 'group-gopay',
    title: 'E-Wallet GoPay',
    items: [
      {
        id: 'gopay',
        name: 'GoPay (Transfer)',
        type: 'ewallet',
        logo: 'gopay',
        feeFixed: 0,
        feePercent: 0,
        isAvailable: true,
        accountNumber: '083895676558',
        instructions: [
          'Buka aplikasi Gojek / GoPay di smartphone kamu.',
          'Pilih menu Bayar / Transfer > Ke Nomor HP.',
          'Masukkan nomor tujuan GoPay: 083895676558',
          'Masukkan jumlah transfer sesuai total tagihan pembayaran.',
          'Konfirmasi pembayaran dan masukkan PIN GoPay kamu.',
          'Simpan bukti transfer dan kirim ke CS WhatsApp 0817-6538-2412.'
        ]
      }
    ]
  }
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount).replace('IDR', 'Rp');
}

export function calculateCustomRobuxPrice(amount: number): number {
  if (!amount || amount <= 0) return 0;
  // Exact match from standard catalog
  const predefined = VIA_USERNAME_PRODUCTS.find((p) => p.amount === amount);
  if (predefined) return predefined.basePrice;

  // Standard rate derived from 500 Robux = 55.000 & 1000 Robux = 110.000 (Rp 110/Robux)
  const rate = 110;
  return Math.round(amount * rate);
}
