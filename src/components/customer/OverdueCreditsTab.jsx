import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, FileDown } from 'lucide-react';
import api from '../../api/axios';
import { Spinner, EmptyState, Button } from '../ui';
import MiniStat from './MiniStat';
import InvoiceDetailsModal from './InvoiceDetailsModal';
import { exportOverduePDF } from './exportCustomerPDF';

const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const OverdueCreditsTab = () => {
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });

  const totalOutstanding = data?.reduce((sum, c) => sum + c.outstandingAmount, 0) ?? 0;

  return (
    <div className="space-y-4">

      {/* Summary Stats */}
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Overdue Customers" value={data.length} color="red" />
          <MiniStat label="Total Outstanding" value={fmt(totalOutstanding)} color="amber" />
        </div>
      )}

      {/* Warning Banner */}
      <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>warning</span>
        <p className="text-sm text-red-700 font-medium">
          Customers with <span className="font-black">unpaid invoices older than 1 month</span>.
        </p>
      </div>

      {/* Table */}
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Overdue Credit Customers</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button
                  onClick={() => exportOverduePDF(data)}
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
                {['S.No', 'Customer', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={7}><EmptyState message="No overdue credits found." /></td></tr>
                : data?.map((c, index) => (
                  <tr key={c.customerId} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4 font-bold text-red-600">{fmt(c.outstandingAmount)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                        {c.oldestOverdueDays} days ago
                      </span>
                    </td>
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

export default OverdueCreditsTab;
