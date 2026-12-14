import type {
  ApparelCategory,
  GarmentCondition,
  GarmentSize,
  PaymentMethod,
} from '../types/market';

// Constraints synchronized with firebase-blueprint.json & firestore.rules
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;
export const ORDER_NUMBER_PATTERN = /^LM-[0-9A-Z]+$/;

export const APPAREL_CATEGORIES: ApparelCategory[] = [
  'Outerwear',
  'Tops',
  'Trousers',
  'Knitwear',
  'Accessories',
];

export const GARMENT_CONDITIONS: GarmentCondition[] = [
  'New with Tags',
  'Archival Mint',
  'Gently Worn',
];

export const GARMENT_SIZES: GarmentSize[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'One Size',
];

export const LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 80,
  BRAND_MIN: 2,
  BRAND_MAX: 50,
  COLOR_NAME_MIN: 2,
  COLOR_NAME_MAX: 40,
  FABRIC_MIN: 2,
  FABRIC_MAX: 80,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 500,
  SELLER_NAME_MAX: 60,
  PRICE_MAX: 25000,
  STOCK_MAX: 100,
  CUSTOMER_NAME_MIN: 2,
  CUSTOMER_NAME_MAX: 80,
  PHONE_MIN: 7,
  PHONE_MAX: 24,
  ADDRESS_MIN: 5,
  ADDRESS_MAX: 200,
  POSTAL_MIN: 3,
  POSTAL_MAX: 20,
  ITEMS_SUMMARY_MAX: 500,
};

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || 'item_default';
}

export interface ListingInput {
  title: string;
  brand: string;
  category: ApparelCategory;
  condition: GarmentCondition;
  price: number;
  sizes: GarmentSize[];
  colorName: string;
  colorHex: string;
  fabric: string;
  description: string;
  stock: number;
}

export function validateListingInput(input: ListingInput): string | null {
  const title = input.title.trim();
  const brand = input.brand.trim();
  const colorName = input.colorName.trim();
  const fabric = input.fabric.trim();
  const description = input.description.trim();

  if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
    return `Garment title must be ${LIMITS.TITLE_MIN}–${LIMITS.TITLE_MAX} characters.`;
  }
  if (brand.length < LIMITS.BRAND_MIN || brand.length > LIMITS.BRAND_MAX) {
    return `Brand name must be ${LIMITS.BRAND_MIN}–${LIMITS.BRAND_MAX} characters.`;
  }
  if (!APPAREL_CATEGORIES.includes(input.category)) {
    return 'Select a valid apparel category.';
  }
  if (!GARMENT_CONDITIONS.includes(input.condition)) {
    return 'Select a valid garment condition.';
  }
  if (!Number.isFinite(input.price) || input.price <= 0 || input.price > LIMITS.PRICE_MAX) {
    return `Price must be between $1 and $${LIMITS.PRICE_MAX.toLocaleString()}.`;
  }
  if (input.sizes.length < 1 || input.sizes.length > 6) {
    return 'Select at least one available size.';
  }
  if (colorName.length < LIMITS.COLOR_NAME_MIN || colorName.length > LIMITS.COLOR_NAME_MAX) {
    return `Colorway name must be ${LIMITS.COLOR_NAME_MIN}–${LIMITS.COLOR_NAME_MAX} characters.`;
  }
  if (!HEX_COLOR_PATTERN.test(input.colorHex)) {
    return 'Select a valid hex color swatch.';
  }
  if (fabric.length < LIMITS.FABRIC_MIN || fabric.length > LIMITS.FABRIC_MAX) {
    return `Fabric composition must be ${LIMITS.FABRIC_MIN}–${LIMITS.FABRIC_MAX} characters.`;
  }
  if (description.length < LIMITS.DESCRIPTION_MIN || description.length > LIMITS.DESCRIPTION_MAX) {
    return `Description must be ${LIMITS.DESCRIPTION_MIN}–${LIMITS.DESCRIPTION_MAX} characters.`;
  }
  if (!Number.isInteger(input.stock) || input.stock < 1 || input.stock > LIMITS.STOCK_MAX) {
    return `Stock must be an integer between 1 and ${LIMITS.STOCK_MAX}.`;
  }
  return null;
}

export interface CheckoutInput {
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
}

export function validateCheckoutInput(input: CheckoutInput): string | null {
  const customerName = input.customerName.trim();
  const phone = input.phone.trim();
  const address = input.address.trim();
  const postalCode = input.postalCode.trim();

  if (
    customerName.length < LIMITS.CUSTOMER_NAME_MIN ||
    customerName.length > LIMITS.CUSTOMER_NAME_MAX
  ) {
    return 'Enter your full recipient name (2–80 characters).';
  }
  if (phone.length < LIMITS.PHONE_MIN || phone.length > LIMITS.PHONE_MAX) {
    return 'Enter a valid contact phone number (7–24 characters).';
  }
  if (address.length < LIMITS.ADDRESS_MIN || address.length > LIMITS.ADDRESS_MAX) {
    return 'Enter your complete street delivery address.';
  }
  if (postalCode.length < LIMITS.POSTAL_MIN || postalCode.length > LIMITS.POSTAL_MAX) {
    return 'Enter a valid postal or ZIP code.';
  }
  return null;
}

export function generateOrderNumber(): string {
  const rand = Math.floor(100000 + Math.random() * 899999);
  return `LM-${rand}`;
}
