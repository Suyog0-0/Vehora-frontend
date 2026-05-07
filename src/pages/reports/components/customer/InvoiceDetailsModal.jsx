import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../../../api/axios';
import { Button, Spinner, EmptyState } from '../../../../components/ui';

const ONE_MONTH_AGO = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

const getStatus = (inv) => {
  if (inv.isPaid) return { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' };
  if (new Date(inv.invoiceDate) < ONE_MONTH_AGO) return { label: 'Overdue', cls: 'bg-red-100 text-red-700' };
  return { label: 'Unpaid', cls: 'bg-amber-100 text-amber-700' };
};

const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const InvoiceDetailsModal = ({ customerId, customerName, onClose }) => {
  const [expandedId, setExpandedId] = useState(null);

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['customer-invoices', customerId],
    queryFn: () =>
      api.get('/salesinvoices').then(r => r.data.filter(inv => inv.customerId === customerId)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">

        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-start justify-between flex-shrink-0">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1">Invoice History</p>
            <h2 className="text-xl font-black text-[#0b1c30]">{customerName}</h2>
            {!isLoading && invoices && (
              <p className="text-sm text-slate-400 mt-0.5">{invoices.length} invoice(s) found</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-8 py-6 space-y-3">
          {isLoading ? (
            <Spinner />
          ) : !invoices || invoices.length === 0 ? (
            <EmptyState message="No invoices found for this customer." />
          ) : (
            invoices.map((inv) => {
              const status = getStatus(inv);
              const isOpen = expandedId === inv.id;
              return (
                <div key={inv.id} className="rounded-xl border border-slate-200 overflow-hidden">

                  {/* Collapsible Row */}
                  <button
                    onClick={() => setExpandedId(isOpen ? null : inv.id)}
                    className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-bold text-[#0b1c30] text-sm">Invoice #{inv.id}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${status.cls}`}>
                        {status.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(inv.invoiceDate).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-black text-indigo-600">{fmt(inv.totalAmount)}</span>
                      {isOpen
                        ? <ChevronUp size={15} className="text-slate-400" />
                        : <ChevronDown size={15} className="text-slate-400" />}
                    </div>
                  </button>

                  {/* Expanded Detail */}
                  {isOpen && (
                    <div className="px-5 py-5 border-t border-slate-100 space-y-4 bg-white">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Part</th>
                            <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Qty</th>
                            <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Unit Price</th>
                            <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {inv.items?.map((item) => (
                            <tr key={item.id}>
                              <td className="px-4 py-3 font-medium text-[#0b1c30]">{item.partName}</td>
                              <td className="px-4 py-3 text-center text-slate-500">{item.quantity}</td>
                              <td className="px-4 py-3 text-right text-slate-500">{fmt(item.unitPrice)}</td>
                              <td className="px-4 py-3 text-right font-semibold text-[#0b1c30]">{fmt(item.totalPrice)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                        <div className="flex justify-between text-sm text-slate-500">
                          <span>Subtotal</span>
                          <span>{fmt(inv.subTotal)}</span>
                        </div>
                        {Number(inv.discountAmount) > 0 && (
                          <div className="flex justify-between text-sm text-emerald-600 font-medium">
                            <span>Loyalty Discount (10%)</span>
                            <span>- {fmt(inv.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                          <span className="text-sm font-bold text-[#0b1c30]">Total</span>
                          <span className="text-lg font-black text-indigo-600">{fmt(inv.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end flex-shrink-0">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>

      </div>
    </div>
  );
};

export default InvoiceDetailsModal;
