/* eslint-disable no-unused-vars */
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import NotificationDropdown from './NotificationDropdown';
import ToastContainer from '../ui/ToastContainer';

const customerNavItems = [
  { to: '/my-dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/my-appointments', label: 'Book Appointment', icon: 'calendar_month' },
  { to: '/my-part-requests', label: 'Part Request', icon: 'inventory' },
  { to: '/my-reviews', label: 'Service Review', icon: 'star' },
  { to: '/my-purchase-history', label: 'Purchase History', icon: 'receipt' },
  { to: '/my-service-history', label: 'Service History', icon: 'history' },
];

const staffNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/parts', label: 'Inventory', icon: 'inventory_2' },
  { to: '/customers', label: 'Customers', icon: 'groups' },
];

const adminNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/parts', label: 'Inventory', icon: 'inventory_2' },
  { to: '/customers', label: 'Customers', icon: 'groups' },
  { to: '/sales-invoices', label: 'Sales Invoices', icon: 'receipt' },
  { to: '/staff', label: 'Staff', icon: 'badge' },
  { to: '/vendors', label: 'Vendors', icon: 'storefront' },
  { to: '/purchase-invoices', label: 'Purchase Invoices', icon: 'receipt_long' },
  { to: '/reports/financial', label: 'Financial Reports', icon: 'bar_chart' },
  { to: '/reports/customers', label: 'Customer Reports', icon: 'analytics' },
];

const adminCustomerRequestsItems = [
  { to: '/admin/customer-requests/parts', label: 'Part Requests', icon: 'inventory' },
  { to: '/admin/customer-requests/appointments', label: 'Service Appointments', icon: 'calendar_month' },
  { to: '/admin/customer-requests/reviews', label: 'Service Reviews', icon: 'star' },
];

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'Admin';
  const isStaff = user?.role === 'Staff';
  const isCustomer = user?.role === 'Customer';
  const [signingOut, setSigningOut] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch low stock notifications for admin
  const { data: notificationCount, error: notificationError } = useQuery({
    queryKey: ['lowStockCount'],
    queryFn: async () => {
      try {
        const response = await api.get('/notification/low-stock/count');
        const count = response.data?.data || 0;
        
        // Show automatic toast notification when low stock items are detected
        if (count > 0 && typeof window !== 'undefined' && window.showToast) {
          // Only show toast on initial load or when count increases
          const previousCount = window.previousLowStockCount || 0;
          if (count > previousCount) {
            window.showToast(
              `${count} part${count > 1 ? 's' : ''} running low on stock (below 10 units)`,
              'warning',
              5000
            );
          }
          window.previousLowStockCount = count;
        }
        
        return count;
      } catch (error) {
        console.error('Failed to fetch notification count:', error);
        return 0;
      }
    },
    enabled: isAdmin,
    refetchInterval: 60000, // Refetch every minute
  });

  // Get navigation items based on user role
  const getNavItems = () => {
    if (isCustomer) return customerNavItems;
    if (isAdmin) return adminNavItems;
    if (isStaff) return staffNavItems;
    return [];
  };

  const handleLogout = () => {
    setSigningOut(true);
    setTimeout(() => {
      logout();
      navigate('/login');
    }, 1000);
  };

  if (signingOut) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-500" />
        <p className="mt-4 text-sm text-gray-400">Signing out…</p>
      </div>
    );
  }

  return (
    <>
      <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-slate-900 border-r border-slate-800 shadow-xl z-50">
        <div className="flex flex-col h-full py-6 px-4">

          {/* Brand */}
          <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-white">car_repair</span>
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-white leading-none">Vehora</h1>
                <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mt-0.5">Logistics Pro</p>
              </div>
            </div>
            
            {/* Notification Bell - Admin Only */}
            {isAdmin && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>notifications</span>
                  {notificationCount && notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {getNavItems().map((item) => (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white bg-indigo-600/10 border-r-4 border-indigo-500'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`
                }>
                <span className="material-symbols-outlined text-indigo-400" style={{ fontSize: '20px' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
            
            {/* Customer Requests Section - Admin Only */}
            {isAdmin && (
              <div className="pt-4 mt-4 border-t border-slate-700">
                <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Customer Requests
                </p>
                {adminCustomerRequestsItems.map((item) => (
                  <NavLink key={item.to} to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'text-white bg-indigo-600/10 border-r-4 border-indigo-500'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                      }`
                    }>
                    <span className="material-symbols-outlined text-indigo-400" style={{ fontSize: '20px' }}>{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </nav>

          {/* Bottom — clicking name goes to profile */}
          <div className="mt-auto border-t border-slate-800 pt-4 space-y-1">
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-indigo-600/10' : 'hover:bg-slate-800/50'
                }`
              }
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-black text-white">
                  {user?.fullName?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-slate-400">{user?.role}</p>
              </div>
              <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '16px' }}>chevron_right</span>
            </NavLink>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-slate-800/50 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
              Sign Out
            </button>
          </div>

        </div>
      </aside>

      {/* Notification Dropdown */}
      {isAdmin && (
        <NotificationDropdown 
          isOpen={showNotifications} 
          onClose={() => setShowNotifications(false)} 
        />
      )}
      
      {/* Toast Container */}
      <ToastContainer />
    </>
  );
};

export default Sidebar;
