import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ALL_STATUSES, OrderStatus, ORDER_STATUS_CONFIG } from '@/types/manufacturing';
import { ArrowLeft, FileText, Upload, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminRFQDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { rfqs, updateRFQ, updateStatus } = useRFQ();
  const rfq = rfqs.find((r) => r.id === id);

  if (!rfq) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">RFQ not found</div>
      </AppLayout>
    );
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
      updateStatus(rfq.id, next);
      toast.success(`Status updated to ${ORDER_STATUS_CONFIG[next].label}`);
    }
  };

  const docItems = [
    { key: 'blueprint', label: 'Blueprint (PDF)', uploaded: rfq.blueprintUploaded },
    { key: 'quotation', label: 'Quotation (PDF)', uploaded: rfq.quotationUploaded },
    { key: 'bom', label: 'BOM Document', uploaded: rfq.bomUploaded },
    { key: 'wi', label: 'Work Instruction', uploaded: rfq.wiUploaded },
  ];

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
          <Button onClick={handleAdvanceStatus} size="sm" className="gap-2">
            <Send className="w-3.5 h-3.5" /> Advance Status
          </Button>
        </div>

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
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminRFQDetail;
