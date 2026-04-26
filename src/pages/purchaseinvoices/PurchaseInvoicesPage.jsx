import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye } from 'lucide-react';
import api from '../../api/axios';
import {
  PageHeader,
  Button,
  Badge,
  EmptyState,
  Spinner,
} from '../../components/ui';
import {
  CreatePurchaseInvoiceModal,
  ViewPurchaseInvoiceModal,
} from './PurchaseInvoiceModals';

const PurchaseInvoicesPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // { mode: 'create' | 'view', data? }
  const [serverError, setServerError] = useState('');

  // Fetch all purchase invoices
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['purchaseinvoices'],
    queryFn: () => api.get('/purchaseinvoices').then((r) => r.data),
  });

  // Fetch vendors for the form dropdown
  const { data: vendors } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => api.get('/vendors').then((r) => r.data),
  });

  // Fetch parts for the form dropdown
  const { data: parts } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/purchaseinvoices', data),
    onSuccess: () => {
      // Invalidate both invoices and parts (stock changed)
      qc.invalidateQueries(['purchaseinvoices']);
      qc.invalidateQueries(['parts']);
      setModal(null);
    },
    onError: (e) =>
      setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const openCreate = () => {
    setServerError('');
    setModal({ mode: 'create' });
  };

  const closeModal = () => setModal(null);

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

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {[
                  'Invoice',
                  'Vendor',
                  'Date',
                  'Items',
                  'Total Amount',
                  'Created By',
                  'Actions',
                ].map((h) => (
                  <th key={h} className="px-6 py-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices?.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState message="No purchase invoices yet." />
                  </td>
                </tr>
              ) : (
                invoices?.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-indigo-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 font-bold text-indigo-600">
                      #{inv.id}
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">
                      {inv.vendorName}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <Badge color="gray">
                        {inv.items.length}{' '}
                        {inv.items.length === 1 ? 'part' : 'parts'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600">
                      Rs. {Number(inv.totalAmount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {inv.createdByName}
                    </td>
                    <td className="px-6 py-4">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setModal({ mode: 'view', data: inv })
                        }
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