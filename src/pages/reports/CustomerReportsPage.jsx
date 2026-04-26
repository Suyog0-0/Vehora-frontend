import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, EmptyState } from '../../components/ui';

// Tab Button 
const Tab = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    <Icon size={15} />
    {label}
  </button>
);

// Top Spenders Tab 
const TopSpendersTab = () => {
  const [top, setTop] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', top],
    queryFn: () => api.get(`/reports/customers/top-spenders?top=${top}`).then(r => r.data),
  });

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      {/* Filter */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 mb-6 flex items-end gap-4">
        <span className="material-symbols-outlined text-indigo-400">filter_list</span>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Show Top</label>
          <select
            value={top}
            onChange={e => setTop(Number(e.target.value))}
            className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
          >
            {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Rank', 'Customer', 'Phone', 'Total Spent', 'Invoices'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={5}><EmptyState message="No data found." /></td></tr>
                : data?.map((c, i) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                        i === 0 ? 'bg-amber-100 text-amber-600' :
                        i === 1 ? 'bg-slate-200 text-slate-600' :
                        i === 2 ? 'bg-orange-100 text-orange-600' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0b1c30]">{c.fullName}</p>
                      <p className="text-xs text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">{fmt(c.totalSpent)}</td>
                    <td className="px-6 py-4">
                      <Badge color="violet">{c.totalInvoices} invoices</Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Regular Customers Tab 
const RegularsTab = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });

  return (
    <div>
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>info</span>
        <p className="text-sm text-indigo-700 font-medium">Customers with <span className="font-black">3 or more purchases</span> are considered regular customers.</p>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Customer', 'Phone', 'Email', 'Total Purchases', 'Last Purchase'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={5}><EmptyState message="No regular customers found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4">
                      <Badge color="green">{c.purchaseCount} purchases</Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Overdue Credits Tab 
const OverdueCreditsTab = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>warning</span>
        <p className="text-sm text-red-700 font-medium">Customers with <span className="font-black">unpaid invoices older than 1 month</span>.</p>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Customer', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={5}><EmptyState message="No overdue credits found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4 font-bold text-red-600">{fmt(c.outstandingAmount)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                        {c.oldestOverdueDays} days ago
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// Main Page
const CustomerReportsPage = () => {
  const [tab, setTab] = useState('top-spenders');

  return (
    <div>
      <PageHeader
        title="Customer Reports"
        subtitle="Top spenders, regular customers, and overdue credit balances"
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <Tab icon={Trophy} label="Top Spenders" active={tab === 'top-spenders'} onClick={() => setTab('top-spenders')} />
        <Tab icon={Users} label="Regular Customers" active={tab === 'regulars'} onClick={() => setTab('regulars')} />
        <Tab icon={AlertCircle} label="Overdue Credits" active={tab === 'overdue'} onClick={() => setTab('overdue')} />
      </div>

      {tab === 'top-spenders' && <TopSpendersTab />}
      {tab === 'regulars' && <RegularsTab />}
      {tab === 'overdue' && <OverdueCreditsTab />}
    </div>
  );
};

export default CustomerReportsPage;
