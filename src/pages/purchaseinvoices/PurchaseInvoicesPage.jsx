import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Spinner } from '../../components/ui';
import PurchaseInvoiceFilters      from '../../components/purchaseinvoice/PurchaseInvoiceFilters';
import PurchaseInvoiceTable        from '../../components/purchaseinvoice/PurchaseInvoiceTable';
import CreatePurchaseInvoiceModal  from '../../components/purchaseinvoice/CreatePurchaseInvoiceModal';
import ViewPurchaseInvoiceModal    from '../../components/purchaseinvoice/ViewPurchaseInvoiceModal';

const PurchaseInvoicesPage = () => {
  const qc = useQueryClient();
  const [modal, setModal]             = useState(null);
  const [serverError, setServerError] = useState('');

  // ── Queries ────────────────────────────────────────────────────────────────
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['purchaseinvoices'],
    queryFn: () => api.get('/purchaseinvoices').then((r) => r.data),
  });

  const { data: vendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => api.get('/vendors').then((r) => r.data),
  });

  const { data: parts } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  // ── Mutations ──────────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/purchaseinvoices', data),
    onSuccess: () => {
      qc.invalidateQueries(['purchaseinvoices']);
      qc.invalidateQueries(['parts']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  // ── Helpers ────────────────────────────────────────────────────────────────
  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const closeModal = () => setModal(null);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Purchase Invoices"
        subtitle="Record stock purchases from vendors and update inventory"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> New Invoice
          </Button>
        }
      />

      <PurchaseInvoiceFilters />

      {isLoading ? (
        <Spinner />
      ) : (
        <PurchaseInvoiceTable
          invoices={invoices ? [...invoices].sort((a, b) => a.id - b.id) : invoices}
          onView={(inv) => setModal({ mode: 'view', data: inv })}
        />
      )}

      {modal?.mode === 'create' && (
        <CreatePurchaseInvoiceModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
          vendors={vendors}
          parts={parts}
        />
      )}

      {modal?.mode === 'view' && (
        <ViewPurchaseInvoiceModal
          invoice={modal.data}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default PurchaseInvoicesPage;