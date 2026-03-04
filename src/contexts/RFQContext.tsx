import React, { createContext, useContext, useState, ReactNode } from 'react';
import { RFQ, OrderStatus } from '@/types/manufacturing';
import { mockRFQs } from '@/data/mockData';

interface RFQContextType {
  rfqs: RFQ[];
  addRFQ: (rfq: Omit<RFQ, 'id' | 'status' | 'createdAt'>) => void;
  updateStatus: (id: string, status: OrderStatus) => void;
  updateRFQ: (id: string, updates: Partial<RFQ>) => void;
}

const RFQContext = createContext<RFQContextType | undefined>(undefined);

export const RFQProvider = ({ children }: { children: ReactNode }) => {
  const [rfqs, setRfqs] = useState<RFQ[]>(mockRFQs);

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

  return (
    <RFQContext.Provider value={{ rfqs, addRFQ, updateStatus, updateRFQ }}>
      {children}
    </RFQContext.Provider>
  );
};

export const useRFQ = () => {
  const ctx = useContext(RFQContext);
  if (!ctx) throw new Error('useRFQ must be used within RFQProvider');
  return ctx;
};
