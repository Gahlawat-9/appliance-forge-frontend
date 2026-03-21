import AppLayout from '@/components/AppLayout';
import { useRFQ } from '@/contexts/RFQContext';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { IndianRupee, CreditCard } from 'lucide-react';
import { PaymentMode } from '@/types/manufacturing';

const AdminPayments = () => {
  const { payments, rfqs, addPayment } = useRFQ();
  const [selectedOrder, setSelectedOrder] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('bank');
  const [reference, setReference] = useState('');

  const ordersWithPricing = rfqs.filter(
    (r) => r.unitPrice && ['order_confirmed', 'in_production', 'qc_check', 'ready_for_dispatch', 'dispatched'].includes(r.status)
  );

  const totalRevenue = payments.reduce((sum, p) => sum + p.paidAmount, 0);
  const totalPending = payments.reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);

  const handleAddPayment = () => {
    if (!selectedOrder || !amount || !reference) {
      toast.error('Fill all fields');
      return;
    }
    addPayment(selectedOrder, parseFloat(amount), mode, reference);
    setAmount('');
    setReference('');
    toast.success('Payment recorded');
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Payment Tracking</h2>
          <p className="text-sm text-muted-foreground">Track payments and outstanding balances</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-4 border-l-4 border-l-success">
            <p className="text-xs text-muted-foreground">Total Received</p>
            <p className="text-xl font-bold text-success">₹{totalRevenue.toLocaleString()}</p>
          </div>
          <div className="glass-card p-4 border-l-4 border-l-warning">
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="text-xl font-bold text-warning">₹{totalPending.toLocaleString()}</p>
          </div>
          <div className="glass-card p-4 border-l-4 border-l-primary">
            <p className="text-xs text-muted-foreground">Total Orders Value</p>
            <p className="text-xl font-bold text-primary">₹{(totalRevenue + totalPending).toLocaleString()}</p>
          </div>
        </div>

        {/* Record Payment */}
        <div className="glass-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Record Payment</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={selectedOrder}
              onChange={(e) => setSelectedOrder(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select Order</option>
              {ordersWithPricing.map((r) => (
                <option key={r.id} value={r.id}>{r.id} - {r.productName}</option>
              ))}
            </select>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (₹)" className="px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className="px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring">
              <option value="bank">Bank Transfer</option>
              <option value="upi">UPI</option>
              <option value="cash">Cash</option>
            </select>
            <input type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference #" className="px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
            <Button onClick={handleAddPayment} className="gap-1"><CreditCard className="w-3.5 h-3.5" /> Record</Button>
          </div>
        </div>

        {/* Payment History */}
        <div className="space-y-4">
          {payments.map((payment) => {
            const rfq = rfqs.find((r) => r.id === payment.orderId);
            const pending = payment.totalAmount - payment.paidAmount;
            return (
              <div key={payment.id} className="glass-card p-5 space-y-4">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{rfq?.productName || payment.orderId}</p>
                    <p className="text-xs text-muted-foreground">{payment.orderId}</p>
                  </div>
                  <span className={`status-badge ${
                    payment.status === 'completed' ? 'bg-success/15 text-success' :
                    payment.status === 'partial' ? 'bg-warning/15 text-warning' :
                    'bg-destructive/15 text-destructive'
                  }`}>
                    {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div><p className="text-muted-foreground">Total</p><p className="font-medium">₹{payment.totalAmount.toLocaleString()}</p></div>
                  <div><p className="text-muted-foreground">Paid</p><p className="font-medium text-success">₹{payment.paidAmount.toLocaleString()}</p></div>
                  <div><p className="text-muted-foreground">Pending</p><p className={`font-medium ${pending > 0 ? 'text-warning' : 'text-success'}`}>₹{pending.toLocaleString()}</p></div>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${payment.status === 'completed' ? 'bg-success' : 'bg-primary'}`}
                    style={{ width: `${(payment.paidAmount / payment.totalAmount) * 100}%` }}
                  />
                </div>
                {/* Payment entries */}
                <div className="space-y-1">
                  {payment.payments.map((p, i) => (
                    <div key={i} className="flex justify-between text-xs p-2 rounded bg-muted/50">
                      <span className="text-muted-foreground">{p.date} • {p.mode.toUpperCase()} • {p.reference}</span>
                      <span className="font-medium">₹{p.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminPayments;
