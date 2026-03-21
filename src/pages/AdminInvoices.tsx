import AppLayout from '@/components/AppLayout';
import { useRFQ } from '@/contexts/RFQContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { FileText, Download, IndianRupee } from 'lucide-react';

const AdminInvoices = () => {
  const { invoices, rfqs, generateInvoice } = useRFQ();

  const eligibleForInvoice = rfqs.filter(
    (r) => ['ready_for_dispatch', 'dispatched'].includes(r.status) && !r.invoiceGenerated && r.unitPrice
  );

  const handleDownload = (inv: typeof invoices[0]) => {
    const content = `
INVOICE: ${inv.id}
Date: ${inv.createdAt}
──────────────────────────────
BILL TO:
${inv.clientName}
${inv.clientCompany}
──────────────────────────────
PRODUCT: ${inv.productName}
Quantity: ${inv.quantity}
Unit Price: ₹${inv.unitPrice.toLocaleString()}
Subtotal: ₹${inv.subtotal.toLocaleString()}
GST (${inv.gstRate}%): ₹${inv.gstAmount.toLocaleString()}
──────────────────────────────
TOTAL: ₹${inv.totalAmount.toLocaleString()}
──────────────────────────────
ElectraWorks Pvt Ltd
GST: 27XXXXX1234X1ZX
    `.trim();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Invoice downloaded');
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Invoices & Billing</h2>
          <p className="text-sm text-muted-foreground">Generate and manage invoices with GST</p>
        </div>

        {eligibleForInvoice.length > 0 && (
          <div className="glass-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Generate Invoice</h3>
            <div className="space-y-2">
              {eligibleForInvoice.map((rfq) => (
                <div key={rfq.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                  <div>
                    <p className="text-sm font-medium">{rfq.productName}</p>
                    <p className="text-xs text-muted-foreground">{rfq.id} • {rfq.expectedQuantity} units @ {rfq.pricing}</p>
                  </div>
                  <Button size="sm" className="h-7 text-xs gap-1" onClick={() => { generateInvoice(rfq); toast.success('Invoice generated'); }}>
                    <FileText className="w-3 h-3" /> Generate
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="glass-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">All Invoices</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Invoice #</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Order</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Client</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Subtotal</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">GST</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Total</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono text-xs text-primary">{inv.id}</td>
                    <td className="p-3 font-medium">{inv.productName}</td>
                    <td className="p-3 text-muted-foreground">{inv.clientCompany}</td>
                    <td className="p-3">₹{inv.subtotal.toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">₹{inv.gstAmount.toLocaleString()}</td>
                    <td className="p-3 font-semibold text-primary">₹{inv.totalAmount.toLocaleString()}</td>
                    <td className="p-3 text-muted-foreground">{inv.createdAt}</td>
                    <td className="p-3">
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => handleDownload(inv)}>
                        <Download className="w-3 h-3" /> Download
                      </Button>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No invoices yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminInvoices;
