import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { RFQProvider } from "@/contexts/RFQContext";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminRFQs from "./pages/AdminRFQs";
import AdminRFQDetail from "./pages/AdminRFQDetail";
import AdminOrders from "./pages/AdminOrders";
import AdminInventory from "./pages/AdminInventory";
import AdminPurchase from "./pages/AdminPurchase";
import AdminPayments from "./pages/AdminPayments";
import AdminInvoices from "./pages/AdminInvoices";
import PurchaserDashboard from "./pages/PurchaserDashboard";
import CreateRFQ from "./pages/CreateRFQ";
import PurchaserOrders from "./pages/PurchaserOrders";
import PurchaserOrderDetail from "./pages/PurchaserOrderDetail";
import LineManagerDashboard from "./pages/LineManagerDashboard";
import LineManagerProductionList from "./pages/LineManagerProductionList";
import LineManagerProduction from "./pages/LineManagerProduction";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, role }: { children: React.ReactNode; role: string }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role === 'line_manager' ? 'line-manager' : user.role}`} replace /> : <LoginPage />} />
      
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/rfqs" element={<ProtectedRoute role="admin"><AdminRFQs /></ProtectedRoute>} />
      <Route path="/admin/rfqs/:id" element={<ProtectedRoute role="admin"><AdminRFQDetail /></ProtectedRoute>} />
      <Route path="/admin/orders" element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />
      <Route path="/admin/inventory" element={<ProtectedRoute role="admin"><AdminInventory /></ProtectedRoute>} />
      <Route path="/admin/purchase" element={<ProtectedRoute role="admin"><AdminPurchase /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute role="admin"><AdminPayments /></ProtectedRoute>} />
      <Route path="/admin/invoices" element={<ProtectedRoute role="admin"><AdminInvoices /></ProtectedRoute>} />
      
      <Route path="/purchaser" element={<ProtectedRoute role="purchaser"><PurchaserDashboard /></ProtectedRoute>} />
      <Route path="/purchaser/rfq/new" element={<ProtectedRoute role="purchaser"><CreateRFQ /></ProtectedRoute>} />
      <Route path="/purchaser/orders" element={<ProtectedRoute role="purchaser"><PurchaserOrders /></ProtectedRoute>} />
      <Route path="/purchaser/orders/:id" element={<ProtectedRoute role="purchaser"><PurchaserOrderDetail /></ProtectedRoute>} />
      
      <Route path="/line-manager" element={<ProtectedRoute role="line_manager"><LineManagerDashboard /></ProtectedRoute>} />
      <Route path="/line-manager/production" element={<ProtectedRoute role="line_manager"><LineManagerProductionList /></ProtectedRoute>} />
      <Route path="/line-manager/production/:id" element={<ProtectedRoute role="line_manager"><LineManagerProduction /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <RFQProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </RFQProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
