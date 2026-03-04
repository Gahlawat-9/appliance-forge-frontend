import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTracker from '@/components/StatusTracker';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';

const AdminOrders = () => {
  const { rfqs } = useRFQ();
  const navigate = useNavigate();

  const orders = rfqs.filter((r) =>
    ['order_confirmed', 'in_production', 'qc_check', 'ready_for_dispatch', 'dispatched'].includes(r.status)
  );

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Orders</h2>
          <p className="text-sm text-muted-foreground">Track confirmed orders through production</p>
        </div>

        {orders.length === 0 ? (
          <div className="glass-card p-12 text-center text-muted-foreground">No confirmed orders yet</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="glass-card p-5 space-y-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/admin/rfqs/${order.id}`)}>
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{order.productName}</p>
                    <p className="text-xs text-muted-foreground">{order.id} • {order.purchaserCompany} • Qty: {order.expectedQuantity.toLocaleString()}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <StatusTracker currentStatus={order.status} compact />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminOrders;
