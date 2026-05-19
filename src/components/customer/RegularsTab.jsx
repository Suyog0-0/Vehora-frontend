import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, FileDown } from 'lucide-react';
import api from '../../api/axios';
import { Badge, Spinner, EmptyState, Button } from '../ui';
import MiniStat from './MiniStat';
import InvoiceDetailsModal from './InvoiceDetailsModal';
import { exportRegularsPDF } from './exportCustomerPDF';

const RegularsTab = () => {
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });

  return (
    <div className="space-y-4">

      {/* Summary Stats */}
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Regular Customers" value={data.length} color="indigo" />
          <MiniStat label="Most Purchases" value={`${data[0]?.purchaseCount} visits`} color="green" />
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>info</span>
        <p className="text-sm text-indigo-700 font-medium">
          Customers with <span className="font-black">3 or more purchases</span> are considered regular customers.
        </p>
      </div>

      {/* Table */}
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Regular Customers</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button
                  onClick={() => exportRegularsPDF(data)}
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
                {['S.No', 'Customer', 'Phone', 'Email', 'Total Purchases', 'Last Purchase', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={7}><EmptyState message="No regular customers found." /></td></tr>
                : data?.map((c, index) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 text-slate-400 font-medium">{index + 1}</td>
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4"><Badge color="green">{c.purchaseCount} purchases</Badge></td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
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

export default RegularsTab;
