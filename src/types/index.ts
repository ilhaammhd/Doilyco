export type CurrencyCode = "INR" | "USD";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image?: string | null;
  accentColor: string;
  sortOrder: number;
  productCount?: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  label: string;
  colorHex: string | null;
  priceCents: number; // Stored in exact INR Paise (₹1 = 100)
  compareAtCents: number | null; // MRP in exact INR Paise
  negotiatedCents: number | null; // Special / Negotiated Price in exact INR Paise
  stockQty: number;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  badge: string | null;
  images: string[];
  specs: Record<string, string>;
  highlights: string[];
  offers: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isActive: boolean;
  variants: ProductVariant[];
  reviews?: Review[];
  createdAt: string;
}

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  variantLabel: string;
  colorHex: string | null;
  image: string;
  unitCents: number;
  compareAtCents: number | null;
  negotiatedCents?: number | null;
  quantity: number;
  maxStock: number;
}

export type PaymentMethod = "ONLINE" | "COD" | "WHATSAPP";
export type PaymentStatus = "PENDING" | "PAID";
export type FulfillmentStatus =
  | "PLACED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  image: string;
  quantity: number;
  unitCents: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  notes: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  items: OrderItem[];
  createdAt: string;
}
