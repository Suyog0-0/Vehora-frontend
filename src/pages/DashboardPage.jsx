import { useQuery } from '@tanstack/react-query';
import { Users, Package, Truck, UserCheck, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { Spinner } from '../components/ui';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">{value ?? '—'}</p>
      </div>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';

  const { data: parts, isLoading } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  const { data: customers } = useQuery({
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

  if (isLoading) return <Spinner />;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Good day, {user?.fullName} 👋</h1>
        <p className="mt-1 text-sm text-gray-500">Here's what's happening at Vehora.</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Package} label="Total Parts" value={parts?.length} color="bg-violet-500" />
        <StatCard icon={UserCheck} label="Customers" value={customers?.length} color="bg-blue-500" />
        {isAdmin && <StatCard icon={Truck} label="Vendors" value={vendors?.length} color="bg-emerald-500" />}
        {isAdmin && <StatCard icon={Users} label="Staff" value={staff?.length} color="bg-orange-500" />}
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-5">
          <div className="mb-3 flex items-center gap-2 text-yellow-700">
            <AlertTriangle size={18} />
            <h2 className="font-semibold">Low Stock Alert ({lowStock.length} items)</h2>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-white px-4 py-2 shadow-sm">
                <span className="text-sm font-medium text-gray-800">{p.name}</span>
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">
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