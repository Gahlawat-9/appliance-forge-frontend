export type UserRole = 'admin' | 'purchaser' | 'line_manager';

export type OrderStatus =
  | 'rfq_submitted'
  | 'quotation_sent'
  | 'sample_in_production'
  | 'sample_ready'
  | 'sample_approved'
  | 'order_confirmed'
  | 'in_production'
  | 'qc_check'
  | 'ready_for_dispatch'
  | 'dispatched';

export const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; step: number }> = {
  rfq_submitted: { label: 'RFQ Submitted', color: 'bg-info/15 text-info', step: 1 },
  quotation_sent: { label: 'Quotation Sent', color: 'bg-info/15 text-info', step: 2 },
  sample_in_production: { label: 'Sample In Production', color: 'bg-warning/15 text-warning', step: 3 },
  sample_ready: { label: 'Sample Ready', color: 'bg-warning/15 text-warning', step: 4 },
  sample_approved: { label: 'Sample Approved', color: 'bg-success/15 text-success', step: 5 },
  order_confirmed: { label: 'Order Confirmed', color: 'bg-success/15 text-success', step: 6 },
  in_production: { label: 'In Production', color: 'bg-primary/15 text-primary', step: 7 },
  qc_check: { label: 'QC Check', color: 'bg-warning/15 text-warning', step: 8 },
  ready_for_dispatch: { label: 'Ready for Dispatch', color: 'bg-success/15 text-success', step: 9 },
  dispatched: { label: 'Dispatched', color: 'bg-success/15 text-success', step: 10 },
};

export const ALL_STATUSES: OrderStatus[] = [
  'rfq_submitted', 'quotation_sent', 'sample_in_production', 'sample_ready',
  'sample_approved', 'order_confirmed', 'in_production', 'qc_check',
  'ready_for_dispatch', 'dispatched',
];

export type PaymentStatus = 'pending' | 'partial' | 'completed';
export type PaymentMode = 'upi' | 'bank' | 'cash';
export type PurchaseRequestStatus = 'requested' | 'approved' | 'ordered';

export interface Payment {
  id: string;
  orderId: string;
  totalAmount: number;
  paidAmount: number;
  paymentMode: PaymentMode;
  status: PaymentStatus;
  payments: { date: string; amount: number; mode: PaymentMode; reference: string }[];
}

export interface BOMItem {
  materialName: string;
  quantityPerUnit: number;
  unit: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'raw' | 'finished';
  availableQuantity: number;
  minimumThreshold: number;
  unit: string;
}

export interface PurchaseRequest {
  id: string;
  materialName: string;
  quantity: number;
  unit: string;
  supplierName: string;
  status: PurchaseRequestStatus;
  createdAt: string;
  orderId?: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  productName: string;
  clientName: string;
  clientCompany: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  createdAt: string;
}

export interface RFQ {
  id: string;
  productName: string;
  specifications: string;
  expectedQuantity: number;
  targetDeliveryDate: string;
  notes: string;
  fileName?: string;
  status: OrderStatus;
  createdAt: string;
  purchaserName: string;
  purchaserCompany: string;
  pricing?: string;
  unitPrice?: number;
  blueprintUploaded?: boolean;
  quotationUploaded?: boolean;
  bomUploaded?: boolean;
  wiUploaded?: boolean;
  sampleImages?: string[];
  dailyProduction?: { date: string; qty: number }[];
  bom?: BOMItem[];
  approvedForProduction?: boolean;
  approvedBy?: string;
  approvedAt?: string;
  completedQuantity?: number;
  invoiceGenerated?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
}
