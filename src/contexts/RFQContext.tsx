import React, { createContext, useContext, useState, ReactNode } from 'react';
import { RFQ, OrderStatus, InventoryItem, PurchaseRequest, Payment, Invoice, BOMItem } from '@/types/manufacturing';
import { mockRFQs, mockInventory, mockPurchaseRequests, mockPayments, mockInvoices } from '@/data/mockData';

interface RFQContextType {
  rfqs: RFQ[];
  inventory: InventoryItem[];
  purchaseRequests: PurchaseRequest[];
  payments: Payment[];
  invoices: Invoice[];
  addRFQ: (rfq: Omit<RFQ, 'id' | 'status' | 'createdAt'>) => void;
  updateStatus: (id: string, status: OrderStatus) => void;
  updateRFQ: (id: string, updates: Partial<RFQ>) => void;
  approveForProduction: (id: string, adminName: string) => void;
  updateInventory: (id: string, updates: Partial<InventoryItem>) => void;
  addPurchaseRequest: (pr: Omit<PurchaseRequest, 'id' | 'createdAt'>) => void;
  updatePurchaseRequest: (id: string, updates: Partial<PurchaseRequest>) => void;
  addPayment: (orderId: string, amount: number, mode: Payment['paymentMode'], reference: string) => void;
  generateInvoice: (rfq: RFQ) => void;
  deductInventoryForProduction: (rfqId: string) => void;
}

const RFQContext = createContext<RFQContextType | undefined>(undefined);

export const RFQProvider = ({ children }: { children: ReactNode }) => {
  const [rfqs, setRfqs] = useState<RFQ[]>(mockRFQs);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>(mockPurchaseRequests);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);

  const addRFQ = (rfq: Omit<RFQ, 'id' | 'status' | 'createdAt'>) => {
    const newRFQ: RFQ = {
      ...rfq,
      id: `RFQ-${String(rfqs.length + 1).padStart(3, '0')}`,
      status: 'rfq_submitted',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setRfqs((prev) => [newRFQ, ...prev]);
  };

  const updateStatus = (id: string, status: OrderStatus) => {
    setRfqs((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const updateRFQ = (id: string, updates: Partial<RFQ>) => {
    setRfqs((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const approveForProduction = (id: string, adminName: string) => {
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, approvedForProduction: true, approvedBy: adminName, approvedAt: new Date().toISOString().split('T')[0] }
          : r
      )
    );
  };

  const updateInventory = (id: string, updates: Partial<InventoryItem>) => {
    setInventory((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const addPurchaseRequest = (pr: Omit<PurchaseRequest, 'id' | 'createdAt'>) => {
    const newPR: PurchaseRequest = {
      ...pr,
      id: `PR-${String(purchaseRequests.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setPurchaseRequests((prev) => [...prev, newPR]);
  };

  const updatePurchaseRequest = (id: string, updates: Partial<PurchaseRequest>) => {
    setPurchaseRequests((prev) => prev.map((pr) => (pr.id === id ? { ...pr, ...updates } : pr)));
  };

  const addPayment = (orderId: string, amount: number, mode: Payment['paymentMode'], reference: string) => {
    setPayments((prev) => {
      const existing = prev.find((p) => p.orderId === orderId);
      if (existing) {
        const newPaid = existing.paidAmount + amount;
        const newStatus = newPaid >= existing.totalAmount ? 'completed' : 'partial';
        return prev.map((p) =>
          p.orderId === orderId
            ? {
                ...p,
                paidAmount: newPaid,
                status: newStatus,
                payments: [...p.payments, { date: new Date().toISOString().split('T')[0], amount, mode, reference }],
              }
            : p
        );
      } else {
        const rfq = rfqs.find((r) => r.id === orderId);
        const total = (rfq?.unitPrice || 0) * (rfq?.expectedQuantity || 0);
        const newPayment: Payment = {
          id: `PAY-${String(prev.length + 1).padStart(3, '0')}`,
          orderId,
          totalAmount: total,
          paidAmount: amount,
          paymentMode: mode,
          status: amount >= total ? 'completed' : 'partial',
          payments: [{ date: new Date().toISOString().split('T')[0], amount, mode, reference }],
        };
        return [...prev, newPayment];
      }
    });
  };

  const generateInvoice = (rfq: RFQ) => {
    const subtotal = (rfq.unitPrice || 0) * rfq.expectedQuantity;
    const gstRate = 18;
    const gstAmount = subtotal * (gstRate / 100);
    const inv: Invoice = {
      id: `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`,
      orderId: rfq.id,
      productName: rfq.productName,
      clientName: rfq.purchaserName,
      clientCompany: rfq.purchaserCompany,
      quantity: rfq.expectedQuantity,
      unitPrice: rfq.unitPrice || 0,
      subtotal,
      gstRate,
      gstAmount,
      totalAmount: subtotal + gstAmount,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setInvoices((prev) => [...prev, inv]);
    setRfqs((prev) => prev.map((r) => (r.id === rfq.id ? { ...r, invoiceGenerated: true } : r)));
  };

  const deductInventoryForProduction = (rfqId: string) => {
    const rfq = rfqs.find((r) => r.id === rfqId);
    if (!rfq?.bom) return;
    setInventory((prev) => {
      const updated = [...prev];
      rfq.bom!.forEach((bomItem) => {
        const idx = updated.findIndex((inv) => inv.name === bomItem.materialName);
        if (idx >= 0) {
          const deduction = bomItem.quantityPerUnit * rfq.expectedQuantity;
          updated[idx] = { ...updated[idx], availableQuantity: Math.max(0, updated[idx].availableQuantity - deduction) };
        }
      });
      return updated;
    });
  };

  return (
    <RFQContext.Provider
      value={{
        rfqs, inventory, purchaseRequests, payments, invoices,
        addRFQ, updateStatus, updateRFQ, approveForProduction,
        updateInventory, addPurchaseRequest, updatePurchaseRequest,
        addPayment, generateInvoice, deductInventoryForProduction,
      }}
    >
      {children}
    </RFQContext.Provider>
  );
};

export const useRFQ = () => {
  const ctx = useContext(RFQContext);
  if (!ctx) throw new Error('useRFQ must be used within RFQProvider');
  return ctx;
};
