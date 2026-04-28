import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, AlertCircle, Eye, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, EmptyState, Button } from '../../components/ui';

const ONE_MONTH_AGO = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
const PAGE_SIZE = 5;
const MODAL_PAGE_SIZE = 5;

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination = ({ total, page, onPage, pageSize = PAGE_SIZE }) => {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, '...', totalPages];
    if (page >= totalPages - 3) return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', page - 1, page, page + 1, '...', totalPages];
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-slate-100 shadow-[0px_4px_12px_rgba(19,27,46,0.04)]">
      <p className="text-xs text-slate-400 font-medium">
        Showing{' '}
        <span className="font-bold text-slate-600">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}</span>
        {' '}of{' '}
        <span className="font-bold text-slate-600">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          className="p-2 rounded-lg text-slate-400 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft size={15} />
        </button>
        {getPageNumbers().map((p, idx) =>
          p === '...'
            ? <span key={`ellipsis-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-slate-400">…</span>
            : (
              <button
                key={p}
                onClick={() => onPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  p === page
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/25'
                    : 'text-slate-500 hover:bg-violet-50 hover:text-violet-600'
                }`}
              >
                {p}
              </button>
            )
        )}
        <button
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          className="p-2 rounded-lg text-slate-400 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
};

// ─── Invoice Details Modal ────────────────────────────────────────────────────
const InvoiceDetailsModal = ({ customerId, customerName, onClose }) => {
  const [expandedInvoices, setExpandedInvoices] = useState({});
  const [page, setPage] = useState(1);

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['customer-invoices', customerId],
    queryFn: () => api.get('/salesinvoices').then(r =>
      r.data.filter(inv => inv.customerId === customerId)
    ),
  });

  const toggleInvoice = (id) => {
    setExpandedInvoices(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const getStatus = (inv) => {
    if (inv.isPaid) return 'Paid';
    if (new Date(inv.invoiceDate) < ONE_MONTH_AGO) return 'Overdue';
    return 'Unpaid';
  };

  const statusStyle = {
    Paid: 'bg-emerald-50 text-emerald-700',
    Unpaid: 'bg-amber-50 text-amber-700',
    Overdue: 'bg-rose-50 text-rose-700',
  };

  const paginatedInvoices = invoices?.slice((page - 1) * MODAL_PAGE_SIZE, page * MODAL_PAGE_SIZE) ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/20 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl h-[821px] rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-16 py-10 flex justify-between items-center border-b border-slate-100 flex-shrink-0">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-1">Customer Statements</p>
            <h1 className="text-3xl font-bold text-[#0b1c30]">Invoices for '{customerName}'</h1>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-900 transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Scrollable Invoice List */}
        <div className="flex-1 overflow-y-auto px-16 py-8 space-y-4 min-h-0">
          {isLoading ? (
            <Spinner />
          ) : !invoices || invoices.length === 0 ? (
            <EmptyState message="No invoices found for this customer." />
          ) : (
            paginatedInvoices.map((inv) => {
              const status = getStatus(inv);
              const isExpanded = !!expandedInvoices[inv.id];
              return (
                <section key={inv.id} className="rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => toggleInvoice(inv.id)}
                    className="w-full flex justify-between items-center px-6 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                  >
                    <div className="flex items-center gap-4">
                      <h3 className="text-base font-semibold text-[#0b1c30]">Invoice #{inv.id}</h3>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${statusStyle[status]}`}>
                        {status}
                      </span>
                      <p className="text-slate-400 text-xs font-semibold">
                        Date: {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-indigo-600">{fmt(inv.totalAmount)}</span>
                      {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-6 py-6 space-y-6 border-t border-slate-100">
                      <div className="overflow-hidden rounded-lg border border-slate-100">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Part Name</th>
                              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">QTY</th>
                              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Unit Price</th>
                              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {inv.items?.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-700">{item.partName}</td>
                                <td className="px-6 py-4 text-center text-slate-600">{item.quantity}</td>
                                <td className="px-6 py-4 text-right text-slate-600">{fmt(item.unitPrice)}</td>
                                <td className="px-6 py-4 text-right font-semibold text-[#0b1c30]">{fmt(item.totalPrice)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-end">
                        <div className="w-72 space-y-2 bg-slate-50 p-6 rounded-xl">
                          <div className="flex justify-between text-sm text-slate-500">
                            <span>Subtotal</span>
                            <span>{fmt(inv.subTotal)}</span>
                          </div>
                          {Number(inv.discountAmount) > 0 && (
                            <div className="flex justify-between text-sm text-emerald-600">
                              <span>Loyalty Discount (10%)</span>
                              <span>-{fmt(inv.discountAmount)}</span>
                            </div>
                          )}
                          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                            <span className="text-lg font-semibold text-[#0b1c30]">Final Total</span>
                            <span className="text-2xl font-bold text-indigo-600">{fmt(inv.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>

        {/* Footer — pagination + close, OUTSIDE overflow-y-auto, flex-shrink-0 so it's always visible */}
        <div className="flex-shrink-0 px-16 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="flex-1">
            {invoices && invoices.length > MODAL_PAGE_SIZE && (
              <Pagination
                total={invoices.length}
                page={page}
                onPage={(p) => { setPage(p); setExpandedInvoices({}); }}
                pageSize={MODAL_PAGE_SIZE}
              />
            )}
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 px-6 py-3 text-sm font-semibold bg-[#0b1c30] text-white hover:bg-slate-800 transition-all rounded-lg shadow-lg"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

// ─── Tab Button ───────────────────────────────────────────────────────────────
const Tab = ({ icon, label, active, onClick }) => {
  const IconComponent = icon;
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
        active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
      }`}
    >
      <IconComponent size={15} />
      {label}
    </button>
  );
};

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
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', top],
    queryFn: () => api.get(`/reports/customers/top-spenders?top=${top}`).then(r => r.data),
  });

  const totalRevenue = data?.reduce((sum, c) => sum + c.totalSpent, 0) ?? 0;
  const paginated = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [];

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <MiniStat label="Customers Shown" value={data.length} color="indigo" />
          <MiniStat label="Total Revenue" value={fmt(totalRevenue)} color="green" />
          <MiniStat label="Top Spender" value={fmt(data[0]?.totalSpent)} color="amber" />
        </div>
      )}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 flex items-end gap-4">
        <span className="material-symbols-outlined text-indigo-400">filter_list</span>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Show Top</label>
          <select
            value={top}
            onChange={e => { setTop(Number(e.target.value)); setPage(1); }}
            className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
          >
            {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? <Spinner /> : (
        <>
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
                {paginated.length === 0
                  ? <tr><td colSpan={6}><EmptyState message="No data found." /></td></tr>
                  : paginated.map((c, i) => {
                    const globalRank = (page - 1) * PAGE_SIZE + i;
                    return (
                      <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                            globalRank === 0 ? 'bg-amber-100 text-amber-600'
                            : globalRank === 1 ? 'bg-slate-200 text-slate-600'
                            : globalRank === 2 ? 'bg-orange-100 text-orange-600'
                            : 'bg-slate-100 text-slate-500'
                          }`}>{globalRank + 1}</span>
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
                    );
                  })}
              </tbody>
            </table>
          </div>
          <Pagination total={data?.length ?? 0} page={page} onPage={setPage} />
        </>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Regular Customers Tab ────────────────────────────────────────────────────
const RegularsTab = () => {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });

  const paginated = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [];

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Regular Customers" value={data.length} color="indigo" />
          <MiniStat label="Most Purchases" value={`${data[0]?.purchaseCount} visits`} color="green" />
        </div>
      )}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>info</span>
        <p className="text-sm text-indigo-700 font-medium">Customers with <span className="font-black">3 or more purchases</span> are considered regular customers.</p>
      </div>

      {isLoading ? <Spinner /> : (
        <>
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
                {paginated.length === 0
                  ? <tr><td colSpan={6}><EmptyState message="No regular customers found." /></td></tr>
                  : paginated.map((c) => (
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
          <Pagination total={data?.length ?? 0} page={page} onPage={setPage} />
        </>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Overdue Credits Tab ──────────────────────────────────────────────────────
const OverdueCreditsTab = () => {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });

  const totalOutstanding = data?.reduce((sum, c) => sum + c.outstandingAmount, 0) ?? 0;
  const paginated = data?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) ?? [];

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Overdue Customers" value={data.length} color="red" />
          <MiniStat label="Total Outstanding" value={fmt(totalOutstanding)} color="amber" />
        </div>
      )}
      <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>warning</span>
        <p className="text-sm text-red-700 font-medium">Customers with <span className="font-black">unpaid invoices older than 1 month</span>.</p>
      </div>

      {isLoading ? <Spinner /> : (
        <>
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
                {paginated.length === 0
                  ? <tr><td colSpan={6}><EmptyState message="No overdue credits found." /></td></tr>
                  : paginated.map((c) => (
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
          <Pagination total={data?.length ?? 0} page={page} onPage={setPage} />
        </>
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