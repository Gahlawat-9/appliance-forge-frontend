import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';

const PurchaserOrders = () => {
  const { rfqs } = useRFQ();
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">My Orders</h2>
          <p className="text-sm text-muted-foreground">All your RFQs and orders in one place</p>
        </div>

        <div className="space-y-4">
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

export default PurchaserOrders;
