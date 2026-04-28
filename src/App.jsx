import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout from './components/layout/AppLayout';
import CustomerLayout from './components/layout/CustomerLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StaffPage from './pages/staff/StaffPage';
import SalesInvoicesPage from './pages/salesinvoices/SalesInvoicesPage';
import PartsPage from './pages/parts/PartsPage';
import VendorsPage from './pages/vendors/VendorsPage';
import PurchaseInvoicesPage from './pages/purchaseinvoices/PurchaseInvoicesPage';
import CustomersPage from './pages/customers/CustomersPage';
import FinancialReportsPage from './pages/reports/FinancialReportsPage';
import CustomerReportsPage from './pages/reports/CustomerReportsPage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import PartRequestsPage from './pages/partrequest/PartRequestsPage';
import ServiceReviewsPage from './pages/reviews/ServiceReviewsPage';
import CustomerDashboardPage from './pages/customerdashboard/CustomerDashboardPage';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Admin/Staff Routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/parts" element={<PartsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/sales-invoices" element={<SalesInvoicesPage />} />
            <Route path="/staff" element={<ProtectedRoute role="Admin"><StaffPage /></ProtectedRoute>} />
            <Route path="/vendors" element={<ProtectedRoute role="Admin"><VendorsPage /></ProtectedRoute>} />
            <Route path="/purchase-invoices" element={<ProtectedRoute role="Admin"><PurchaseInvoicesPage /></ProtectedRoute>} />
            <Route path="/reports/financial" element={<ProtectedRoute role="Admin"><FinancialReportsPage /></ProtectedRoute>} />
            <Route path="/reports/customers" element={<CustomerReportsPage />} />
          </Route>
          
          {/* Customer Portal Routes */}
          <Route element={<ProtectedRoute role="Customer"><CustomerLayout /></ProtectedRoute>}>
            <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/customer/appointments" element={<AppointmentsPage />} />
            <Route path="/customer/part-requests" element={<PartRequestsPage />} />
            <Route path="/customer/reviews" element={<ServiceReviewsPage />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;