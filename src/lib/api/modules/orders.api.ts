import { apiClient } from '../client';
import { ApiSuccessResponse } from '@/types/auth';
import { MarketplaceOrder, OrderPackageStatus } from '@/types/order';

export interface BackendOrderItemDto {
  id: number;
  uuid: string;
  product_id: number;
  product_name: string;
  product_sku?: string | null;
  product_image?: string | null;
  unit_price: number;
  quantity: number;
  subtotal: number;
  fulfillment_status?: string;
}

export interface BackendOrderPackageDto {
  uuid: string;
  package_number: string;
  warehouse?: { name: string; code?: string; city?: string } | null;
  status: string;
  courier_name?: string | null;
  tracking_number?: string | null;
  items?: BackendOrderItemDto[];
}

export interface BackendOrderDto {
  id: number;
  uuid: string;
  order_number: string;
  group_id?: string | null;
  status: string;
  status_label?: string;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  shipping_charge: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  tracking_number?: string | null;
  shipping_carrier?: string | null;
  tracking_token?: string | null;
  can_be_customer_cancelled?: boolean;
  created_at?: string;
  vendor?: { id: number; uuid: string; shop_name: string } | null;
  shipping_address?: {
    name?: string;
    phone?: string;
    email?: string;
    address_line1?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  items?: BackendOrderItemDto[];
  packages?: BackendOrderPackageDto[];
  shipments?: Array<{
    uuid: string;
    status: string;
    tracking_number: string;
    tracking_url?: string | null;
    courier?: { name: string; display_name?: string | null } | null;
    tracking_histories?: Array<{
      status: string;
      description?: string | null;
      location?: string | null;
      tracked_at?: string;
    }>;
  }>;
  status_histories?: Array<{
    new_status: string;
    notes?: string | null;
    created_at?: string;
  }>;
}

function mapStatusToPackageStatus(status: string): OrderPackageStatus {
  switch (status) {
    case 'delivered':
      return 'Delivered';
    case 'out_for_delivery':
      return 'Out for Delivery';
    case 'shipped':
      return 'Shipped';
    case 'cancelled':
    case 'refunded':
      return 'Cancelled';
    case 'confirmed':
    case 'processing':
    case 'packed':
    case 'ready_to_ship':
      return 'Processing';
    default:
      return 'Order Placed';
  }
}

function mapStepIndex(status: string): number {
  switch (status) {
    case 'delivered':
      return 4;
    case 'out_for_delivery':
      return 3;
    case 'shipped':
      return 2;
    case 'confirmed':
    case 'processing':
    case 'packed':
    case 'ready_to_ship':
      return 1;
    default:
      return 0;
  }
}

export function mapBackendOrderToMarketplaceOrder(dto: BackendOrderDto): MarketplaceOrder & {
  rawStatus: string;
  statusLabel: string;
  canBeCancelled: boolean;
  /** Backend order uuid, needed to resume a payment that has not completed. */
  uuid: string;
  paymentMethodRaw: string;
  paymentStatusRaw: string;
} {
  const pkgStatus = mapStatusToPackageStatus(dto.status);
  const stepIndex = mapStepIndex(dto.status);
  const items = dto.items || [];
  const backendPkgs = dto.packages && dto.packages.length > 0 ? dto.packages : null;

  const primaryShipment = dto.shipments && dto.shipments.length > 0 ? dto.shipments[0] : null;
  const trackingHistories = (dto.shipments || []).flatMap((s) =>
    (s.tracking_histories || []).map((th) => ({
      title: `${th.status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}${th.location ? ` (${th.location})` : ''}`,
      description: th.description || `Shipment ${s.tracking_number} updated to ${th.status.replace(/_/g, ' ')}`,
      date: th.tracked_at ? new Date(th.tracked_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
      time: th.tracked_at ? new Date(th.tracked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
      isCompleted: true,
    }))
  );

  const statusCheckpoints = (dto.status_histories || []).map((h) => ({
    title: h.new_status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    description: h.notes || `Order moved to ${h.new_status.replace(/_/g, ' ')}`,
    date: h.created_at ? new Date(h.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    time: h.created_at ? new Date(h.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    isCompleted: true,
  }));

  const checkpoints = trackingHistories.length > 0 ? [...statusCheckpoints, ...trackingHistories] : statusCheckpoints;

  const mappedPackages = backendPkgs
    ? backendPkgs.map((pkg, idx) => ({
        packageId: pkg.package_number,
        packageNumber: idx + 1,
        totalPackages: backendPkgs.length,
        vendorId: String(dto.vendor?.id || '1'),
        vendorName: dto.vendor?.shop_name || pkg.warehouse?.name || 'Marketplace Store',
        vendorSlug: dto.vendor?.uuid || 'store',
        status: mapStatusToPackageStatus(pkg.status),
        stepIndex: mapStepIndex(pkg.status),
        carrierName: pkg.courier_name || primaryShipment?.courier?.display_name || primaryShipment?.courier?.name || dto.shipping_carrier || 'Standard Courier',
        trackingNumber: pkg.tracking_number || primaryShipment?.tracking_number || dto.tracking_number || dto.tracking_token || 'Pending',
        estimatedDeliveryDate: '2 - 4 Business Days',
        items: (pkg.items && pkg.items.length > 0 ? pkg.items : items).map((it) => ({
          id: it.uuid,
          productId: String(it.product_id),
          title: it.product_name,
          slug: it.product_sku || String(it.product_id),
          image: it.product_image || '/images/product/1.jpg',
          quantity: it.quantity,
          price: Number(it.unit_price),
        })),
        subtotal: Number(dto.subtotal),
        shippingFee: Number(dto.shipping_charge),
        checkpoints: checkpoints.length ? checkpoints : [{ title: 'Order Placed', description: 'Confirmed in system.', date: '', time: '', isCompleted: true }],
      }))
    : [
        {
          packageId: `PKG-${dto.order_number}`,
          packageNumber: 1,
          totalPackages: 1,
          vendorId: String(dto.vendor?.id || '1'),
          vendorName: dto.vendor?.shop_name || 'Marketplace Store',
          vendorSlug: dto.vendor?.uuid || 'store',
          status: pkgStatus,
          stepIndex,
          carrierName: primaryShipment?.courier?.display_name || primaryShipment?.courier?.name || dto.shipping_carrier || 'Standard Courier',
          trackingNumber: primaryShipment?.tracking_number || dto.tracking_number || dto.tracking_token || 'Pending',
          estimatedDeliveryDate: '2 - 4 Business Days',
          items: items.map((it) => ({
            id: it.uuid,
            productId: String(it.product_id),
            title: it.product_name,
            slug: it.product_sku || String(it.product_id),
            image: it.product_image || '/images/product/1.jpg',
            quantity: it.quantity,
            price: Number(it.unit_price),
          })),
          subtotal: Number(dto.subtotal),
          shippingFee: Number(dto.shipping_charge),
          checkpoints: checkpoints.length ? checkpoints : [{ title: 'Order Placed', description: 'Order placed and awaiting vendor confirmation.', date: '', time: '', isCompleted: true }],
        },
      ];

  return {
    id: dto.order_number,
    createdAt: dto.created_at ? new Date(dto.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    customerName: dto.shipping_address?.name || 'Customer',
    customerEmail: dto.shipping_address?.email || '',
    customerPhone: dto.shipping_address?.phone || '',
    shippingAddress: {
      fullName: dto.shipping_address?.name || 'Customer',
      phone: dto.shipping_address?.phone || '',
      street: dto.shipping_address?.address_line1 || '',
      city: dto.shipping_address?.city || '',
      region: dto.shipping_address?.state || dto.shipping_address?.country || '',
      zipCode: dto.shipping_address?.postal_code || '',
    },
    paymentMethod: dto.payment_method === 'cod' ? 'Cash on Delivery (COD)' : dto.payment_method.toUpperCase(),
    paymentStatus:
      dto.payment_status === 'paid'
        ? 'Paid'
        : dto.payment_method === 'cod'
        ? 'Pending Cash on Delivery'
        : 'Pending Payment',
    packages: mappedPackages,
    subtotal: Number(dto.subtotal),
    totalDiscount: Number(dto.discount_amount || 0),
    shippingTotal: Number(dto.shipping_charge || 0),
    grandTotal: Number(dto.total_amount),
    rawStatus: dto.status,
    statusLabel: dto.status_label || dto.status.replace(/_/g, ' '),
    canBeCancelled: Boolean(dto.can_be_customer_cancelled),
    uuid: dto.uuid,
    paymentMethodRaw: dto.payment_method,
    paymentStatusRaw: dto.payment_status,
  };
}

export const ordersApi = {
  list(token: string, page = 1): Promise<ApiSuccessResponse<BackendOrderDto[]>> {
    return apiClient<ApiSuccessResponse<BackendOrderDto[]>>(`orders?page=${page}&per_page=20`, {
      method: 'GET',
      token,
    });
  },

  show(token: string, orderNumber: string): Promise<ApiSuccessResponse<BackendOrderDto>> {
    return apiClient<ApiSuccessResponse<BackendOrderDto>>(`orders/${orderNumber}`, {
      method: 'GET',
      token,
    });
  },

  requestCancel(token: string, orderNumber: string, reason: string): Promise<ApiSuccessResponse<unknown>> {
    return apiClient<ApiSuccessResponse<unknown>>(`orders/${orderNumber}/cancel-request`, {
      method: 'POST',
      token,
      body: JSON.stringify({ reason }),
    });
  },
};

export interface BackendReturnItemDto {
  uuid: string;
  order_item_uuid?: string | null;
  product_name?: string | null;
  product_sku?: string | null;
  product_image?: string | null;
  quantity: number;
  condition_reported?: string | null;
  qc_outcome: string;
  restocked_quantity: number;
  unit_refund_amount: number;
}

export interface BackendReturnRequestDto {
  uuid: string;
  rma_number: string;
  status: string;
  reason_code: string;
  reason_details?: string | null;
  resolution_type: string;
  refund_amount: number;
  refunded_amount: number;
  return_tracking_number?: string | null;
  vendor_notes?: string | null;
  admin_notes?: string | null;
  qc_notes?: string | null;
  created_at?: string;
  order?: {
    uuid: string;
    order_number: string;
    status: string;
    total_amount: number;
  } | null;
  vendor?: { uuid: string; shop_name: string } | null;
  warehouse?: { uuid: string; name: string; code: string } | null;
  items?: BackendReturnItemDto[];
}

export const returnsApi = {
  list(token: string, page = 1): Promise<ApiSuccessResponse<BackendReturnRequestDto[]>> {
    return apiClient<ApiSuccessResponse<BackendReturnRequestDto[]>>(`returns?page=${page}&per_page=20`, {
      method: 'GET',
      token,
    });
  },

  create(
    token: string,
    orderNumber: string,
    payload: {
      reason_code: string;
      reason_details?: string;
      resolution_type?: 'refund' | 'store_credit' | 'replacement';
      evidence_images?: string[];
      items: Array<{ order_item_uuid: string; quantity: number; condition_reported?: string }>;
    }
  ): Promise<ApiSuccessResponse<BackendReturnRequestDto>> {
    return apiClient<ApiSuccessResponse<BackendReturnRequestDto>>(`orders/${orderNumber}/returns`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  dispute(token: string, rmaUuid: string, reason: string): Promise<ApiSuccessResponse<BackendReturnRequestDto>> {
    return apiClient<ApiSuccessResponse<BackendReturnRequestDto>>(`returns/${rmaUuid}/dispute`, {
      method: 'POST',
      token,
      body: JSON.stringify({ reason }),
    });
  },
};
