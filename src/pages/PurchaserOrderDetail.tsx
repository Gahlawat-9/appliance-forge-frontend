import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const PurchaserOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { rfqs, updateStatus } = useRFQ();
  const rfq = rfqs.find((r) => r.id === id);

  if (!rfq) {
    return <AppLayout><div className="text-center py-20 text-muted-foreground">Order not found</div></AppLayout>;
  }

  const docs = [
    { label: 'Blueprint', uploaded: rfq.blueprintUploaded },
    { label: 'Quotation', uploaded: rfq.quotationUploaded },
    { label: 'BOM', uploaded: rfq.bomUploaded },
    { label: 'Work Instruction', uploaded: rfq.wiUploaded },
  ];

  const canApproveSample = rfq.status === 'sample_ready';
  const canConfirmOrder = rfq.status === 'sample_approved';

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
            <p className="text-sm text-muted-foreground mt-1">{rfq.id} • Qty: {rfq.expectedQuantity.toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            {canApproveSample && (
              <>
                <Button size="sm" onClick={() => { updateStatus(rfq.id, 'sample_approved'); toast.success('Sample approved!'); }} className="gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Approve Sample
                </Button>
                <Button size="sm" variant="outline" onClick={() => toast.info('Change request sent')} className="gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Request Changes
                </Button>
              </>
            )}
            {canConfirmOrder && (
              <Button size="sm" onClick={() => { updateStatus(rfq.id, 'order_confirmed'); toast.success('Order confirmed!'); }} className="gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Confirm Bulk Order
              </Button>
            )}
          </div>
        </div>

        <StatusTracker currentStatus={rfq.status} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Order Details</h3>
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">Specifications</span><p className="mt-1">{rfq.specifications}</p></div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground">Quantity</span><p className="font-medium">{rfq.expectedQuantity.toLocaleString()}</p></div>
                <div><span className="text-muted-foreground">Delivery Date</span><p className="font-medium">{rfq.targetDeliveryDate}</p></div>
              </div>
              {rfq.pricing && <div><span className="text-muted-foreground">Pricing</span><p className="font-medium text-primary">{rfq.pricing}</p></div>}
            </div>
          </div>

          <div className="glass-card p-5 space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Documents</h3>
            <div className="space-y-3">
              {docs.map((doc) => (
                <div key={doc.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc.label}</span>
                  </div>
                  {doc.uploaded ? (
                    <Button size="sm" variant="outline" className="h-7 text-xs">View</Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">Pending</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default PurchaserOrderDetail;
