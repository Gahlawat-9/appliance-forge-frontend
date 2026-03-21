import AppLayout from '@/components/AppLayout';
import { useRFQ } from '@/contexts/RFQContext';
import { useState } from 'react';
import { ShoppingCart, CheckCircle, Clock, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { PurchaseRequestStatus } from '@/types/manufacturing';

const statusColors: Record<PurchaseRequestStatus, string> = {
  requested: 'bg-warning/15 text-warning',
  approved: 'bg-info/15 text-info',
  ordered: 'bg-success/15 text-success',
};

const AdminPurchase = () => {
  const { purchaseRequests, updatePurchaseRequest, inventory, updateInventory } = useRFQ();

  const handleApprove = (id: string) => {
    updatePurchaseRequest(id, { status: 'approved' });
    toast.success('Purchase request approved');
  };

  const handleMarkOrdered = (id: string) => {
    const pr = purchaseRequests.find((p) => p.id === id);
    if (!pr) return;
    updatePurchaseRequest(id, { status: 'ordered' });
    // Add to inventory
    const invItem = inventory.find((i) => i.name === pr.materialName);
    if (invItem) {
      updateInventory(invItem.id, { availableQuantity: invItem.availableQuantity + pr.quantity });
    }
    toast.success('Purchase order placed & inventory updated');
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Purchase Management</h2>
          <p className="text-sm text-muted-foreground">Manage purchase requests and orders</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10"><Clock className="w-4 h-4 text-warning" /></div>
            <div><p className="text-xs text-muted-foreground">Requested</p><p className="text-lg font-bold">{purchaseRequests.filter((p) => p.status === 'requested').length}</p></div>
          </div>
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10"><CheckCircle className="w-4 h-4 text-info" /></div>
            <div><p className="text-xs text-muted-foreground">Approved</p><p className="text-lg font-bold">{purchaseRequests.filter((p) => p.status === 'approved').length}</p></div>
          </div>
          <div className="glass-card p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10"><Package className="w-4 h-4 text-success" /></div>
            <div><p className="text-xs text-muted-foreground">Ordered</p><p className="text-lg font-bold">{purchaseRequests.filter((p) => p.status === 'ordered').length}</p></div>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Material</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Quantity</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Supplier</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchaseRequests.map((pr) => (
                  <tr key={pr.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono text-xs text-primary">{pr.id}</td>
                    <td className="p-3 font-medium">{pr.materialName}</td>
                    <td className="p-3">{pr.quantity} {pr.unit}</td>
                    <td className="p-3 text-muted-foreground">{pr.supplierName}</td>
                    <td className="p-3"><span className={`status-badge ${statusColors[pr.status]}`}>{pr.status.charAt(0).toUpperCase() + pr.status.slice(1)}</span></td>
                    <td className="p-3 text-muted-foreground">{pr.createdAt}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        {pr.status === 'requested' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleApprove(pr.id)}>Approve</Button>
                        )}
                        {pr.status === 'approved' && (
                          <Button size="sm" className="h-7 text-xs" onClick={() => handleMarkOrdered(pr.id)}>Convert to PO</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminPurchase;
