import { Button } from '../ui';

const ViewPurchaseInvoiceModal = ({ invoice, onClose }) => (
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

        {/* Vendor + Dates + Created By */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Vendor</p>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-500">storefront</span>
              </div>
              <p className="font-bold text-[#0b1c30]">{invoice.vendorName}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Invoice Date</p>
            <p className="font-bold text-[#0b1c30]">
              {new Date(invoice.invoiceDate).toLocaleDateString('en-IN', {
                year: 'numeric', month: 'long', day: 'numeric',
              })}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Created: {new Date(invoice.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Created By</p>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="font-semibold text-[#0b1c30] text-sm">{invoice.createdByName}</p>
              <p className="text-xs text-slate-400">Staff Member</p>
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
                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-semibold text-slate-500">
                      {item.partCategory}
                    </span>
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
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Invoice Generated</p>
                  <p className="text-xs text-slate-400">By {invoice.createdByName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Grand Total */}
          <div className="space-y-3 flex flex-col justify-center">
            <div className="h-px bg-slate-100" />
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-[#0b1c30]">Grand Total</span>
              <span className="text-2xl font-black text-indigo-600">
                Rs. {Number(invoice.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
        <p className="text-xs text-slate-400 flex items-center gap-1">
          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>verified</span>
          Powered by Vehora Logistics Pro
        </p>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>

    </div>
  </div>
);

export default ViewPurchaseInvoiceModal;