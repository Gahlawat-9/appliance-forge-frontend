import AppLayout from '@/components/AppLayout';
import KPICard from '@/components/KPICard';
import StatusBadge from '@/components/StatusBadge';
import { useRFQ } from '@/contexts/RFQContext';
import { FileText, Package, Truck, ClipboardList } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { rfqs } = useRFQ();
  const navigate = useNavigate();

  const newRfqs = rfqs.filter((r) => r.status === 'rfq_submitted').length;
  const samplesPending = rfqs.filter((r) => ['sample_in_production', 'sample_ready'].includes(r.status)).length;
  const inProd = rfqs.filter((r) => r.status === 'in_production').length;
  const readyDispatch = rfqs.filter((r) => r.status === 'ready_for_dispatch').length;

  const chartData = [
    { day: 'Mon', units: 45 },
    { day: 'Tue', units: 52 },
    { day: 'Wed', units: 48 },
    { day: 'Thu', units: 55 },
    { day: 'Fri', units: 50 },
    { day: 'Sat', units: 38 },
    { day: 'Sun', units: 20 },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Admin Dashboard</h2>
          <p className="text-sm text-muted-foreground">Overview of manufacturing operations</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="New RFQs" value={newRfqs} icon={ClipboardList} colorIndex={1} />
          <KPICard title="Samples Pending" value={samplesPending} icon={FileText} colorIndex={2} />
          <KPICard title="In Production" value={inProd} icon={Package} colorIndex={3} />
          <KPICard title="Ready for Dispatch" value={readyDispatch} icon={Truck} colorIndex={4} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Chart */}
          <div className="glass-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground mb-4">Production Output (Last 7 Days)</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(215 12% 50%)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 12% 50%)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="units" fill="hsl(213 70% 45%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Activity */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {rfqs.slice(0, 5).map((rfq) => (
                <div key={rfq.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{rfq.productName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{rfq.id}</span>
                      <StatusBadge status={rfq.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Orders table */}
        <div className="glass-card overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">All Orders</h3>
            <button
              onClick={() => navigate('/admin/rfqs')}
              className="text-xs text-primary hover:underline font-medium"
            >
              View All →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Client</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Qty</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {rfqs.map((rfq) => (
                  <tr key={rfq.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => navigate(`/admin/rfqs/${rfq.id}`)}>
                    <td className="p-3 font-mono text-xs text-primary">{rfq.id}</td>
                    <td className="p-3 font-medium">{rfq.productName}</td>
                    <td className="p-3 text-muted-foreground">{rfq.purchaserCompany}</td>
                    <td className="p-3">{rfq.expectedQuantity.toLocaleString()}</td>
                    <td className="p-3"><StatusBadge status={rfq.status} /></td>
                    <td className="p-3 text-muted-foreground">{rfq.createdAt}</td>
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

export default AdminDashboard;
