import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Mail, MailCheck } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Badge, Input, EmptyState, Spinner } from '../../components/ui';
import { CreateSalesInvoiceModal, ViewSalesInvoiceModal } from './SalesInvoiceModals';

const SalesInvoicesPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // { mode: 'create' | 'view', data? }
  const [serverError, setServerError] = useState('');
  const [search, setSearch] = useState('');

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['salesinvoices'],
    queryFn: () => api.get('/salesinvoices').then((r) => r.data),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

  const { data: parts } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/salesinvoices', data),
    onSuccess: () => {
      qc.invalidateQueries(['salesinvoices']);
      qc.invalidateQueries(['parts']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const markPaidMutation = useMutation({
    mutationFn: (id) => api.patch(`/salesinvoices/${id}/mark-paid`),
    onSuccess: () => {
      qc.invalidateQueries(['salesinvoices']);
      setModal(null);
    },
    onError: (e) => alert(e.response?.data?.message || 'Failed to mark as paid.'),
  });

  // Feature 11 — resend email from table row (uses customer's email, no override)
  const resendEmailMutation = useMutation({
    mutationFn: (id) => api.post(`/salesinvoices/${id}/send-email`, {}),
    onSuccess: () => qc.invalidateQueries(['salesinvoices']),
    onError: (e) => alert(e.response?.data?.message || 'Failed to send email.'),
  });

  // ── Helpers ────────────────────────────────────────────────────────────────

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const closeModal = () => setModal(null);

  const filtered = invoices?.filter((inv) => {
    const q = search.toLowerCase();
    return (
      inv.customerName.toLowerCase().includes(q) ||
      inv.vehicleNumber.toLowerCase().includes(q)
    );
  });

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      <PageHeader
        title="Sales Invoices"
        subtitle="Sell vehicle parts and manage customer invoices"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New Invoice
          </Button>
        }
      />

      <div className="mb-5">
        <Input
          placeholder="Search by customer name or vehicle number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Invoice', 'Customer', 'Vehicle', 'Items', 'Discount', 'Total', 'Payment', 'Email', 'Actions'].map(
                  (h) => <th key={h} className="px-5 py-4">{h}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState message="No sales invoices yet." />
                  </td>
                </tr>
              ) : (
                filtered?.map((inv) => (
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

                    {/* Feature 11 — Email status + resend button */}
                    <td className="px-5 py-4">
                      {inv.emailSent ? (
                        <div className="flex items-center gap-1.5">
                          {/* Sent badge */}
                          <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-1 rounded-full text-xs font-semibold">
                            <MailCheck size={11} />
                            Sent
                          </span>
                          {/* Resend icon */}
                          <button
                            onClick={() => resendEmailMutation.mutate(inv.id)}
                            disabled={resendEmailMutation.isPending}
                            title="Resend invoice email"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 transition-colors disabled:opacity-40"
                          >
                            <Mail size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => resendEmailMutation.mutate(inv.id)}
                          disabled={resendEmailMutation.isPending}
                          title="Send invoice email"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 transition-colors disabled:opacity-40"
                        >
                          <Mail size={12} />
                          Send
                        </button>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setModal({ mode: 'view', data: inv })}
                      >
                        <Eye size={13} /> View
                      </Button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {modal?.mode === 'create' && (
        <CreateSalesInvoiceModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
          customers={customers}
          parts={parts}
        />
      )}

      {modal?.mode === 'view' && (
        <ViewSalesInvoiceModal
          invoice={modal.data}
          onClose={closeModal}
          onMarkPaid={(id) => markPaidMutation.mutate(id)}
          isMarkingPaid={markPaidMutation.isPending}
        />
      )}
    </div>
  );
};

export default SalesInvoicesPage;