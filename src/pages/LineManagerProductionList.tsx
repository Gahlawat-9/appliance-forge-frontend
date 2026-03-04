import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/StatusBadge';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';

const LineManagerProductionList = () => {
  const { rfqs } = useRFQ();
  const navigate = useNavigate();

  const assigned = rfqs.filter((r) =>
    ['sample_in_production', 'sample_ready', 'in_production', 'qc_check'].includes(r.status)
  );

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Production Queue</h2>
          <p className="text-sm text-muted-foreground">All assigned production items</p>
        </div>

        {assigned.length === 0 ? (
          <div className="glass-card p-12 text-center text-muted-foreground">No items in production queue</div>
        ) : (
          <div className="space-y-3">
            {assigned.map((rfq) => (
              <div key={rfq.id} className="glass-card p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/line-manager/production/${rfq.id}`)}>
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{rfq.productName}</p>
                    <p className="text-xs text-muted-foreground">{rfq.id} • Qty: {rfq.expectedQuantity.toLocaleString()}</p>
                  </div>
                  <StatusBadge status={rfq.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default LineManagerProductionList;
