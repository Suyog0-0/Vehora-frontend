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

import PurchaseHistoryPage from './pages/customer/PurchaseHistoryPage';
import ServiceHistoryPage from './pages/customer/ServiceHistoryPage';

import ProfilePage from './pages/profile/ProfilePage';
import CustomerProfilePage from './pages/profile/CustomerProfilePage';

// Admin customer request management
import PartRequestsManagementPage from './pages/admin/customer-requests/PartRequestsManagementPage';
import AppointmentsManagementPage from './pages/admin/customer-requests/AppointmentsManagementPage';
import ReviewsManagementPage from './pages/admin/customer-requests/ReviewsManagementPage';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>

          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<CustomerSignupPage />} />

          {/* Root redirect */}
          <Route
            path="/"
            element={
              <Navigate
                to={
                  JSON.parse(sessionStorage.getItem('vehora_user') || '{}')?.role === 'Customer'
                    ? '/my-dashboard'
                    : '/dashboard'
                }
                replace
              />
            }
          />

          {/* Protected layout routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

            {/* Admin / Staff */}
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

            {/* Admin customer request management */}
            <Route path="/admin/customer-requests/parts"
              element={<ProtectedRoute role="Admin"><PartRequestsManagementPage /></ProtectedRoute>} />

            <Route path="/admin/customer-requests/appointments"
              element={<ProtectedRoute role="Admin"><AppointmentsManagementPage /></ProtectedRoute>} />

            <Route path="/admin/customer-requests/reviews"
              element={<ProtectedRoute role="Admin"><ReviewsManagementPage /></ProtectedRoute>} />

            {/* Customer routes */}
            <Route path="/my-dashboard" element={<CustomerDashboardPage />} />
            <Route path="/my-profile" element={<CustomerProfilePage />} />
            <Route path="/my-appointments" element={<AppointmentsPage />} />
            <Route path="/my-part-requests" element={<PartRequestsPage />} />
            <Route path="/my-reviews" element={<ServiceReviewsPage />} />
            <Route path="/my-purchase-history" element={<PurchaseHistoryPage />} />
            <Route path="/my-service-history" element={<ServiceHistoryPage />} />

          </Route>

          {/* fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
