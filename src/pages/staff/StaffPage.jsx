import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreateStaffModal, EditStaffModal, ViewStaffModal } from './StaffModals';

const StaffPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: staff, isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: () => api.get('/staff').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/staff', data),
    onSuccess: () => { qc.invalidateQueries(['staff']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/staff/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['staff']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/staff/${id}`),
    onSuccess: () => { setDeleteTarget(null); qc.invalidateQueries(['staff']); },
    onError: (e) => alert(e.response?.data?.message || `Delete failed (${e.response?.status})`),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (s) => { setServerError(''); setModal({ mode: 'edit', data: s }); };
  const closeModal = () => setModal(null);

  return (
    <div>
      <PageHeader
        title="Staff Management"
        subtitle="Manage staff accounts and access roles"
        action={<Button onClick={openCreate}><Plus size={16} /> Add Staff</Button>}
      />

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Staff ID', 'Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff?.length === 0
                ? <tr><td colSpan={7}><EmptyState /></td></tr>
                : staff?.map((s) => (
                  <tr key={s.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                        {s.staffId}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{s.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{s.email}</td>
                    <td className="px-6 py-4 text-slate-600">{s.phone}</td>
                    <td className="px-6 py-4"><Badge color={s.role === 'Admin' ? 'violet' : 'gray'}>{s.role}</Badge></td>
                    <td className="px-6 py-4"><Badge color={s.isActive ? 'green' : 'red'}>{s.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {/* View — always available */}
                        <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: s })}>
                          <Eye size={13} /> View
                        </Button>

                        {s.isDefault ? (
                          <span className="text-xs text-slate-400 italic self-center">Default — protected</span>
                        ) : (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>
                              <Pencil size={13} /> Edit
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: s.id, name: s.fullName })}>
                              <Trash2 size={13} /> Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'view' && (
        <ViewStaffModal staff={modal.data} onClose={closeModal} />
      )}
      {modal?.mode === 'create' && (
        <CreateStaffModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}
      {modal?.mode === 'edit' && (
        <EditStaffModal
          staff={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Staff Member?"
          description={`Are you sure you want to remove "${deleteTarget.name}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default StaffPage;