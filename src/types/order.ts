export type OrderPackageStatus =
  | 'Order Placed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface TrackingCheckpoint {
  title: string;
  description: string;
  date: string;
  time: string;
  isCompleted: boolean;
}

export interface OrderPackageItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  image: string;
  quantity: number;
  price: number;
  color?: string;
  size?: string;
}

export interface OrderPackage {
  packageId: string;
  packageNumber: number;
  totalPackages: number;
  vendorId: string;
  vendorName: string;
  vendorSlug: string;
  vendorLogo?: string;
  status: OrderPackageStatus;
  stepIndex: number; // 0: Placed, 1: Processing, 2: Shipped, 3: Out for Delivery, 4: Delivered
  carrierName: string;
  trackingNumber: string;
  estimatedDeliveryDate: string;
  deliveredDate?: string;
  items: OrderPackageItem[];
  subtotal: number;
  shippingFee: number;
  checkpoints: TrackingCheckpoint[];
}

export interface MarketplaceOrder {
  id: string; // e.g. "ORD-894102"
  createdAt: string; // e.g. "Nov 14, 2026"
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    region: string;
    zipCode: string;
  };
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending Cash on Delivery' | 'Pending Payment';
  packages: OrderPackage[];
  subtotal: number;
  totalDiscount: number;
  shippingTotal: number;
  grandTotal: number;
}
