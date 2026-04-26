import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal, Button, Field, Select, ErrorMsg } from '../../components/ui';

// Create Modal
export const CreateSalesInvoiceModal = ({
  onClose,
  onSubmit,
  isPending,
  serverError,
  customers,
  parts,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [isPaid, setIsPaid] = useState(true);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ partId: '', quantity: 1, unitPrice: '' }]);
  const [errors, setErrors] = useState({});

  // Auto-fill unit price when part is selected
  const handlePartChange = (index, partId) => {
    const updated = [...items];
    updated[index].partId = partId;
    const selectedPart = parts.find((p) => p.id === parseInt(partId));
    if (selectedPart) updated[index].unitPrice = selectedPart.price;
    else updated[index].unitPrice = '';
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
    if (!customerId) newErrors.customerId = 'Please select a customer.';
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
      customerId: parseInt(customerId),
      isPaid,
      notes: notes || null,
      items: items.map((item) => ({
        partId: parseInt(item.partId),
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unitPrice),
      })),
    });
  };

  // Calculate subtotal, discount, total
  const subTotal = items.reduce((sum, item) => {
    return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0);
  }, 0);
  const discountAmount = subTotal > 5000 ? subTotal * 0.1 : 0;
  const totalAmount = subTotal - discountAmount;

  return (
    <Modal
      title="Create Sales Invoice"
      subtitle="Sell vehicle parts and generate a customer invoice."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Saving…' : 'Create Invoice'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {serverError && <ErrorMsg message={serverError} />}

        {/* Customer + Payment */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Customer" error={errors.customerId}>
            <Select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              error={errors.customerId}
            >
              <option value="">Select customer…</option>
              {customers?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} — {c.vehicleNumber}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Payment Status">
            <Select value={isPaid ? 'true' : 'false'} onChange={(e) => setIsPaid(e.target.value === 'true')}>
              <option value="true">Paid</option>
              <option value="false">Credit (Unpaid)</option>
            </Select>
          </Field>
        </div>

        {/* Line Items */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>
                shopping_cart
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Line Items</h3>
            </div>
            <Button size="sm" variant="secondary" onClick={addItem}>
              <Plus size={13} /> Add Part
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                <div className="grid grid-cols-3 gap-3">
                  {/* Part */}
                  <div className="col-span-3">
                    <Field label="Part" error={errors[`part_${index}`]}>
                      <Select
                        value={item.partId}
                        onChange={(e) => handlePartChange(index, e.target.value)}
                        error={errors[`part_${index}`]}
                      >
                        <option value="">Select part…</option>
                        {parts?.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.stockQuantity === 0}>
                            {p.name} — {p.category} (Stock: {p.stockQuantity})
                            {p.stockQuantity === 0 ? ' [OUT]' : ''}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>

                  {/* Quantity */}
                  <Field label="Quantity" error={errors[`qty_${index}`]}>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className={`w-full rounded-lg bg-white border px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                        errors[`qty_${index}`] ? 'border-red-400' : 'border-slate-200'
                      }`}
                    />
                  </Field>

                  {/* Unit Price */}
                  <Field label="Unit Price (Rs.)" error={errors[`price_${index}`]}>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      className={`w-full rounded-lg bg-white border px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                        errors[`price_${index}`] ? 'border-red-400' : 'border-slate-200'
                      }`}
                    />
                  </Field>

                  {/* Line Total */}
                  <div className="flex flex-col justify-end">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Line Total
                    </p>
                    <p className="text-sm font-bold text-indigo-600 py-3">
                      Rs. {((parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0)).toFixed(2)}
                    </p>
                  </div>
                </div>

                {items.length > 1 && (
                  <div className="flex justify-end mt-2">
                    <Button size="sm" variant="danger" onClick={() => removeItem(index)}>
                      <Trash2 size={13} /> Remove
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <Field label="Notes (optional)">
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes…"
            className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
          />
        </Field>

        {/* Summary */}
        <div className="rounded-lg border border-slate-100 overflow-hidden">
          <div className="px-5 py-3 flex justify-between text-sm text-slate-500 border-b border-slate-100">
            <span>Subtotal</span>
            <span className="font-medium text-[#0b1c30]">Rs. {subTotal.toFixed(2)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="px-5 py-3 flex justify-between text-sm border-b border-slate-100 bg-emerald-50">
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>loyalty</span>
                Loyalty Discount (10%)
              </span>
              <span className="font-bold text-emerald-600">− Rs. {discountAmount.toFixed(2)}</span>
            </div>
          )}

          <div className="bg-indigo-50 border-t border-indigo-100 px-5 py-4 flex justify-between items-center">
            <span className="text-sm font-semibold text-indigo-700">Total Amount</span>
            <span className="text-xl font-black text-indigo-700">Rs. {totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {subTotal > 5000 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-emerald-700">
            <span className="material-symbols-outlined text-emerald-500" style={{ fontSize: '18px' }}>
              star
            </span>
            <span className="font-semibold">Loyalty discount applied!</span> Customer qualifies for 10% off on purchases over Rs. 5,000.
          </div>
        )}
      </div>
    </Modal>
  );
};

// View Modal
export const ViewSalesInvoiceModal = ({ invoice, onClose, onMarkPaid, isMarkingPaid }) => (
  <Modal
    title={`Invoice #${invoice.id}`}
    subtitle={`${invoice.customerName} — ${new Date(invoice.invoiceDate).toLocaleDateString()}`}
    onClose={onClose}
    footer={
      <div className="flex gap-3 w-full justify-between">
        {!invoice.isPaid && (
          <Button
            variant="primary"
            onClick={() => onMarkPaid(invoice.id)}
            disabled={isMarkingPaid}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>payments</span>
            {isMarkingPaid ? 'Processing…' : 'Mark as Paid'}
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    }
  >
    <div className="space-y-5 text-sm">
      {/* Header info */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Customer</p>
          <p className="font-semibold text-[#0b1c30]">{invoice.customerName}</p>
          <p className="text-xs text-slate-400">{invoice.customerPhone}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Vehicle</p>
          <p className="font-semibold text-[#0b1c30]">{invoice.vehicleNumber}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Created By</p>
          <p className="font-semibold text-[#0b1c30]">{invoice.createdByName}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Invoice Date</p>
          <p className="font-semibold text-[#0b1c30]">
            {new Date(invoice.invoiceDate).toLocaleDateString('en-IN', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* Payment status */}
      <div className={`rounded-lg px-4 py-3 flex items-center gap-2 ${
        invoice.isPaid
          ? 'bg-emerald-50 border border-emerald-200'
          : 'bg-amber-50 border border-amber-200'
      }`}>
        <span className={`material-symbols-outlined ${invoice.isPaid ? 'text-emerald-500' : 'text-amber-500'}`}
          style={{ fontSize: '18px' }}>
          {invoice.isPaid ? 'check_circle' : 'pending'}
        </span>
        <span className={`text-sm font-semibold ${invoice.isPaid ? 'text-emerald-700' : 'text-amber-700'}`}>
          {invoice.isPaid ? 'Paid' : 'Unpaid — Credit'}
        </span>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div className="bg-slate-50 rounded-lg px-4 py-3">
          <p className="text-xs text-slate-400 mb-1">Notes</p>
          <p className="text-slate-700">{invoice.notes}</p>
        </div>
      )}

      {/* Line items */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">Line Items</h3>
        <div className="overflow-hidden rounded-lg border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Part', 'Category', 'Qty', 'Unit Price', 'Total'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-[#0b1c30]">{item.partName}</td>
                  <td className="px-4 py-3 text-slate-500">{item.partCategory}</td>
                  <td className="px-4 py-3 text-slate-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-slate-600">Rs. {Number(item.unitPrice).toFixed(2)}</td>
                  <td className="px-4 py-3 font-semibold text-[#0b1c30]">
                    Rs. {Number(item.totalPrice).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals */}
      <div className="rounded-lg border border-slate-100 overflow-hidden">
        <div className="px-5 py-3 flex justify-between text-sm text-slate-500 border-b border-slate-100">
          <span>Subtotal</span>
          <span className="font-medium text-[#0b1c30]">Rs. {Number(invoice.subTotal).toFixed(2)}</span>
        </div>
        {Number(invoice.discountAmount) > 0 && (
          <div className="px-5 py-3 flex justify-between text-sm border-b border-slate-100 bg-emerald-50">
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>loyalty</span>
              Loyalty Discount (10%)
            </span>
            <span className="font-bold text-emerald-600">− Rs. {Number(invoice.discountAmount).toFixed(2)}</span>
          </div>
        )}
        <div className="bg-indigo-50 px-5 py-4 flex justify-between items-center">
          <span className="text-sm font-semibold text-indigo-700">Total Amount</span>
          <span className="text-xl font-black text-indigo-700">
            Rs. {Number(invoice.totalAmount).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  </Modal>
);