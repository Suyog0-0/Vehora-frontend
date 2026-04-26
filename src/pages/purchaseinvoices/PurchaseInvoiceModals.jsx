import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal, Button, Field, Select, ErrorMsg } from '../../components/ui';

// ─── Create Modal ─────────────────────────────────────────────────────────────
export const CreatePurchaseInvoiceModal = ({
  onClose,
  onSubmit,
  isPending,
  serverError,
  vendors,
  parts,
}) => {
  const [vendorId, setVendorId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { partId: '', quantity: 1, unitPrice: '' },
  ]);
  const [errors, setErrors] = useState({});

  // Auto-fill unit price when part is selected
  const handlePartChange = (index, partId) => {
    const updated = [...items];
    updated[index].partId = partId;
    const selectedPart = parts.find((p) => p.id === parseInt(partId));
    if (selectedPart) {
      updated[index].unitPrice = selectedPart.price;
    } else {
      updated[index].unitPrice = '';
    }
    setItems(updated);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { partId: '', quantity: 1, unitPrice: '' }]);
  };

  const removeItem = (index) => {
    if (items.length === 1) return; // keep at least one
    setItems(items.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};
    if (!vendorId) newErrors.vendorId = 'Please select a vendor.';
    if (!invoiceDate) newErrors.invoiceDate = 'Please select a date.';
    items.forEach((item, i) => {
      if (!item.partId) newErrors[`part_${i}`] = 'Select a part.';
      if (!item.quantity || item.quantity <= 0)
        newErrors[`qty_${i}`] = 'Quantity must be > 0.';
      if (!item.unitPrice || item.unitPrice <= 0)
        newErrors[`price_${i}`] = 'Price must be > 0.';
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

  // Calculate total
  const total = items.reduce((sum, item) => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

  return (
    <Modal
      title="Create Purchase Invoice"
      subtitle="Record a new stock purchase from a vendor."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Saving…' : 'Create Invoice'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {serverError && <ErrorMsg message={serverError} />}

        {/* Vendor + Date */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Vendor" error={errors.vendorId}>
            <Select
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              error={errors.vendorId}
            >
              <option value="">Select vendor…</option>
              {vendors?.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Invoice Date" error={errors.invoiceDate}>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </Field>
        </div>

        {/* Line Items */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-indigo-500"
                style={{ fontSize: '18px' }}
              >
                inventory_2
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Line Items
              </h3>
            </div>
            <Button size="sm" variant="secondary" onClick={addItem}>
              <Plus size={13} /> Add Part
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={index}
                className="bg-slate-50 rounded-lg p-4 border border-slate-100"
              >
                <div className="grid grid-cols-3 gap-3">
                  {/* Part */}
                  <div className="col-span-3">
                    <Field label="Part" error={errors[`part_${index}`]}>
                      <Select
                        value={item.partId}
                        onChange={(e) =>
                          handlePartChange(index, e.target.value)
                        }
                        error={errors[`part_${index}`]}
                      >
                        <option value="">Select part…</option>
                        {parts?.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {p.category} (Stock: {p.stockQuantity})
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
                      onChange={(e) =>
                        handleItemChange(index, 'quantity', e.target.value)
                      }
                      className={`w-full rounded-lg bg-white border px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                        errors[`qty_${index}`]
                          ? 'border-red-400'
                          : 'border-slate-200'
                      }`}
                    />
                  </Field>

                  {/* Unit Price */}
                  <Field
                    label="Unit Price (Rs.)"
                    error={errors[`price_${index}`]}
                  >
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) =>
                        handleItemChange(index, 'unitPrice', e.target.value)
                      }
                      className={`w-full rounded-lg bg-white border px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                        errors[`price_${index}`]
                          ? 'border-red-400'
                          : 'border-slate-200'
                      }`}
                    />
                  </Field>

                  {/* Line Total */}
                  <div className="flex flex-col justify-end">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Line Total
                    </p>
                    <p className="text-sm font-bold text-indigo-600 py-3">
                      Rs.{' '}
                      {(
                        (parseFloat(item.quantity) || 0) *
                        (parseFloat(item.unitPrice) || 0)
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Remove button */}
                {items.length > 1 && (
                  <div className="flex justify-end mt-2">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => removeItem(index)}
                    >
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
            placeholder="Any additional notes about this purchase…"
            className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
          />
        </Field>

        {/* Grand Total */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-5 py-4 flex justify-between items-center">
          <span className="text-sm font-semibold text-indigo-700">
            Grand Total
          </span>
          <span className="text-xl font-black text-indigo-700">
            Rs. {total.toFixed(2)}
          </span>
        </div>
      </div>
    </Modal>
  );
};

// ─── View Modal ───────────────────────────────────────────────────────────────
export const ViewPurchaseInvoiceModal = ({ invoice, onClose }) => (
  <Modal
    title={`Invoice #${invoice.id}`}
    subtitle={`From ${invoice.vendorName} — ${new Date(invoice.invoiceDate).toLocaleDateString()}`}
    onClose={onClose}
    footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
  >
    <div className="space-y-5 text-sm">
      {/* Header info */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Vendor</p>
          <p className="font-semibold text-[#0b1c30]">{invoice.vendorName}</p>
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
        <div>
          <p className="text-xs text-slate-400 mb-0.5">Created At</p>
          <p className="font-semibold text-[#0b1c30]">
            {new Date(invoice.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div className="bg-slate-50 rounded-lg px-4 py-3">
          <p className="text-xs text-slate-400 mb-1">Notes</p>
          <p className="text-slate-700">{invoice.notes}</p>
        </div>
      )}

      {/* Line items table */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
          Line Items
        </h3>
        <div className="overflow-hidden rounded-lg border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Part', 'Category', 'Qty', 'Unit Price', 'Total'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-[#0b1c30]">
                    {item.partName}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{item.partCategory}</td>
                  <td className="px-4 py-3 text-slate-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-slate-600">
                    Rs. {Number(item.unitPrice).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#0b1c30]">
                    Rs. {Number(item.totalPrice).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grand total */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-5 py-4 flex justify-between items-center">
        <span className="text-sm font-semibold text-indigo-700">Grand Total</span>
        <span className="text-xl font-black text-indigo-700">
          Rs. {Number(invoice.totalAmount).toFixed(2)}
        </span>
      </div>
    </div>
  </Modal>
);