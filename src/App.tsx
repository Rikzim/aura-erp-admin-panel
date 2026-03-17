import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./components/AuthProvider";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import { Loader2 } from "lucide-react";

// Lazy-loaded components
const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/admin/DashboardPage"));
const UsersPage = lazy(() => import("./pages/admin/UsersPage"));
const ClientsPage = lazy(() => import("./pages/admin/ClientsPage"));
const SectionsPage = lazy(() => import("./pages/admin/SectionsPage"));
const ProductsPage = lazy(() => import("./pages/admin/ProductsPage"));
const ProposalsPage = lazy(() => import("./pages/admin/ProposalsPage"));
const ProposalItemsPage = lazy(() => import("./pages/admin/ProposalItemsPage"));
const OrdersPage = lazy(() => import("./pages/admin/OrdersPage"));
const OrderItemsPage = lazy(() => import("./pages/admin/OrderItemsPage"));
const AuditLogPage = lazy(() => import("./pages/admin/AuditLogPage"));
const OrderCalendarPage = lazy(() => import("./pages/admin/OrderCalendarPage"));
const StatisticsPage = lazy(() => import("./pages/admin/StatisticsPage"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px] w-full">
      <Loader2 className="w-8 h-8 animate-spin text-admin-accent" style={{ color: 'var(--admin-accent)' }} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="orders/calendar" element={<OrderCalendarPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="sections" element={<SectionsPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="proposals" element={<ProposalsPage />} />
            <Route path="proposals/:id/items" element={<ProposalItemsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id/items" element={<OrderItemsPage />} />
            <Route path="audit-log" element={<AuditLogPage />} />
            <Route path="statistics" element={<StatisticsPage />} />
          </Route>
          <Route path="/" element={<Navigate to="/admin" />} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
