/* eslint-disable no-unused-vars */
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';

// ── Staff / Admin nav items ───────────────────────────────────────────────────
const staffNavItems = [
  { to: '/dashboard',         label: 'Dashboard',         icon: 'dashboard' },
  { to: '/parts',             label: 'Inventory',         icon: 'inventory_2' },
  { to: '/customers',         label: 'Customers',         icon: 'groups' },
  { to: '/sales-invoices',    label: 'Sales Invoices',    icon: 'receipt' },
  { to: '/staff',             label: 'Staff',             icon: 'badge',        adminOnly: true },
  { to: '/vendors',           label: 'Vendors',           icon: 'storefront',   adminOnly: true },
  { to: '/purchase-invoices', label: 'Purchase Invoices', icon: 'receipt_long', adminOnly: true },
  { to: '/reports/financial', label: 'Financial Reports', icon: 'bar_chart',    adminOnly: true },
  { to: '/reports/customers', label: 'Customer Reports',  icon: 'analytics' },
];

// ── Customer nav items — NO My Profile here, it is in the bottom card ─────────
const customerNavItems = [
  { to: '/my-dashboard',     label: 'My Dashboard', icon: 'dashboard' },
  { to: '/my-appointments',  label: 'Appointments', icon: 'calendar_month' },
  { to: '/my-part-requests', label: 'Part Requests', icon: 'build_circle' },
  { to: '/my-reviews',       label: 'My Reviews',   icon: 'star' },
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
  const isCustomer = user?.role === 'Customer';
  const [signingOut, setSigningOut] = useState(false);

  // Fetch customer profile to show details + picture in bottom card
  const { data: customerProfile } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
    enabled: isCustomer,
  });

  const handleLogout = () => {
    setSigningOut(true);
    setTimeout(() => { logout(); navigate('/login'); }, 1000);
  };

  if (signingOut) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-500" />
        <p className="mt-4 text-sm text-gray-400">Signing out…</p>
      </div>
    );
  }

  const avatarLetter = user?.fullName?.charAt(0).toUpperCase();
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';
  const avatarSrc = customerProfile?.profilePictureUrl
    ? `${API_BASE}${customerProfile.profilePictureUrl}?v=...`
    : null;

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-slate-900 border-r border-slate-800 shadow-xl z-50">
      <div className="flex flex-col h-full py-6 px-4">

        {/* Brand */}
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-white">car_repair</span>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white leading-none">Vehora</h1>
            <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mt-0.5">
              {isCustomer ? 'Customer Portal' : 'Logistics Pro'}
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {isCustomer
            ? customerNavItems.map((item) => <NavItem key={item.to} {...item} />)
            : staffNavItems.map((item) => {
                if (item.adminOnly && !isAdmin) return null;
                return <NavItem key={item.to} {...item} />;
              })}
        </nav>

        {/* Bottom user card */}
        <div className="mt-auto border-t border-slate-800 pt-4 space-y-1">

          {isCustomer ? (
            /* Customer card — links to /my-profile, shows personal details below name */
            <NavLink
              to="/my-profile"
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-indigo-600/10' : 'hover:bg-slate-800/50'
                }`
              }
            >
              {/* Avatar + name row */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-600 overflow-hidden flex items-center justify-center flex-shrink-0 shadow">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-black text-white">{avatarLetter}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
                  <p className="text-xs text-indigo-400 font-medium">Customer</p>
                </div>
                <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '15px' }}>
                  chevron_right
                </span>
              </div>

              {/* Personal details below name */}
              {customerProfile && (
                <div className="space-y-1.5 pl-0.5">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '13px' }}>mail</span>
                    <span className="text-[11px] text-slate-400 truncate">{customerProfile.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '13px' }}>phone</span>
                    <span className="text-[11px] text-slate-400">{customerProfile.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '13px' }}>directions_car</span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {customerProfile.vehicleMake} {customerProfile.vehicleModel} · {customerProfile.vehicleNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '13px' }}>badge</span>
                    <span className="text-[11px] font-mono text-indigo-400">{customerProfile.customerId}</span>
                  </div>
                </div>
              )}
            </NavLink>
          ) : (
            /* Staff card */
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-indigo-600/10' : 'hover:bg-slate-800/50'
                }`
              }
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-black text-white">{avatarLetter}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-slate-400">{user?.role}</p>
              </div>
              <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '16px' }}>
                chevron_right
              </span>
            </NavLink>
          )}

          {/* Sign out */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-slate-800/50 transition-colors"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
            Sign Out
          </button>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;