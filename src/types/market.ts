export type ApparelCategory =
  | 'Outerwear'
  | 'Tops'
  | 'Trousers'
  | 'Knitwear'
  | 'Accessories';

export type GarmentCondition =
  | 'New with Tags'
  | 'Archival Mint'
  | 'Gently Worn';

export type GarmentSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'One Size';

export interface GarmentItem {
  id: string;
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
  imageUrl: string;
  stock: number;
  status: 'active' | 'sold';
  sellerId: string;
  sellerName: string;
  isCommunityListing?: boolean;
}

export interface CartItem {
  cartKey: string;
  item: GarmentItem;
  size: GarmentSize;
  quantity: number;
}

export interface SavedItemRecord {
  id: string;
  userId: string;
  itemId: string;
  title: string;
  brand: string;
  category: ApparelCategory;
  price: number;
  colorName: string;
  colorHex: string;
  imageUrl: string;
}

export type PaymentMethod = 'Cash on Delivery' | 'Card on File';

export interface OrderRecord {
  id: string;
  userId: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: 'confirmed' | 'cancelled';
  createdAtMs: number;
}

export interface OrderLineItemRecord {
  id: string;
  orderId: string;
  itemId: string;
  title: string;
  brand: string;
  size: GarmentSize;
  colorName: string;
  quantity: number;
  unitPrice: number;
}
