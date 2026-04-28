import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, AlertCircle, Eye } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, EmptyState, Button } from '../../components/ui';
import Modal from '../../components/ui/Modal';

// ─── Invoice Details Modal ────────────────────────────────────────────────────
const InvoiceDetailsModal = ({ customerId, customerName, onClose }) => {
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['customer-invoices', customerId],
    queryFn: () => api.get('/salesinvoices').then(r =>
      r.data.filter(inv => inv.customerId === customerId)
    ),
  });

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <Modal
      title={`${customerName}'s Invoices`}
      subtitle="Full invoice history for this customer"
      onClose={onClose}
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      {isLoading ? <Spinner /> : invoices?.length === 0 ? (
        <EmptyState message="No invoices found for this customer." />
      ) : (
        <div className="space-y-4">
          {invoices?.map((inv) => (
            <div key={inv.id} className="rounded-xl border border-slate-100 overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-indigo-400" style={{ fontSize: '18px' }}>receipt</span>
                  <div>
                    <p className="text-sm font-bold text-[#0b1c30]">Invoice #{inv.id}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${inv.isPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {inv.isPaid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
              <div className="px-5 py-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-slate-400 uppercase tracking-wider">
                      <th className="text-left py-2">Part</th>
                      <th className="text-center py-2">Qty</th>
                      <th className="text-right py-2">Unit Price</th>
                      <th className="text-right py-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {inv.items?.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2 font-medium text-[#0b1c30]">{item.partName}</td>
                        <td className="py-2 text-center text-slate-500">{item.quantity}</td>
                        <td className="py-2 text-right text-slate-500">{fmt(item.unitPrice)}</td>
                        <td className="py-2 text-right font-semibold text-[#0b1c30]">{fmt(item.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 space-y-1">
                {inv.discountAmount > 0 && (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Subtotal</span>
                      <span className="text-slate-600">{fmt(inv.subTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-emerald-600 font-semibold">Loyalty Discount (10%)</span>
                      <span className="text-emerald-600 font-semibold">- {fmt(inv.discountAmount)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-sm font-black text-[#0b1c30] pt-1 border-t border-slate-200">
                  <span>Total</span>
                  <span>{fmt(inv.totalAmount)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};

// ─── Tab Button ───────────────────────────────────────────────────────────────
const Tab = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    <Icon size={15} />
    {label}
  </button>
);

// ─── Mini Stat Card ───────────────────────────────────────────────────────────
const MiniStat = ({ label, value, color }) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className={`rounded-xl px-5 py-4 ${colors[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">{label}</p>
      <p className="text-xl font-black">{value}</p>
    </div>
  );
};

// ─── Top Spenders Tab ─────────────────────────────────────────────────────────
const TopSpendersTab = () => {
  const [top, setTop] = useState(10);
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', top],
    queryFn: () => api.get(`/reports/customers/top-spenders?top=${top}`).then(r => r.data),
  });

  const totalRevenue = data?.reduce((sum, c) => sum + c.totalSpent, 0) ?? 0;

  return (
    <div>
      {data && data.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <MiniStat label="Customers Shown" value={data.length} color="indigo" />
          <MiniStat label="Total Revenue" value={fmt(totalRevenue)} color="green" />
          <MiniStat label="Top Spender" value={fmt(data[0]?.totalSpent)} color="amber" />
        </div>
      )}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 mb-6 flex items-end gap-4">
        <span className="material-symbols-outlined text-indigo-400">filter_list</span>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Show Top</label>
          <select value={top} onChange={e => setTop(Number(e.target.value))}
            className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
            {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
          </select>
        </div>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Top {top} Customers by Spending</h3>
            <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Rank', 'Customer', 'Phone', 'Total Spent', 'Invoices', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No data found." /></td></tr>
                : data?.map((c, i) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                        i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
                      }`}>{i + 1}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0b1c30]">{c.fullName}</p>
                      <p className="text-xs text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">{fmt(c.totalSpent)}</td>
                    <td className="px-6 py-4"><Badge color="violet">{c.totalInvoices} invoices</Badge></td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Regular Customers Tab ────────────────────────────────────────────────────
const RegularsTab = () => {
  const [selected, setSelected] = useState(null);
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });

  return (
    <div>
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <MiniStat label="Regular Customers" value={data.length} color="indigo" />
          <MiniStat label="Most Purchases" value={`${data[0]?.purchaseCount} visits`} color="green" />
        </div>
      )}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>info</span>
        <p className="text-sm text-indigo-700 font-medium">Customers with <span className="font-black">3 or more purchases</span> are considered regular customers.</p>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Regular Customers</h3>
            <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Customer', 'Phone', 'Email', 'Total Purchases', 'Last Purchase', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No regular customers found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4"><Badge color="green">{c.purchaseCount} purchases</Badge></td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Overdue Credits Tab ──────────────────────────────────────────────────────
const OverdueCreditsTab = () => {
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });

  const totalOutstanding = data?.reduce((sum, c) => sum + c.outstandingAmount, 0) ?? 0;

  return (
    <div>
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <MiniStat label="Overdue Customers" value={data.length} color="red" />
          <MiniStat label="Total Outstanding" value={fmt(totalOutstanding)} color="amber" />
        </div>
      )}
      <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
        <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>warning</span>
        <p className="text-sm text-red-700 font-medium">Customers with <span className="font-black">unpaid invoices older than 1 month</span>.</p>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Overdue Credit Customers</h3>
            <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>
                {['Customer', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No overdue credits found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4 font-bold text-red-600">{fmt(c.outstandingAmount)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold">{c.oldestOverdueDays} days ago</span>
                    </td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const CustomerReportsPage = () => {
  const [tab, setTab] = useState('top-spenders');
  return (
    <div>
      <PageHeader title="Customer Reports" subtitle="Top spenders, regular customers, and overdue credit balances" />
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
