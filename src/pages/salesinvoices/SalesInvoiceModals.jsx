import { useState } from 'react';
import { Plus, Trash2, Mail, MailCheck, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Button, Field, ErrorMsg } from '../../components/ui';

// ─────────────────────────────────────────────────────────────────────────────
// CreateSalesInvoiceModal — unchanged from original
// ─────────────────────────────────────────────────────────────────────────────

export const CreateSalesInvoiceModal = ({
  onClose, onSubmit, isPending, serverError, customers, parts,
}) => {
  const [customerId, setCustomerId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [isPaid, setIsPaid] = useState(true);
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
    if (!customerId) newErrors.customerId = 'Please select a customer.';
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
      customerId: parseInt(customerId),
      invoiceDate: new Date(invoiceDate).toISOString(),
      isPaid,
      notes: notes || null,
      items: items.map((item) => ({
        partId: parseInt(item.partId),
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unitPrice),
      })),
    });
  };

  const subTotal = items.reduce(
    (sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0),
    0
  );
  const discountAmount = subTotal > 5000 ? subTotal * 0.1 : 0;
  const totalAmount = subTotal - discountAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#0b1c30]">Create Sales Invoice</h2>
            <p className="text-sm text-slate-400 mt-1">Sell vehicle parts and generate a customer invoice.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {serverError && <ErrorMsg message={serverError} />}

          {/* Customer + Invoice Date + Payment — 3 columns like purchase invoice */}
          <div className="grid grid-cols-3 gap-4">
            <Field label="Customer" error={errors.customerId}>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>person</span>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
                >
                  <option value="">Select customer...</option>
                  {customers?.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} — {c.vehicleNumber}</option>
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

            <Field label="Payment Status">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>payments</span>
                <select
                  value={isPaid ? 'true' : 'false'}
                  onChange={(e) => setIsPaid(e.target.value === 'true')}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
                >
                  <option value="true">Paid</option>
                  <option value="false">Credit (Unpaid)</option>
                </select>
              </div>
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
                            <option key={p.id} value={p.id} disabled={p.stockQuantity === 0}>
                              {p.name} — {p.category} (Stock: {p.stockQuantity}){p.stockQuantity === 0 ? ' [OUT]' : ''}
                            </option>
                          ))}
                        </select>
                        {errors[`part_${index}`] && <p className="text-xs text-red-500 mt-1">{errors[`part_${index}`]}</p>}
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number" min="1" value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                          className={`w-full text-center bg-slate-100 border-none rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${errors[`qty_${index}`] ? 'ring-1 ring-red-400' : ''}`}
                        />
                      </td>
                      <td className="px-5 py-3">
                        <input
                          type="number" min="0" step="0.01" value={item.unitPrice}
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

          {/* Notes + Summary */}
          <div className="grid grid-cols-2 gap-6">
            <Field label="Additional Notes (optional)">
              <textarea
                rows={4} value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions or notes..."
                className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
              />
            </Field>

            <div className="bg-slate-50 rounded-xl p-5 space-y-3">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-[#0b1c30]">Rs. {subTotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>workspace_premium</span>
                    Loyalty Discount (10%)
                  </span>
                  <span className="font-bold text-emerald-600">− Rs. {discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="h-px bg-slate-200" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#0b1c30]">Total Amount</span>
                <span className="text-xl font-black text-indigo-600">Rs. {totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {subTotal > 5000 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-emerald-700">
              <span className="material-symbols-outlined text-emerald-500" style={{ fontSize: '18px' }}>star</span>
              <span className="font-semibold">Loyalty discount applied!</span> Customer qualifies for 10% off on purchases over Rs. 5,000.
            </div>
          )}

          {/* Feature 11 — auto-email notice */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-indigo-700">
            <Mail size={15} className="text-indigo-500 shrink-0" />
            <span>An invoice email will be <span className="font-semibold">automatically sent</span> to the customer's registered email address once this invoice is created.</span>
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


// ─────────────────────────────────────────────────────────────────────────────
// SendEmailPanel — inline panel inside ViewSalesInvoiceModal (Feature 11)
// ─────────────────────────────────────────────────────────────────────────────

const SendEmailPanel = ({ invoice, onClose }) => {
  const qc = useQueryClient();

  // Default to customer's email; staff can override
  const [toEmail, setToEmail]   = useState(invoice.emailSentTo || '');
  const [emailError, setEmailError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const sendMutation = useMutation({
    mutationFn: (email) =>
      api.post(`/salesinvoices/${invoice.id}/send-email`, { toEmail: email || null }),
    onSuccess: (res) => {
      setSuccessMsg(`Invoice sent to ${res.data.sentTo}`);
      qc.invalidateQueries(['salesinvoices']);
    },
    onError: (e) => setEmailError(e.response?.data?.message || 'Failed to send email.'),
  });

  const handleSend = () => {
    setEmailError('');
    setSuccessMsg('');
    // Basic email format check
    if (toEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    sendMutation.mutate(toEmail);
  };

  return (
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 space-y-4">

      {/* Panel header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Mail size={15} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0b1c30]">Send Invoice by Email</p>
            <p className="text-xs text-slate-400">Defaults to customer's registered email</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Already sent status */}
      {invoice.emailSent && (
        <div className="flex items-center gap-2 bg-white border border-indigo-100 rounded-lg px-3 py-2 text-xs text-indigo-700">
          <MailCheck size={13} className="text-indigo-500" />
          <span>
            Last sent to <span className="font-semibold">{invoice.emailSentTo}</span>
            {invoice.emailSentAt && (
              <span className="text-slate-400 ml-1">
                on {new Date(invoice.emailSentAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            )}
          </span>
        </div>
      )}

      {/* Email input */}
      <div className="space-y-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recipient Email {!toEmail && <span className="text-indigo-400">(uses customer email if blank)</span>}
        </label>
        <input
          type="email"
          value={toEmail}
          onChange={(e) => { setToEmail(e.target.value); setEmailError(''); setSuccessMsg(''); }}
          placeholder="Override email address (optional)…"
          className="w-full bg-white border border-indigo-100 rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] placeholder-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
        />
        {emailError && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>error</span>
            {emailError}
          </p>
        )}
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs text-emerald-700 font-semibold">
          <MailCheck size={13} />
          {successMsg}
        </div>
      )}

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={sendMutation.isPending}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Mail size={14} />
        {sendMutation.isPending
          ? 'Sending…'
          : invoice.emailSent
          ? 'Resend Invoice Email'
          : 'Send Invoice Email'}
      </button>

    </div>
  );
};


// ─────────────────────────────────────────────────────────────────────────────
// ViewSalesInvoiceModal — updated with Feature 11 email panel
// ─────────────────────────────────────────────────────────────────────────────

export const ViewSalesInvoiceModal = ({ invoice, onClose, onMarkPaid, isMarkingPaid }) => {
  const [showEmailPanel, setShowEmailPanel] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold text-[#0b1c30]">Invoice #{invoice.id}</h2>
            <p className="text-sm text-slate-400 mt-1">
              Issued on {new Date(invoice.invoiceDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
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
                {/* Email activity entry */}
                {invoice.emailSent && (
                  <div className="flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-1.5">
                        <MailCheck size={13} className="text-indigo-400" />
                        Invoice Emailed
                      </p>
                      <p className="text-xs text-slate-400">
                        To {invoice.emailSentTo}
                        {invoice.emailSentAt && ` · ${new Date(invoice.emailSentAt).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                  <div>
                    <p className="text-sm font-medium">Payment Received</p>
                    <p className="text-xs text-slate-400">{new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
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

          {/* Feature 11 — Email Panel (toggle) */}
          {showEmailPanel ? (
            <SendEmailPanel
              invoice={invoice}
              onClose={() => setShowEmailPanel(false)}
            />
          ) : (
            // Collapsed email status bar — click to expand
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
                  : <><Mail size={15} /> Invoice email not yet sent</>
                }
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