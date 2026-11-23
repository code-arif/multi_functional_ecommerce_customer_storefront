export type ReturnStatus =
  | 'Under Review'
  | 'Return Approved'
  | 'Package In Transit'
  | 'Refund Completed'
  | 'Rejected'
  | 'Cancelled';

export type ReturnResolution = 'refund_original' | 'refund_wallet' | 'replacement';

export interface ReturnItem {
  id: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
}

export interface ReturnRequest {
  id: string; // e.g. "RET-894102"
  orderId: string;
  packageId: string;
  vendorId: string;
  vendorName: string;
  vendorSlug: string;
  createdAt: string;
  status: ReturnStatus;
  stepIndex: number; // 0: Under Review, 1: Approved, 2: Return In Transit, 3: Refund Completed
  reason: string;
  resolution: ReturnResolution;
  comments: string;
  photos: string[];
  refundAmount: number;
  returnTrackingCode?: string;
  returnCarrier?: string;
  items: ReturnItem[];
}
