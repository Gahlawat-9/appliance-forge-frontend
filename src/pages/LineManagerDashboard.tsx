import AppLayout from '@/components/AppLayout';
import KPICard from '@/components/KPICard';
import StatusBadge from '@/components/StatusBadge';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';
import { Factory, ClipboardList, CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const LineManagerDashboard = () => {
  const { rfqs, updateStatus } = useRFQ();
  const navigate = useNavigate();

  const sampleProduction = rfqs.filter((r) => ['sample_in_production', 'sample_ready'].includes(r.status));
  const bulkProduction = rfqs.filter((r) => ['in_production', 'qc_check'].includes(r.status));
  const allAssigned = [...sampleProduction, ...bulkProduction];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Line Manager Dashboard</h2>
          <p className="text-sm text-muted-foreground">Manage production and quality control</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="Sample Production" value={sampleProduction.length} icon={ClipboardList} colorIndex={1} />
          <KPICard title="Bulk Production" value={bulkProduction.length} icon={Factory} colorIndex={2} />
          <KPICard title="Total Assigned" value={allAssigned.length} icon={Package} colorIndex={3} />
          <KPICard title="Completed Today" value={2} icon={CheckCircle} colorIndex={4} />
        </div>

        {sampleProduction.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Sample Production</h3>
            {sampleProduction.map((rfq) => (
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

        {bulkProduction.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Bulk Production</h3>
            {bulkProduction.map((rfq) => (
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

export default LineManagerDashboard;
