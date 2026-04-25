/* eslint-disable no-unused-vars */
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/authStore';
import { Spinner } from '../components/ui';

const StatCard = ({ icon, label, value, badge, badgeColor }) => (
  <div className="bg-white p-6 rounded-xl shadow-[0px_20px_30px_rgba(11,28,48,0.05)] border border-white/50 flex flex-col justify-between h-40 hover:-translate-y-0.5 transition-all">
    <div className="flex justify-between items-start">
      <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${badgeColor}`}>{badge}</span>
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-[#0b1c30]">{value ?? '—'}</p>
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
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-[#0b1c30]">Operational Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time status of inventory and operations at Vehora.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          icon="inventory_2"
          label="Total Parts"
          value={parts?.length}
          badge="+12.5%"
          badgeColor="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          icon="groups"
          label="Active Customers"
          value={customers?.length}
          badge="+4.2%"
          badgeColor="text-emerald-600 bg-emerald-50"
        />
        {isAdmin && (
          <StatCard
            icon="store"
            label="Trusted Vendors"
            value={vendors?.length}
            badge="Stable"
            badgeColor="text-slate-600 bg-slate-100"
          />
        )}
        {isAdmin && (
          <StatCard
            icon="badge"
            label="On-site Staff"
            value={staff?.length}
            badge="Active"
            badgeColor="text-emerald-600 bg-emerald-50"
          />
        )}
      </div>


      {/* Inventory Alert Table */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-xl shadow-[0px_20px_30px_rgba(11,28,48,0.05)] border border-white/50 overflow-hidden">
          <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-[#0b1c30]">Inventory Alert</h3>
              <p className="text-xs text-slate-400 mt-0.5">Critical items requiring immediate restock.</p>
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              {lowStock.length} items
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Part Name</th>
                  <th className="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Category</th>
                  <th className="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Stock Level</th>
                  <th className="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Price</th>
                  <th className="px-8 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStock.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                          <span className="material-symbols-outlined text-slate-500" style={{ fontSize: '18px' }}>settings_suggest</span>
                        </div>
                        <span className="font-semibold text-[#0b1c30]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-slate-600">{p.category}</td>
                    <td className="px-8 py-5 font-semibold text-red-600">{p.stockQuantity} Units</td>
                    <td className="px-8 py-5 text-slate-600">Rs. {Number(p.price).toFixed(2)}</td>
                    <td className="px-8 py-5">
                      {p.stockQuantity === 0
                        ? <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Critical</span>
                        : <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Low Stock</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;