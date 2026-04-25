/* eslint-disable no-unused-vars */
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { Spinner } from '../components/ui';

const StatCard = ({ icon, label, value, iconBg, iconColor }) => (
  <div className="bg-white p-6 rounded-xl shadow-[0px_20px_30px_rgba(19,27,46,0.05)] border border-slate-100 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-lg ${iconBg} flex items-center justify-center`}>
      <span className={`material-symbols-outlined ${iconColor}`} style={{ fontSize: '22px' }}>{icon}</span>
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-[#0b1c30] mt-0.5">{value ?? '—'}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const { data: parts, isLoading: partsLoading } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

  const { data: vendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => api.get('/vendors').then((r) => r.data),
    enabled: isAdmin,
  });

  const { data: staff } = useQuery({
    queryKey: ['staff'],
    queryFn: () => api.get('/staff').then((r) => r.data),
    enabled: isAdmin,
  });

  const lowStock = parts?.filter((p) => p.stockQuantity < 10) ?? [];

  if (partsLoading || customersLoading) return <Spinner />;

  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#0b1c30]">Good day, {user?.fullName} 👋</h1>
        <p className="text-sm text-slate-400 mt-1">Here's what's happening at Vehora today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard icon="inventory_2" label="Total Parts" value={parts?.length} iconBg="bg-indigo-50" iconColor="text-indigo-600" />
        <StatCard icon="groups" label="Customers" value={customers?.length} iconBg="bg-blue-50" iconColor="text-blue-600" />
        {isAdmin && <StatCard icon="storefront" label="Vendors" value={vendors?.length} iconBg="bg-emerald-50" iconColor="text-emerald-600" />}
        {isAdmin && <StatCard icon="badge" label="Staff" value={staff?.length} iconBg="bg-amber-50" iconColor="text-amber-600" />}
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-6">
          <div className="flex items-center gap-2 mb-4 text-amber-600">
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>warning</span>
            <h2 className="font-bold text-sm uppercase tracking-wider">Low Stock Alert ({lowStock.length} items)</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-2">
                <span className="text-sm font-medium text-[#0b1c30]">{p.name}</span>
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                  {p.stockQuantity} left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;