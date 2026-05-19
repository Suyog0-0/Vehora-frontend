import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Spinner } from '../../components/ui';
import SalesInvoiceFilters    from '../../components/salesinvoice/SalesInvoiceFilters';
import SalesInvoiceTable      from '../../components/salesinvoice/SalesInvoiceTable';
import CreateSalesInvoiceModal from '../../components/salesinvoice/CreateSalesInvoiceModal';
import ViewSalesInvoiceModal   from '../../components/salesinvoice/ViewSalesInvoiceModal';

const SalesInvoicesPage = () => {
  const qc = useQueryClient();
  const [modal, setModal]           = useState(null);
  const [serverError, setServerError] = useState('');
  const [search, setSearch]         = useState('');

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

  const resendEmailMutation = useMutation({
    mutationFn: (id) => api.post(`/salesinvoices/${id}/send-email`, {}),
    onSuccess: () => qc.invalidateQueries(['salesinvoices']),
    onError: (e) => alert(e.response?.data?.message || 'Failed to send email.'),
  });

  // ── Helpers ────────────────────────────────────────────────────────────────
  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const closeModal = () => setModal(null);

  const filtered = invoices
    ?.filter((inv) => {
      const q = search.toLowerCase();
      return (
        inv.customerName.toLowerCase().includes(q) ||
        inv.vehicleNumber.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.id - b.id);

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

      <SalesInvoiceFilters search={search} onSearchChange={setSearch} />

      {isLoading ? (
        <Spinner />
      ) : (
        <SalesInvoiceTable
          invoices={filtered}
          onView={(inv) => setModal({ mode: 'view', data: inv })}
          onResendEmail={(id) => resendEmailMutation.mutate(id)}
          isResending={resendEmailMutation.isPending}
        />
      )}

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