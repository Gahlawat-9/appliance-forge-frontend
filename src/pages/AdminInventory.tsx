import AppLayout from '@/components/AppLayout';
import { useRFQ } from '@/contexts/RFQContext';
import { useState } from 'react';
import { Package, AlertTriangle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AdminInventory = () => {
  const { inventory, updateInventory } = useRFQ();
  const [filter, setFilter] = useState<'all' | 'raw' | 'finished' | 'low'>('all');
  const [search, setSearch] = useState('');

  const lowStockItems = inventory.filter((i) => i.availableQuantity < i.minimumThreshold);

  const filtered = inventory.filter((item) => {
    if (filter === 'low' && item.availableQuantity >= item.minimumThreshold) return false;
    if (filter === 'raw' && item.type !== 'raw') return false;
    if (filter === 'finished' && item.type !== 'finished') return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-foreground">Inventory Management</h2>
          <p className="text-sm text-muted-foreground">Track raw materials and finished goods</p>
        </div>

        {lowStockItems.length > 0 && (
          <div className="glass-card p-4 border-l-4 border-l-destructive">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <h3 className="text-sm font-semibold text-destructive">Low Stock Alerts</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {lowStockItems.map((item) => (
                <span key={item.id} className="px-2.5 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                  {item.name}: {item.availableQuantity} {item.unit} (min: {item.minimumThreshold})
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search inventory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-input bg-card focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'raw', 'finished', 'low'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'
                } ${f === 'low' && lowStockItems.length > 0 ? 'animate-pulse' : ''}`}
              >
                {f === 'all' ? 'All' : f === 'raw' ? 'Raw Materials' : f === 'finished' ? 'Finished Goods' : `Low Stock (${lowStockItems.length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Item Name</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Available</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Min Threshold</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const isLow = item.availableQuantity < item.minimumThreshold;
                  return (
                    <tr key={item.id} className={`border-b border-border last:border-0 transition-colors ${isLow ? 'bg-destructive/5' : 'hover:bg-muted/30'}`}>
                      <td className="p-3 font-mono text-xs text-primary">{item.id}</td>
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3">
                        <span className={`status-badge ${item.type === 'raw' ? 'bg-info/15 text-info' : 'bg-success/15 text-success'}`}>
                          {item.type === 'raw' ? 'Raw Material' : 'Finished Good'}
                        </span>
                      </td>
                      <td className={`p-3 font-medium ${isLow ? 'text-destructive' : ''}`}>
                        {item.availableQuantity} {item.unit}
                      </td>
                      <td className="p-3 text-muted-foreground">{item.minimumThreshold} {item.unit}</td>
                      <td className="p-3">
                        {isLow ? (
                          <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                            <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-success">In Stock</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AdminInventory;
