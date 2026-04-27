import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, EmptyState, Spinner, ErrorMsg, DeleteModal } from '../../components/ui';
import { CreateVendorModal, EditVendorModal } from './VendorModals';

const VendorsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }

  const { data: vendors, isLoading } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => api.get('/vendors').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/vendors', data),
    onSuccess: () => { qc.invalidateQueries(['vendors']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/vendors/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['vendors']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/vendors/${id}`),
    onSuccess: () => { setDeleteTarget(null); qc.invalidateQueries(['vendors']); },
    onError: (e) => alert(e.response?.data?.message || `Delete failed (${e.response?.status})`),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (v) => { setServerError(''); setModal({ mode: 'edit', data: v }); };
  const closeModal = () => setModal(null);

  return (
    <div>
      <PageHeader
        title="Vendor Management"
        subtitle="Manage your parts suppliers and contacts"
        action={<Button onClick={openCreate}><Plus size={16} /> Add Vendor</Button>}
      />

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['S.No', 'Vendor', 'Contact', 'Phone', 'Email', 'Address', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors?.length === 0
                ? <tr><td colSpan={7}><EmptyState message="No vendors yet." /></td></tr>
                : vendors?.map((v, i) => (
                  <tr key={v.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 text-slate-400 font-medium">{i + 1}</td>
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{v.name}</td>
                    <td className="px-6 py-4 text-slate-600">{v.contactPerson}</td>
                    <td className="px-6 py-4 text-slate-600">{v.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{v.email}</td>
                    <td className="px-6 py-4 text-slate-400">{v.address}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => openEdit(v)}>
                          <Pencil size={13} /> Edit
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: v.id, name: v.name })}>
                          <Trash2 size={13} /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'create' && (
        <CreateVendorModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}
      {modal?.mode === 'edit' && (
        <EditVendorModal
          vendor={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Vendor?"
          description={`Are you sure you want to remove "${deleteTarget.name}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default VendorsPage;