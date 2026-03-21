import AppLayout from '@/components/AppLayout';
import KPICard from '@/components/KPICard';
import StatusBadge from '@/components/StatusBadge';
import { useRFQ } from '@/contexts/RFQContext';
import { FileText, Package, Truck, ClipboardList, AlertTriangle, IndianRupee, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { rfqs, inventory, payments } = useRFQ();
  const navigate = useNavigate();

  const totalOrders = rfqs.length;
  const totalRevenue = payments.reduce((sum, p) => sum + p.paidAmount, 0);
  const pendingApprovals = rfqs.filter((r) => r.status === 'order_confirmed' && !r.approvedForProduction).length;
  const lowStock = inventory.filter((i) => i.availableQuantity < i.minimumThreshold).length;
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

  // Status breakdown for pie chart
  const statusCounts = rfqs.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(statusCounts).map(([status, count]) => ({
    name: status.replace(/_/g, ' '),
    value: count,
  }));

  const PIE_COLORS = [
    'hsl(213, 70%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(152, 60%, 42%)',
    'hsl(280, 60%, 50%)', 'hsl(0, 72%, 51%)', 'hsl(190, 70%, 45%)',
  ];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Admin Dashboard</h2>
          <p className="text-sm text-muted-foreground">Overview of manufacturing operations</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard title="Total Orders" value={totalOrders} icon={ClipboardList} colorIndex={1} />
          <KPICard title="Revenue" value={`₹${(totalRevenue / 100000).toFixed(1)}L`} icon={IndianRupee} colorIndex={2} />
          <KPICard title="Pending Approvals" value={pendingApprovals} icon={ShieldCheck} colorIndex={3} />
          <KPICard title="Low Stock Alerts" value={lowStock} icon={AlertTriangle} colorIndex={4} />
        </div>

        {/* Low Stock Alert Banner */}
        {lowStock > 0 && (
          <div className="glass-card p-4 border-l-4 border-l-destructive cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/admin/inventory')}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm font-semibold text-destructive">{lowStock} item(s) below minimum stock level</span>
              <span className="text-xs text-muted-foreground ml-auto">Click to view →</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Production Chart */}
          <div className="glass-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground mb-4">Production Output (Last 7 Days)</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(215, 12%, 50%)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="hsl(215, 12%, 50%)" />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 100%)', border: '1px solid hsl(214, 20%, 90%)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="units" fill="hsl(213, 70%, 45%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Order Status Breakdown */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Order Status Breakdown</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 100%)', border: '1px solid hsl(214, 20%, 90%)', borderRadius: '8px', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {pieData.map((d, i) => (
                <span key={d.name} className="text-[10px] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {d.name} ({d.value})
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-2">Payment Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Total Received</span><span className="font-semibold text-success">₹{totalRevenue.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Pending</span><span className="font-semibold text-warning">₹{payments.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0).toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">In Production</span><span className="font-semibold">{inProd}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Ready for Dispatch</span><span className="font-semibold">{readyDispatch}</span></div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {rfqs.slice(0, 5).map((rfq) => (
                <div key={rfq.id} className="flex items-start gap-3 text-sm cursor-pointer hover:bg-muted/30 p-2 rounded-lg transition-colors" onClick={() => navigate(`/admin/rfqs/${rfq.id}`)}>
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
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
            <button onClick={() => navigate('/admin/rfqs')} className="text-xs text-primary hover:underline font-medium">View All →</button>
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
                  <th className="text-left p-3 font-medium text-muted-foreground">Approved</th>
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
                    <td className="p-3">
                      {rfq.approvedForProduction ? (
                        <span className="text-xs text-success font-medium">✓ Approved</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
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
