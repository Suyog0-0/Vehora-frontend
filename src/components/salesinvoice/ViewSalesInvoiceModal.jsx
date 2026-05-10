import { useState } from 'react';
import { MailCheck, Mail } from 'lucide-react';
import { Button } from '../ui';
import SendEmailPanel from './SendEmailPanel';

const ViewSalesInvoiceModal = ({ invoice, onClose, onMarkPaid, isMarkingPaid }) => {
  const [showEmailPanel, setShowEmailPanel] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold text-[#0b1c30]">Invoice #{invoice.id}</h2>
            <p className="text-sm text-slate-400 mt-1">
              Issued on {new Date(invoice.invoiceDate).toLocaleDateString('en-IN', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">

          {/* Customer + Vehicle + Payment Status */}
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Customer Details</p>
              <p className="font-bold text-[#0b1c30]">{invoice.customerName}</p>
              <p className="text-sm text-slate-500">{invoice.customerPhone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Vehicle</p>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-indigo-500">directions_car</span>
                </div>
                <div>
                  <p className="font-bold text-[#0b1c30]">{invoice.vehicleNumber}</p>
                  <p className="text-xs text-slate-400">Created by {invoice.createdByName}</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Payment Status</p>
              <div className={`p-3 rounded-xl flex items-center gap-2 ${invoice.isPaid ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'}`}>
                <span className={`material-symbols-outlined ${invoice.isPaid ? 'text-emerald-500' : 'text-amber-500'}`} style={{ fontSize: '18px' }}>
                  {invoice.isPaid ? 'check_circle' : 'pending'}
                </span>
                <span className={`text-sm font-semibold ${invoice.isPaid ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {invoice.isPaid ? 'Paid' : 'Unpaid — Credit'}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-slate-50 rounded-lg px-4 py-3">
              <p className="text-xs text-slate-400 mb-1">Notes & Instructions</p>
              <p className="text-sm text-slate-700">{invoice.notes}</p>
            </div>
          )}

          {/* Line Items Table */}
          <div className="overflow-hidden rounded-xl border border-slate-100">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Part / Service', 'Category', 'Qty', 'Unit Price', 'Total'].map((h) => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item) => (
                  <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#0b1c30]">{item.partName}</td>
                    <td className="px-5 py-4">
                      <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-semibold text-slate-500">{item.partCategory}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{item.quantity}</td>
                    <td className="px-5 py-4 text-slate-600">Rs. {Number(item.unitPrice).toFixed(2)}</td>
                    <td className="px-5 py-4 font-bold text-[#0b1c30]">Rs. {Number(item.totalPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary + Invoice Activity */}
          <div className="grid grid-cols-2 gap-6">

            {/* Invoice Activity */}
            <div className="bg-[#0b1c30] rounded-xl p-6 text-white">
              <p className="font-bold mb-4">Invoice Activity</p>
              <div className="space-y-4">
                {invoice.emailSent && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium flex items-center gap-1.5">
                        <MailCheck size={13} className="text-indigo-400" /> Invoice Emailed
                      </p>
                      <p className="text-xs text-slate-400">
                        To {invoice.emailSentTo}
                        {invoice.emailSentAt && ` · ${new Date(invoice.emailSentAt).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Payment Received</p>
                    <p className="text-xs text-slate-400">{new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Invoice Generated</p>
                    <p className="text-xs text-slate-400">By {invoice.createdByName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-[#0b1c30]">Rs. {Number(invoice.subTotal).toFixed(2)}</span>
              </div>
              {Number(invoice.discountAmount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>workspace_premium</span>
                    Loyalty Discount (10%)
                  </span>
                  <span className="font-bold text-emerald-600">− Rs. {Number(invoice.discountAmount).toFixed(2)}</span>
                </div>
              )}
              <div className="h-px bg-slate-100" />
              <div className="flex justify-between items-center pt-1">
                <span className="text-lg font-bold text-[#0b1c30]">Total</span>
                <span className="text-2xl font-black text-indigo-600">Rs. {Number(invoice.totalAmount).toFixed(2)}</span>
              </div>
            </div>

          </div>

          {/* Email Panel (toggle) */}
          {showEmailPanel ? (
            <SendEmailPanel invoice={invoice} onClose={() => setShowEmailPanel(false)} />
          ) : (
            <button
              onClick={() => setShowEmailPanel(true)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-colors text-sm ${
                invoice.emailSent
                  ? 'bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100'
                  : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                {invoice.emailSent
                  ? <><MailCheck size={15} className="text-indigo-500" /> Invoice emailed to {invoice.emailSentTo}</>
                  : <><Mail size={15} /> Invoice email not yet sent</>}
              </span>
              <span className="text-xs font-semibold text-indigo-500">
                {invoice.emailSent ? 'Resend ↗' : 'Send Now ↗'}
              </span>
            </button>
          )}

        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>verified</span>
            Powered by Vehora Logistics Pro
          </p>
          <div className="flex gap-3">
            {!invoice.isPaid && (
              <Button variant="primary" onClick={() => onMarkPaid(invoice.id)} disabled={isMarkingPaid}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>payments</span>
                {isMarkingPaid ? 'Processing…' : 'Mark as Paid'}
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>Close</Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ViewSalesInvoiceModal;