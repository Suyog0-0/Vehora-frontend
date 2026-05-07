import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, FileDown } from 'lucide-react';
import api from '../../../../api/axios';
import { Badge, Spinner, EmptyState, Button } from '../../../../components/ui';
import MiniStat from './MiniStat';
import InvoiceDetailsModal from './InvoiceDetailsModal';
import { exportTopSpendersPDF } from './exportCustomerPDF';

const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const TopSpendersTab = () => {
  const [top, setTop] = useState(10);
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', top],
    queryFn: () => api.get(`/reports/customers/top-spenders?top=${top}`).then(r => r.data),
  });

  const totalRevenue = data?.reduce((sum, c) => sum + c.totalSpent, 0) ?? 0;

  return (
    <div className="space-y-4">

      {/* Summary Stats */}
      {data && data.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <MiniStat label="Customers Shown" value={data.length} color="indigo" />
          <MiniStat label="Total Revenue" value={fmt(totalRevenue)} color="green" />
          <MiniStat label="Top Spender" value={fmt(data[0]?.totalSpent)} color="amber" />
        </div>
      )}

      {/* Filter */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 flex items-end gap-4">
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
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Top {top} Customers by Spending</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button
                  onClick={() => exportTopSpendersPDF(data)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-600/20"
                >
                  <FileDown size={13} /> Export PDF
                </button>
              )}
            </div>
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
                        i === 0 ? 'bg-amber-100 text-amber-600'
                        : i === 1 ? 'bg-slate-200 text-slate-600'
                        : i === 2 ? 'bg-orange-100 text-orange-600'
                        : 'bg-slate-100 text-slate-500'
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
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}
                      >
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <InvoiceDetailsModal
          customerId={selected.customerId}
          customerName={selected.customerName}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default TopSpendersTab;
