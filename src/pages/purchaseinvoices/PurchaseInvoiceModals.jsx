import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal, Button, Field, Select, ErrorMsg } from '../../components/ui';

export const CreatePurchaseInvoiceModal = ({
  onClose, onSubmit, isPending, serverError, vendors, parts,
}) => {
  const [vendorId, setVendorId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ partId: '', quantity: 1, unitPrice: '' }]);
  const [errors, setErrors] = useState({});

  const handlePartChange = (index, partId) => {
    const updated = [...items];
    updated[index].partId = partId;
    const selectedPart = parts.find((p) => p.id === parseInt(partId));
    updated[index].unitPrice = selectedPart ? selectedPart.price : '';
    setItems(updated);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => setItems([...items, { partId: '', quantity: 1, unitPrice: '' }]);

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};
    if (!vendorId) newErrors.vendorId = 'Please select a vendor.';
    if (!invoiceDate) newErrors.invoiceDate = 'Please select a date.';
    items.forEach((item, i) => {
      if (!item.partId) newErrors[`part_${i}`] = 'Select a part.';
      if (!item.quantity || item.quantity <= 0) newErrors[`qty_${i}`] = 'Must be > 0.';
      if (!item.unitPrice || item.unitPrice <= 0) newErrors[`price_${i}`] = 'Must be > 0.';
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      vendorId: parseInt(vendorId),
      invoiceDate: new Date(invoiceDate).toISOString(),
      notes: notes || null,
      items: items.map((item) => ({
        partId: parseInt(item.partId),
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unitPrice),
      })),
    });
  };

  const total = items.reduce((sum, item) => {
    return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
  }, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#0b1c30]">Create Purchase Invoice</h2>
            <p className="text-sm text-slate-400 mt-1">Record a new stock purchase from a vendor.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {serverError && <ErrorMsg message={serverError} />}

          {/* Vendor + Date */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Vendor" error={errors.vendorId}>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>storefront</span>
                <select
                  value={vendorId}
                  onChange={(e) => setVendorId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
                >
                  <option value="">Select vendor...</option>
                  {vendors?.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </Field>

            <Field label="Invoice Date" error={errors.invoiceDate}>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full py-3 px-4 bg-slate-100 border-none rounded-lg text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </Field>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#0b1c30]">Invoice Items</h3>
              <Button size="sm" variant="secondary" onClick={addItem}>
                <Plus size={13} /> Add Part
              </Button>
            </div>

            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Part</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 w-24">Qty</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 w-32">Unit Price</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400 w-32">Total</th>
                    <th className="w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-5 py-3">
                        <select
                          value={item.partId}
                          onChange={(e) => handlePartChange(index, e.target.value)}
                          className={`w-full bg-slate-100 border-none rounded-lg px-3 py-2 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${errors[`part_${index}`] ? 'ring-1 ring-red-400' : ''}`}
                        >
                          <option value="">Select part...</option>
                          {parts?.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — {p.category} (Stock: {p.stockQuantity})
                            </option>
                          ))}
                        </select>
                        {errors[`part_${index}`] && <p className="text-xs text-red-500 mt-1">{errors[`part_${index}`]}</p>}
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          className={`w-full text-center bg-slate-100 border-none rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${errors[`qty_${index}`] ? 'ring-1 ring-red-400' : ''}`}
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                          className={`w-full bg-slate-100 border-none rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${errors[`price_${index}`] ? 'ring-1 ring-red-400' : ''}`}
                        />
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-[#0b1c30]">
                        Rs. {((parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0)).toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {items.length > 1 && (
                          <button onClick={() => removeItem(index)} className="text-slate-300 hover:text-red-500 transition-colors">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes + Total */}
          <div className="grid grid-cols-2 gap-6">
            <Field label="Notes (optional)">
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes about this purchase..."
                className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
              />
            </Field>

            <div className="bg-slate-50 rounded-xl p-5 space-y-3">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Items Total</span>
                <span className="font-medium text-[#0b1c30]">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#0b1c30]">Grand Total</span>
                <span className="text-xl font-black text-indigo-600">Rs. {total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-100 flex justify-end gap-3 bg-white">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Saving…' : 'Create Invoice'}
          </Button>
        </div>

      </div>
    </div>
  );
};





export const ViewPurchaseInvoiceModal = ({ invoice, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#0b1c30]">Invoice #{invoice.id}</h2>
          <p className="text-sm text-slate-400 mt-1">Issued on {new Date(invoice.invoiceDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* <button className="flex items-center gap-2 px-4 py-2 bg-[#0b1c30] text-white rounded-lg text-sm font-semibold">
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>download</span>
            Download PDF
          </button> */}
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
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
            <p className="font-bold text-[#0b1c30]">{new Date(invoice.invoiceDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p className="text-xs text-slate-400 mt-1">Created: {new Date(invoice.createdAt).toLocaleDateString()}</p>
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
              <div className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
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
              <span className="text-2xl font-black text-indigo-600">Rs. {Number(invoice.totalAmount).toFixed(2)}</span>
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