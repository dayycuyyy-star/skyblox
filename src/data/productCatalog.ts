import { ProductCategory, ProductItem } from '../types/store';
import {
  VIA_USERNAME_PRODUCTS,
  GIFT_CARD_PRODUCTS,
  FREE_FIRE_PRODUCTS,
  MOBILE_LEGENDS_PRODUCTS,
  EFOOTBALL_PRODUCTS,
  STEAM_WALLET_PRODUCTS,
  MAGIC_CHESS_PRODUCTS,
  MAPLE_HAVEN_PRODUCTS,
} from './robuxData';

export type ProductCatalog = Record<ProductCategory, ProductItem[]>;

export const DEFAULT_CATALOG: ProductCatalog = {
  via_username: VIA_USERNAME_PRODUCTS,
  gift_card: GIFT_CARD_PRODUCTS,
  free_fire_diamonds: FREE_FIRE_PRODUCTS,
  mlbb_diamonds: MOBILE_LEGENDS_PRODUCTS,
  efootball_coins: EFOOTBALL_PRODUCTS,
  steam_wallet: STEAM_WALLET_PRODUCTS,
  magic_chess_diamonds: MAGIC_CHESS_PRODUCTS,
  maple_gems: MAPLE_HAVEN_PRODUCTS,
};

const STORAGE_KEY = 'skyblox_custom_products_v4';

export function loadProductCatalog(): ProductCatalog {
  if (typeof window === 'undefined') return DEFAULT_CATALOG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CATALOG;
    const parsed = JSON.parse(raw);

    return {
      via_username: parsed.via_username || DEFAULT_CATALOG.via_username,
      gift_card: parsed.gift_card || DEFAULT_CATALOG.gift_card,
      free_fire_diamonds: parsed.free_fire_diamonds || DEFAULT_CATALOG.free_fire_diamonds,
      mlbb_diamonds: parsed.mlbb_diamonds || DEFAULT_CATALOG.mlbb_diamonds,
      efootball_coins: parsed.efootball_coins || DEFAULT_CATALOG.efootball_coins,
      steam_wallet: parsed.steam_wallet || DEFAULT_CATALOG.steam_wallet,
      magic_chess_diamonds: parsed.magic_chess_diamonds || DEFAULT_CATALOG.magic_chess_diamonds,
      maple_gems: parsed.maple_gems || DEFAULT_CATALOG.maple_gems,
    };
  } catch (err) {
    console.error('Failed to load product catalog from storage, using defaults:', err);
    return DEFAULT_CATALOG;
  }
}

export function saveProductCatalog(catalog: ProductCatalog): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
  } catch (err) {
    console.error('Failed to save product catalog to storage:', err);
  }
}

export function resetProductCatalog(): ProductCatalog {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear product catalog from storage:', err);
  }
  return DEFAULT_CATALOG;
}
