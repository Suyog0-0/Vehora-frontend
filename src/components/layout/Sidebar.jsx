import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Package, Truck, UserCheck, LogOut, Wrench } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/staff', label: 'Staff', icon: Users, adminOnly: true },
  { to: '/parts', label: 'Parts Inventory', icon: Package },
  { to: '/vendors', label: 'Vendors', icon: Truck, adminOnly: true },
  { to: '/customers', label: 'Customers', icon: UserCheck },
];

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'Admin';

  return (
    <aside className="flex h-screen w-60 flex-col bg-gray-900 text-white">
      <div className="flex items-center gap-2 border-b border-gray-700 px-6 py-5">
        <Wrench className="text-violet-400" size={22} />
        <span className="text-xl font-bold">Vehora</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          // eslint-disable-next-line no-unused-vars
          const { to, label, icon: Icon, adminOnly } = item;
          if (adminOnly && !isAdmin) return null;
          return (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-violet-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}>
              <Icon size={18} />
              {label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-gray-700 px-4 py-4">
        <p className="mb-1 px-1 text-sm font-semibold text-white">{user?.fullName}</p>
        <p className="mb-3 px-1 text-xs text-gray-400">{user?.role}</p>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;