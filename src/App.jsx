import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import CustomerSignupPage from './pages/auth/CustomerSignupPage';
import DashboardPage from './pages/DashboardPage';
import StaffPage from './pages/staff/StaffPage';
import SalesInvoicesPage from './pages/salesinvoices/SalesInvoicesPage';
import PartsPage from './pages/parts/PartsPage';
import VendorsPage from './pages/vendors/VendorsPage';
import PurchaseInvoicesPage from './pages/purchaseinvoices/PurchaseInvoicesPage';
import CustomersPage from './pages/customers/CustomersPage';
import FinancialReportsPage from './pages/reports/FinancialReportsPage';
import CustomerReportsPage from './pages/reports/CustomerReportsPage';
import CustomerDashboardPage from './pages/customerdashboard/CustomerDashboardPage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import PartRequestsPage from './pages/partrequest/PartRequestsPage';
import ServiceReviewsPage from './pages/reviews/ServiceReviewsPage';
import ProfilePage from './pages/profile/ProfilePage';
import CustomerProfilePage from './pages/profile/CustomerProfilePage';   // NEW

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes — no login needed */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<CustomerSignupPage />} />

          <Route
            path="/"
            element={
              <Navigate
                to={JSON.parse(localStorage.getItem('vehora_user') || '{}')?.role === 'Customer'
                  ? '/my-dashboard'
                  : '/dashboard'}
                replace
              />
            }
          />

          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

            {/* Staff / Admin pages */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/parts" element={<PartsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/sales-invoices" element={<SalesInvoicesPage />} />
            <Route path="/staff" element={<ProtectedRoute role="Admin"><StaffPage /></ProtectedRoute>} />
            <Route path="/vendors" element={<ProtectedRoute role="Admin"><VendorsPage /></ProtectedRoute>} />
            <Route path="/purchase-invoices" element={<ProtectedRoute role="Admin"><PurchaseInvoicesPage /></ProtectedRoute>} />
            <Route path="/reports/financial" element={<ProtectedRoute role="Admin"><FinancialReportsPage /></ProtectedRoute>} />
            <Route path="/reports/customers" element={<CustomerReportsPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Customer pages */}
            <Route path="/my-dashboard" element={<CustomerDashboardPage />} />
            <Route path="/my-profile" element={<CustomerProfilePage />} />     {/* NEW */}
            <Route path="/my-appointments" element={<AppointmentsPage />} />
            <Route path="/my-part-requests" element={<PartRequestsPage />} />
            <Route path="/my-reviews" element={<ServiceReviewsPage />} />

          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;