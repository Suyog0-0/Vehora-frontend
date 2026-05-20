/* eslint-disable no-unused-vars */
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import NotificationDropdown from './NotificationDropdown';
import ToastContainer from '../ui/ToastContainer';

const customerNavItems = [
  { to: '/my-dashboard',        label: 'My Dashboard',    icon: 'dashboard' },
  { to: '/my-appointments',     label: 'Appointments',    icon: 'calendar_month' },
  { to: '/my-part-requests',    label: 'Part Requests',   icon: 'build_circle' },
  { to: '/my-reviews',          label: 'My Reviews',      icon: 'star' },
  { to: '/my-purchase-history', label: 'Purchase History',icon: 'receipt' },
  { to: '/my-service-history',  label: 'Service History', icon: 'history' },
];

const staffNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/parts',     label: 'Inventory', icon: 'inventory_2' },
  { to: '/customers', label: 'Customers', icon: 'groups' },
  { to: '/sales-invoices', label: 'Sales Invoices',  icon: 'receipt'      },
];

const adminNavItems = [
  { to: '/dashboard',          label: 'Dashboard',          icon: 'dashboard' },
  { to: '/parts',              label: 'Inventory',          icon: 'inventory_2' },
  { to: '/customers',          label: 'Customers',          icon: 'groups' },
  { to: '/sales-invoices',     label: 'Sales Invoices',     icon: 'receipt' },
  { to: '/staff',              label: 'Staff',              icon: 'badge' },
  { to: '/vendors',            label: 'Vendors',            icon: 'storefront' },
  { to: '/purchase-invoices',  label: 'Purchase Invoices',  icon: 'receipt_long' },
  { to: '/reports/financial',  label: 'Financial Reports',  icon: 'bar_chart' },
  { to: '/reports/customers',  label: 'Customer Reports',   icon: 'analytics' },
];

const adminCustomerRequestsItems = [
  { to: '/admin/customer-requests/parts',        label: 'Part Requests',       icon: 'inventory' },
  { to: '/admin/customer-requests/appointments', label: 'Service Appointments',icon: 'calendar_month' },
  { to: '/admin/customer-requests/reviews',      label: 'Service Reviews',     icon: 'star' },
];

const NavItem = ({ to, label, icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'text-white bg-indigo-600/10 border-r-4 border-indigo-500'
          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
      }`
    }
  >
    <span className="material-symbols-outlined text-indigo-400" style={{ fontSize: '20px' }}>
      {icon}
    </span>
    {label}
  </NavLink>
);

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const isAdmin    = user?.role === 'Admin';
  const isStaff    = user?.role === 'Staff';
  const isCustomer = user?.role === 'Customer';

  const [signingOut,         setSigningOut]         = useState(false);
  const [showNotifications,  setShowNotifications]  = useState(false);
  const [readCount,          setReadCount]          = useState(0);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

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

        // Reset read state whenever the server count refreshes
        setReadCount(0);
        return count;
      } catch (error) {
        console.error('Failed to fetch notification count:', error);
        return 0;
      }
    },
    enabled: isAdmin,
    refetchInterval: 60000,
  });

  // Fetch customer profile to get profile picture
  const { data: customerProfile } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
    enabled: isCustomer,
  });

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

  const getNavItems = () => {
    if (isCustomer) return customerNavItems;
    if (isAdmin)    return adminNavItems;
    if (isStaff)    return staffNavItems;
    return [];
  };

  const avatarLetter = user?.fullName?.charAt(0)?.toUpperCase();

  // Build full profile picture URL for customer
  const rawPicUrl = customerProfile?.profilePictureUrl ?? null;
  const profilePicUrl = rawPicUrl
    ? rawPicUrl.startsWith('http') ? rawPicUrl : `${API_BASE}${rawPicUrl}`
    : null;

  return (
    <>
      <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-slate-900 border-r border-slate-800 z-50">

        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <h1 className="text-white font-bold">Vehora</h1>

          {isAdmin && (
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>notifications</span>
                {((notificationCount ?? 0) - readCount) > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {((notificationCount ?? 0) - readCount) > 99 ? '99+' : ((notificationCount ?? 0) - readCount)}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto">
          {getNavItems().map((item) => (
            <NavItem key={item.to} {...item} />
          ))}

          {isAdmin && (
            <div className="mt-4 border-t border-slate-700 pt-4">
              <p className="px-4 text-xs text-slate-500">Customer Requests</p>
              {adminCustomerRequestsItems.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          )}
        </nav>

        {/* Bottom Profile Section */}
        <div className="border-t border-slate-800 p-4">
          <NavLink
            to={isCustomer ? '/my-profile' : '/profile'}
            className="flex items-center gap-3 text-white"
          >
            {/* Avatar — shows profile pic for customers, initial letter for staff/admin */}
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center overflow-hidden flex-shrink-0">
              {isCustomer && profilePicUrl ? (
                <img
                  src={profilePicUrl}
                  alt={user?.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-white">{avatarLetter}</span>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-400">{user?.role}</p>
            </div>
          </NavLink>

          <button
            onClick={handleLogout}
            className="mt-3 text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {isAdmin && (
        <NotificationDropdown
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
          onReadCountChange={(count) => setReadCount(count)}
        />
      )}

      <ToastContainer />
    </>
  );
};

export default Sidebar;