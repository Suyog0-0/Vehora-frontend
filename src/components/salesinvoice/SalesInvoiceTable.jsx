import { Eye, Mail, MailCheck } from 'lucide-react';
import { Badge, Button, EmptyState } from '../ui';

const SalesInvoiceTable = ({ invoices, onView, onResendEmail, isResending }) => (
  <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
    <table className="w-full text-sm">
      <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
        <tr>
          {['Invoice', 'Customer', 'Vehicle', 'Items', 'Discount', 'Total', 'Payment', 'Email', 'Actions'].map((h) => (
            <th key={h} className="px-5 py-4">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {invoices?.length === 0 ? (
          <tr>
            <td colSpan={9}><EmptyState message="No sales invoices yet." /></td>
          </tr>
        ) : (
          invoices?.map((inv) => (
            <tr key={inv.id} className="hover:bg-indigo-50/30 transition-colors">

              {/* Invoice # */}
              <td className="px-5 py-4 font-bold text-indigo-600">#{inv.id}</td>

              {/* Customer */}
              <td className="px-5 py-4">
                <p className="font-semibold text-[#0b1c30]">{inv.customerName}</p>
                <p className="text-xs text-slate-400">{inv.customerPhone}</p>
              </td>

              {/* Vehicle */}
              <td className="px-5 py-4 text-slate-600">{inv.vehicleNumber}</td>

              {/* Items */}
              <td className="px-5 py-4">
                <Badge color="gray">
                  {inv.items.length} {inv.items.length === 1 ? 'part' : 'parts'}
                </Badge>
              </td>

              {/* Discount */}
              <td className="px-5 py-4">
                {Number(inv.discountAmount) > 0 ? (
                  <span className="text-emerald-600 font-semibold text-xs bg-emerald-50 px-2 py-1 rounded-full">
                    − Rs. {Number(inv.discountAmount).toFixed(2)}
                  </span>
                ) : (
                  <span className="text-slate-300 text-xs">—</span>
                )}
              </td>

              {/* Total */}
              <td className="px-5 py-4 font-bold text-[#0b1c30]">
                Rs. {Number(inv.totalAmount).toFixed(2)}
              </td>

              {/* Payment */}
              <td className="px-5 py-4">
                <Badge color={inv.isPaid ? 'green' : 'yellow'}>
                  {inv.isPaid ? 'Paid' : 'Unpaid'}
                </Badge>
              </td>

              {/* Email status + resend */}
              <td className="px-5 py-4">
                {inv.emailSent ? (
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-1 rounded-full text-xs font-semibold">
                      <MailCheck size={11} /> Sent
                    </span>
                    <button
                      onClick={() => onResendEmail(inv.id)}
                      disabled={isResending}
                      title="Resend invoice email"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 transition-colors disabled:opacity-40"
                    >
                      <Mail size={13} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onResendEmail(inv.id)}
                    disabled={isResending}
                    title="Send invoice email"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 transition-colors disabled:opacity-40"
                  >
                    <Mail size={12} /> Send
                  </button>
                )}
              </td>

              {/* Actions */}
              <td className="px-5 py-4">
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

export default SalesInvoiceTable;