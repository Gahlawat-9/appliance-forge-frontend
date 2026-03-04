import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '@/types/manufacturing';
import { Factory, ShieldCheck, User, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';

const roles: { role: UserRole; label: string; desc: string; icon: typeof Factory; path: string }[] = [
  { role: 'admin', label: 'Factory Admin', desc: 'Manage RFQs, quotations, and production lifecycle', icon: ShieldCheck, path: '/admin' },
  { role: 'purchaser', label: 'Purchaser', desc: 'Submit RFQs, review quotations, track orders', icon: User, path: '/purchaser' },
  { role: 'line_manager', label: 'Line Manager', desc: 'Manage sample & bulk production on the floor', icon: Wrench, path: '/line-manager' },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (role: UserRole, path: string) => {
    login(role);
    navigate(path);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4">
            <Factory className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">ElectraWorks Portal</h1>
          <p className="text-sm text-muted-foreground mt-1">B2B Manufacturing Management System</p>
        </div>

        <div className="space-y-3">
          {roles.map((r) => (
            <button
              key={r.role}
              onClick={() => handleLogin(r.role, r.path)}
              className="glass-card w-full p-5 flex items-center gap-4 hover:shadow-md hover:border-primary/30 transition-all text-left group"
            >
              <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <r.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{r.label}</p>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Demo portal — select a role to explore the system
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
