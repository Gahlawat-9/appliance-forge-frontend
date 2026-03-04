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
  blueprintUploaded?: boolean;
  quotationUploaded?: boolean;
  bomUploaded?: boolean;
  wiUploaded?: boolean;
  sampleImages?: string[];
  dailyProduction?: { date: string; qty: number }[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
}
