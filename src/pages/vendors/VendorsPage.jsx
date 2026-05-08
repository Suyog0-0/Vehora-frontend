import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreateVendorModal, EditVendorModal, ViewVendorModal } from './VendorModals';

const VendorsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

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

  const defaultVendors = vendors?.filter((v) => v.isDefault) ?? [];
  const regularVendors = vendors?.filter((v) => !v.isDefault) ?? [];

  if (isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Vendor Management"
        subtitle="Manage your parts suppliers and contacts"
        action={<Button onClick={openCreate}><Plus size={16} /> Add Vendor</Button>}
      />

      <div className="space-y-8">

        {/* Default Vendors */}
        {defaultVendors.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">System Accounts</p>
            <div className="grid grid-cols-1 gap-3">
              {defaultVendors.map((v) => (
                <div key={v.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-6 py-4 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-emerald-600" style={{ fontSize: '20px' }}>storefront</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-bold text-[#0b1c30] text-sm">{v.name}</p>
                        <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">{v.vendorId}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          <ShieldCheck size={11} /> Protected
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{v.contactPerson} • {v.phone} • {v.email}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: v })}>
                    <Eye size={13} /> View
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regular Vendors */}
        <div>
          {defaultVendors.length > 0 && (
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Vendors</p>
          )}
          {regularVendors.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
              <EmptyState message="No vendors added yet." />
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <tr>
                    {['Vendor ID', 'Vendor', 'Contact', 'Phone', 'Email', 'Address', 'Actions'].map((h) => (
                      <th key={h} className="px-6 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {regularVendors.map((v) => (
                    <tr key={v.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                          {v.vendorId}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#0b1c30]">{v.name}</td>
                      <td className="px-6 py-4 text-slate-600">{v.contactPerson}</td>
                      <td className="px-6 py-4 text-slate-600">{v.phone}</td>
                      <td className="px-6 py-4 text-slate-600">{v.email}</td>
                      <td className="px-6 py-4 text-slate-400">{v.address}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: v })}>
                            <Eye size={13} /> View
                          </Button>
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
        </div>

      </div>

      {modal?.mode === 'view' && <ViewVendorModal vendor={modal.data} onClose={closeModal} />}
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