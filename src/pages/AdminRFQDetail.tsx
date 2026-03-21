import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useAuth } from '@/contexts/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ALL_STATUSES, OrderStatus, ORDER_STATUS_CONFIG } from '@/types/manufacturing';
import { ArrowLeft, FileText, Upload, Send, CheckCircle, ShieldCheck, ShieldX, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useState } from 'react';

const AdminRFQDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { rfqs, updateRFQ, updateStatus, approveForProduction, payments } = useRFQ();
  const rfq = rfqs.find((r) => r.id === id);
  const payment = payments.find((p) => p.orderId === id);

  if (!rfq) {
    return <AppLayout><div className="text-center py-20 text-muted-foreground">RFQ not found</div></AppLayout>;
  }

  const handleUpload = (docType: string) => {
    const key = `${docType}Uploaded` as keyof typeof rfq;
    updateRFQ(rfq.id, { [key]: true });
    toast.success(`${docType.charAt(0).toUpperCase() + docType.slice(1)} uploaded successfully`);
  };

  const handleAdvanceStatus = () => {
    const currentIdx = ALL_STATUSES.indexOf(rfq.status);
    if (currentIdx < ALL_STATUSES.length - 1) {
      const next = ALL_STATUSES[currentIdx + 1];
      // Block production if not approved
      if (next === 'in_production' && !rfq.approvedForProduction) {
        toast.error('Order must be approved before starting production');
        return;
      }
      updateStatus(rfq.id, next);
      toast.success(`Status updated to ${ORDER_STATUS_CONFIG[next].label}`);
    }
  };

  const handleApprove = () => {
    if (user) {
      approveForProduction(rfq.id, user.name);
      toast.success('Order approved for production');
    }
  };

  const docItems = [
    { key: 'blueprint', label: 'Blueprint (PDF)', uploaded: rfq.blueprintUploaded },
    { key: 'quotation', label: 'Quotation (PDF)', uploaded: rfq.quotationUploaded },
    { key: 'bom', label: 'BOM Document', uploaded: rfq.bomUploaded },
    { key: 'wi', label: 'Work Instruction', uploaded: rfq.wiUploaded },
  ];

  const canApprove = ['order_confirmed', 'sample_approved'].includes(rfq.status) && !rfq.approvedForProduction;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-foreground">{rfq.productName}</h2>
              <StatusBadge status={rfq.status} />
            </div>
            <p className="text-sm text-muted-foreground mt-1">{rfq.id} • {rfq.purchaserCompany} • {rfq.purchaserName}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {canApprove && (
              <Button onClick={handleApprove} size="sm" variant="outline" className="gap-1 border-success text-success hover:bg-success/10">
                <ShieldCheck className="w-3.5 h-3.5" /> Approve for Production
              </Button>
            )}
            <Button onClick={handleAdvanceStatus} size="sm" className="gap-2">
              <Send className="w-3.5 h-3.5" /> Advance Status
            </Button>
          </div>
        </div>

        {/* Approval Status */}
        {rfq.approvedForProduction && (
          <div className="glass-card p-4 border-l-4 border-l-success">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-success" />
              <span className="text-sm font-medium text-success">Approved for Production</span>
              <span className="text-xs text-muted-foreground ml-2">by {rfq.approvedBy} on {rfq.approvedAt}</span>
            </div>
          </div>
        )}

        <StatusTracker currentStatus={rfq.status} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Details */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">RFQ Details</h3>
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">Specifications:</span><p className="mt-1">{rfq.specifications}</p></div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Quantity</span><p className="font-medium">{rfq.expectedQuantity.toLocaleString()}</p></div>
                <div><span className="text-muted-foreground">Delivery Date</span><p className="font-medium">{rfq.targetDeliveryDate}</p></div>
              </div>
              {rfq.pricing && <div><span className="text-muted-foreground">Pricing</span><p className="font-medium text-primary">{rfq.pricing}</p></div>}
              {rfq.completedQuantity !== undefined && (
                <div>
                  <span className="text-muted-foreground">Completed</span>
                  <p className="font-medium">{rfq.completedQuantity} / {rfq.expectedQuantity} ({Math.round((rfq.completedQuantity / rfq.expectedQuantity) * 100)}%)</p>
                  <div className="w-full bg-muted rounded-full h-2 mt-1">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${(rfq.completedQuantity / rfq.expectedQuantity) * 100}%` }} />
                  </div>
                </div>
              )}
              {rfq.notes && <div><span className="text-muted-foreground">Notes</span><p className="mt-1 text-muted-foreground">{rfq.notes}</p></div>}
            </div>
          </div>

          {/* Documents */}
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Documents</h3>
            <div className="space-y-3">
              {docItems.map((doc) => (
                <div key={doc.key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc.label}</span>
                  </div>
                  {doc.uploaded ? (
                    <span className="flex items-center gap-1 text-xs text-success font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> Uploaded
                    </span>
                  ) : (
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => handleUpload(doc.key)}>
                      <Upload className="w-3 h-3" /> Upload
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* BOM */}
          {rfq.bom && rfq.bom.length > 0 && (
            <div className="glass-card p-5 space-y-4 lg:col-span-2">
              <h3 className="text-sm font-semibold text-foreground">Bill of Materials (BOM)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left p-2 font-medium text-muted-foreground">Material</th>
                      <th className="text-left p-2 font-medium text-muted-foreground">Qty/Unit</th>
                      <th className="text-left p-2 font-medium text-muted-foreground">Unit</th>
                      <th className="text-left p-2 font-medium text-muted-foreground">Total Required</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rfq.bom.map((item, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="p-2 font-medium">{item.materialName}</td>
                        <td className="p-2">{item.quantityPerUnit}</td>
                        <td className="p-2 text-muted-foreground">{item.unit}</td>
                        <td className="p-2 font-medium">{(item.quantityPerUnit * rfq.expectedQuantity).toLocaleString()} {item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment Info */}
          {payment && (
            <div className="glass-card p-5 space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Payment Status</h3>
                <span className={`status-badge ${
                  payment.status === 'completed' ? 'bg-success/15 text-success' :
                  payment.status === 'partial' ? 'bg-warning/15 text-warning' :
                  'bg-destructive/15 text-destructive'
                }`}>
                  {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><p className="text-muted-foreground">Total</p><p className="font-semibold">₹{payment.totalAmount.toLocaleString()}</p></div>
                <div><p className="text-muted-foreground">Paid</p><p className="font-semibold text-success">₹{payment.paidAmount.toLocaleString()}</p></div>
                <div><p className="text-muted-foreground">Pending</p><p className="font-semibold text-warning">₹{(payment.totalAmount - payment.paidAmount).toLocaleString()}</p></div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className={`h-2 rounded-full transition-all ${payment.status === 'completed' ? 'bg-success' : 'bg-primary'}`} style={{ width: `${(payment.paidAmount / payment.totalAmount) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminRFQDetail;
