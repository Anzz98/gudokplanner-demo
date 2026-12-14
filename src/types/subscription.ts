export type CategoryId = 'ott' | 'music' | 'life' | 'ai';
export type FilterCategory = 'all' | CategoryId;
export type BillingCurrency = 'KRW' | 'USD';
export type CurrencyDisplay = 'KRW' | 'USD';
export type FxMode = 'auto' | 'manual';

export interface SubscriptionTier {
  id: string;
  name: string;
  desc?: string;
  priceKRW?: number;
  priceUSD?: number;
  sharedHint?: boolean;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  category: CategoryId;
  icon: string;
  billingCurrency: BillingCurrency;
  selectedTierId?: string;
  tiers?: SubscriptionTier[];
  priceKRW?: number;
  priceUSD?: number;
  tier?: string;
  selected: boolean;
  isCustom?: boolean;
  splitCount?: number | null;
  customSharePrice?: number | null;
}

export interface FxState {
  mode: FxMode;
  exchangeRate: number;
  liveRate: number;
  manualRate: number;
  lastUpdated: string | null;
  source: string;
}

export interface DietTip {
  title: string;
  desc: string;
  tone: 'error' | 'warning' | 'link' | 'violet';
}
