export type ProductCategory = 'via_username' | 'gift_card' | 'free_fire_diamonds' | 'mlbb_diamonds' | 'efootball_coins' | 'steam_wallet' | 'magic_chess_diamonds' | 'maple_gems';

export type ActiveGame = 'roblox' | 'free_fire' | 'mobile_legends' | 'efootball' | 'steam' | 'magic_chess' | 'maple_haven';

export interface ProductItem {
  id: string;
  name: string;
  amount: number;
  basePrice: number;
  originalPrice?: number;
  discountPercent?: number;
  category: ProductCategory;
  game?: ActiveGame;
  platform?: 'android' | 'ios' | 'steam' | 'limited';
  popular?: boolean;
  bonus?: string;
  rewards?: number;
}

export type PaymentType = 'qris' | 'ewallet' | 'va' | 'retail';

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentType;
  logo: string;
  feeFixed: number;
  feePercent: number;
  isAvailable: boolean;
  minAmount?: number;
  accountNumber?: string;
  accountHolder?: string;
  instructions: string[];
}

export interface PaymentGroup {
  id: string;
  title: string;
  items: PaymentMethod[];
}

export type AgeGroup = '18_plus' | 'under_18';

export type PaymentVerificationStatus =
  | 'MENUNGGU_PEMBAYARAN'
  | 'PEMBAYARAN_BERHASIL'
  | 'KEDALUWARSA'
  | 'GAGAL';

export interface OrderRecord {
  invoice: string;
  createdAt: string;
  username: string;
  zoneId?: string;
  whatsapp: string;
  product: ProductItem;
  payment: PaymentMethod;
  subtotal: number;
  fee: number;
  total: number;
  status: 'PENDING' | 'PROSES' | 'SUKSES' | 'EXPIRED' | 'FAILED';
  paymentStatus?: PaymentVerificationStatus;
  danaMode?: 'production' | 'sandbox' | 'unconfigured';
  qrisMode?: 'static' | 'dynamic';
  qrisImageUrl?: string;
  danaReferenceNo?: string;
  qrContent?: string | null;
  qrisMessage?: string | null;
  paidAt?: string;
  expiresAt: number;
  payCode?: string;
  game?: ActiveGame;
  ageGroup?: AgeGroup;
  adminNote?: string;
  twoFactorConfirmed?: boolean;
}

export interface UserProfile {
  isLoggedIn: boolean;
  name: string;
  phone: string;
  points: number;
  provider?: 'whatsapp' | 'google' | 'discord';
  email?: string;
  avatar?: string;
}

export interface RobloxProfileInfo {
  userId: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export type RobloxLookupStatus = 'idle' | 'loading' | 'found' | 'not_found' | 'invalid' | 'error';
