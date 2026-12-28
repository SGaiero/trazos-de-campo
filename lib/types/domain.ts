export type ProductKind = "cookie" | "combo";

export type ArtworkType = "original" | "print";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";



export type CatalogImage = {
  url: string;
  alt: string;
};

export type CatalogComponent = {
  id: string;
  name: string;
  slug: string;
  quantity: number;
};

export type CatalogItem = {
  id: string;
  kind: ProductKind;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  availableFrom: string;
  allergens: string[];
  artworkType?: ArtworkType | null;
  technique?: string;
  dimensions?: string;
  framed?: boolean;
  availableStock: number;
  released: boolean;
  images: CatalogImage[];
  components: CatalogComponent[];
};

/** Cookie available to be part of a combo, with its private cost. */
export type CookieOption = {
  id: string;
  name: string;
  priceCents: number;
  costCents: number;
  isActive: boolean;
};

export type DeleteBlocker = "combo";

export type AdminProduct = {
  id: string;
  kind: ProductKind;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  costCents: number;
  stock: number | null;
  availableStock: number;
  availableFrom: string;
  isActive: boolean;
  allergens: string[];
  artworkType?: ArtworkType | null;
  technique?: string;
  dimensions?: string;
  framed?: boolean;
  images: CatalogImage[];
  components: CatalogComponent[];
  deleteBlockers: DeleteBlocker[];
};

export type OrderItem = {
  id: string;
  productId: string | null;
  kind: ProductKind;
  name: string;
  quantity: number;
  unitPriceCents: number;
  unitCostCents: number;
  lineTotalCents: number;
};

export type Order = {
  id: string;
  code: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string | null;
  status: OrderStatus;
  pickupAt: string;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  isPaid: boolean;
  createdAt: string;
  items: OrderItem[];
};

export type PickupSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  booked: number;
  isActive: boolean;
};

export type Reservation = {
  id: string;
  code: string;
  customerName: string;
  status: OrderStatus;
  pickupAt: string;
  totalCents: number;
  itemCount: number;
  notes: string | null;
};

export type FinancialSummary = {
  deliveredOrders: number;
  revenueCents: number;
  cogsCents: number;
  pipelineRevenueCents: number;
  pipelineOrders: number;
  grossProfitCents: number;
  netBalanceCents: number;
  averageTicketCents: number;
};

export type DailyFinancial = {
  day: string;
  revenueCents: number;
  cogsCents: number;
  netCents: number;
};

export type PublicOrder = {
  code: string;
  status: OrderStatus;
  customerName: string;
  pickupAt: string;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  notes: string | null;
  createdAt: string;
  items: {
    name: string;
    kind: ProductKind;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }[];
};

export type AdminSession = {
  userId: string;
  email: string;
};
