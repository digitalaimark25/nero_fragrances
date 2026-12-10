export type ScentCategory =
  | "Warm & Spicy"
  | "Sweet Gourmand"
  | "Fresh & Tropical"
  | "Woody & Oud";

export type FragranceGender = "for-him" | "for-her";

export type StockStatus = "In Stock" | "Low Stock" | "Sold Out";

export type Governorate =
  | "Cairo"
  | "Giza"
  | "Alexandria"
  | "Delta"
  | "Upper Egypt";

export type OrderStatus =
  | "New"
  | "Confirmed"
  | "Dispatched"
  | "Delivered"
  | "Canceled"
  | "Refunded";

export type PaymentMethod = "COD" | "InstaPay" | "Vodafone Cash";

export interface StructuredAddress {
  cityArea: string;
  street: string;
  building: string;
  floorApt?: string;
  landmark?: string;
}

export interface ScentPyramid {
  top: string[];
  heart: string[];
  base: string[];
}

export interface PyramidIngredient {
  noteId: string;
  name: string;
  imageUrl: string;
  tier: "top" | "heart" | "base";
}

export interface ScentNoteItem {
  id: string;
  name: string;
  imageUrl: string;
  subtitle?: string;
  category?: string;
  accentColor?: string;
}

export type PerkIcon = "gift" | "truck" | "refresh" | "sparkles";

export interface PerkItem {
  id: string;
  icon: PerkIcon;
  text: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  concentration: string;
  category: ScentCategory;
  gender?: FragranceGender;
  inspiredBy?: string;
  price: number; // 60ml signature bottle price in EGP
  price100ml?: number; // Legacy optional field for backward compatibility
  compareAtPrice?: number;
  image?: string;
  cutoutImage?: string;
  imageUrl: string;
  galleryImages?: string[];
  hasTransparentBg?: boolean;
  notes: string[];
  orbitNotes?: string[];
  pyramid: ScentPyramid;
  pyramidIngredients?: PyramidIngredient[];
  description: string;
  longevity: string;
  rating: number;
  reviewCount: number;
  stockStatus: StockStatus;
  featured: boolean;
  createdAt: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  size: "60ml" | "3×5ml Discovery Set";
  unitPrice: number;
  quantity: number;
  imageUrl: string;
  bundleSelections?: string[];
}

export interface StoreSettings {
  marqueeText: string;
  shippingRates: Record<Governorate, number>;
  instapayHandle: string;
  vodafoneCashNumber: string;
  perksBanner?: PerkItem[];
}

export interface PromoCode {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  active: boolean;
  description?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  governorate: Governorate;
  address: StructuredAddress | string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  isGift: boolean;
  giftNote?: string;
  status: OrderStatus;
  refundReason?: string;
  refundedAt?: number;
  createdAt: number;
}

export interface DailyAnalytics {
  date: string; // YYYY-MM-DD (Africa/Cairo)
  pageViews: number;
  visitorIds: string[];
}

export interface ActiveCartItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface ActiveCartRecord {
  visitorId: string;
  items: ActiveCartItem[];
  itemCount: number;
  totalValue: number;
  updatedAt: number;
}
