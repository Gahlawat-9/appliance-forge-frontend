import AppLayout from '@/components/AppLayout';
import KPICard from '@/components/KPICard';
import StatusBadge from '@/components/StatusBadge';
import { useRFQ } from '@/contexts/RFQContext';
import { useNavigate } from 'react-router-dom';
import { Factory, ClipboardList, CheckCircle, Package, AlertTriangle } from 'lucide-react';

const LineManagerDashboard = () => {
  const { rfqs, inventory } = useRFQ();
  const navigate = useNavigate();

  const sampleProduction = rfqs.filter((r) => ['sample_in_production', 'sample_ready'].includes(r.status));
  const bulkProduction = rfqs.filter((r) => ['in_production', 'qc_check'].includes(r.status));
  const allAssigned = [...sampleProduction, ...bulkProduction];
  const lowStockCount = inventory.filter((i) => i.availableQuantity < i.minimumThreshold).length;

  const totalCompleted = rfqs.reduce((sum, r) => sum + (r.completedQuantity || 0), 0);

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
          <KPICard title="Units Completed" value={totalCompleted} icon={CheckCircle} colorIndex={3} />
          <KPICard title="Low Stock Items" value={lowStockCount} icon={AlertTriangle} colorIndex={4} />
        </div>

        {lowStockCount > 0 && (
          <div className="glass-card p-4 border-l-4 border-l-destructive">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">{lowStockCount} raw material(s) below minimum threshold</span>
            </div>
          </div>
        )}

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
            {bulkProduction.map((rfq) => {
              const completed = rfq.completedQuantity || 0;
              const progress = Math.round((completed / rfq.expectedQuantity) * 100);
              return (
                <div key={rfq.id} className="glass-card p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/line-manager/production/${rfq.id}`)}>
                  <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                    <div>
                      <p className="font-semibold text-foreground">{rfq.productName}</p>
                      <p className="text-xs text-muted-foreground">{rfq.id} • {completed}/{rfq.expectedQuantity.toLocaleString()} units</p>
                    </div>
                    <StatusBadge status={rfq.status} />
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{progress}% complete</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default LineManagerDashboard;
