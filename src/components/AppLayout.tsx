import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Package, Truck, Factory,
  LogOut, ClipboardList, Settings, User, ChevronLeft,
  Warehouse, ShoppingCart, CreditCard, Receipt
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';

const adminNav = [
  { title: 'Dashboard', url: '/admin', icon: LayoutDashboard },
  { title: 'RFQ Management', url: '/admin/rfqs', icon: FileText },
  { title: 'Orders', url: '/admin/orders', icon: Package },
  { title: 'Inventory', url: '/admin/inventory', icon: Warehouse },
  { title: 'Purchase', url: '/admin/purchase', icon: ShoppingCart },
  { title: 'Payments', url: '/admin/payments', icon: CreditCard },
  { title: 'Invoices', url: '/admin/invoices', icon: Receipt },
];

const purchaserNav = [
  { title: 'Dashboard', url: '/purchaser', icon: LayoutDashboard },
  { title: 'New RFQ', url: '/purchaser/rfq/new', icon: ClipboardList },
  { title: 'My Orders', url: '/purchaser/orders', icon: Package },
];

const lineManagerNav = [
  { title: 'Dashboard', url: '/line-manager', icon: LayoutDashboard },
  { title: 'Production', url: '/line-manager/production', icon: Factory },
];

const AppLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const navItems =
    user.role === 'admin' ? adminNav :
    user.role === 'purchaser' ? purchaserNav : lineManagerNav;

  const roleLabel =
    user.role === 'admin' ? 'Factory Admin' :
    user.role === 'purchaser' ? 'Purchaser' : 'Line Manager';

  return (
    <div className="min-h-screen flex w-full">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar text-sidebar-foreground flex flex-col shrink-0">
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <Factory className="w-6 h-6 text-sidebar-primary" />
            <div>
              <h1 className="text-sm font-bold text-sidebar-primary-foreground">ElectraWorks</h1>
              <p className="text-[10px] text-sidebar-foreground/60">Manufacturing Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.url}
              to={item.url}
              end={item.url === '/admin' || item.url === '/purchaser' || item.url === '/line-manager'}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              activeClassName="bg-sidebar-accent text-sidebar-primary-foreground font-medium"
            >
              <item.icon className="w-4 h-4" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center">
              <User className="w-4 h-4 text-sidebar-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-primary-foreground truncate">{user.name}</p>
              <p className="text-[10px] text-sidebar-foreground/60">{roleLabel}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
