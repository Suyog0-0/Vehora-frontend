import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StaffPage from './pages/staff/StaffPage';
import PartsPage from './pages/parts/PartsPage';
import VendorsPage from './pages/vendors/VendorsPage';
import PurchaseInvoicesPage from './pages/purchaseinvoices/PurchaseInvoicesPage';
import SalesInvoicesPage from './pages/salesinvoices/SalesInvoicesPage';
import CustomersPage from './pages/customers/CustomersPage';
import FinancialReportsPage from './pages/reports/FinancialReportsPage';
import CustomerReportsPage from './pages/reports/CustomerReportsPage';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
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
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;