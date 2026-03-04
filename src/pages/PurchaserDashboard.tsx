import AppLayout from '@/components/AppLayout';
import KPICard from '@/components/KPICard';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';
import { FileText, Package, ClipboardList, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PurchaserDashboard = () => {
  const { rfqs } = useRFQ();
  const navigate = useNavigate();

  const submitted = rfqs.filter((r) => r.status === 'rfq_submitted').length;
  const quotations = rfqs.filter((r) => r.status === 'quotation_sent').length;
  const inProgress = rfqs.filter((r) => !['rfq_submitted', 'dispatched'].includes(r.status)).length;
  const total = rfqs.length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Purchaser Dashboard</h2>
            <p className="text-sm text-muted-foreground">Track your RFQs and orders</p>
          </div>
          <Button onClick={() => navigate('/purchaser/rfq/new')} className="gap-2">
            <ClipboardList className="w-4 h-4" /> New RFQ
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="RFQs Submitted" value={submitted} icon={FileText} colorIndex={1} />
          <KPICard title="Quotations Received" value={quotations} icon={ClipboardList} colorIndex={2} />
          <KPICard title="Active Orders" value={inProgress} icon={Package} colorIndex={3} />
          <KPICard title="Total Requests" value={total} icon={Clock} colorIndex={4} />
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">My Orders</h3>
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="glass-card p-5 space-y-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/purchaser/orders/${rfq.id}`)}>
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <p className="font-semibold text-foreground">{rfq.productName}</p>
                  <p className="text-xs text-muted-foreground">{rfq.id} • Qty: {rfq.expectedQuantity.toLocaleString()} • Due: {rfq.targetDeliveryDate}</p>
                </div>
                <StatusBadge status={rfq.status} />
              </div>
              <StatusTracker currentStatus={rfq.status} compact />
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default PurchaserDashboard;
