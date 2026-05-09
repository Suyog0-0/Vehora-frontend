import { Eye } from 'lucide-react';
import { Badge, Button, EmptyState } from '../ui';

const PurchaseInvoiceTable = ({ invoices, onView }) => (
  <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
        <tr>
          {['Invoice', 'Vendor', 'Date', 'Items', 'Total Amount', 'Created By', 'Actions'].map((h) => (
            <th key={h} className="px-6 py-4">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {invoices?.length === 0 ? (
          <tr>
            <td colSpan={7}><EmptyState message="No purchase invoices yet." /></td>
          </tr>
        ) : (
          invoices?.map((inv) => (
            <tr key={inv.id} className="hover:bg-indigo-50/30 transition-colors">
              <td className="px-6 py-4 font-bold text-indigo-600">#{inv.id}</td>
              <td className="px-6 py-4 font-semibold text-[#0b1c30]">{inv.vendorName}</td>
              <td className="px-6 py-4 text-slate-500">
                {new Date(inv.invoiceDate).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'short', day: 'numeric',
                })}
              </td>
              <td className="px-6 py-4">
                <Badge color="gray">
                  {inv.items.length} {inv.items.length === 1 ? 'part' : 'parts'}
                </Badge>
              </td>
              <td className="px-6 py-4 font-bold text-emerald-600">
                Rs. {Number(inv.totalAmount).toFixed(2)}
              </td>
              <td className="px-6 py-4 text-slate-500">{inv.createdByName}</td>
              <td className="px-6 py-4">
                <Button size="sm" variant="secondary" onClick={() => onView(inv)}>
                  <Eye size={13} /> View
                </Button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default PurchaseInvoiceTable;