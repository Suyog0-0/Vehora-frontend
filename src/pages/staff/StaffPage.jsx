import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreateStaffModal, EditStaffModal, ViewStaffModal, RolePickerModal } from './StaffModals';

// ── Moved outside StaffPage ──────────────────────────────────────────────────
const StaffTable = ({ rows, accentColor, onView, onEdit, onDelete }) => {
  const isViolet = accentColor === 'violet';
  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
          <tr>
            {['Name', 'Email', 'Status', 'Actions'].map((h) => (
              <th key={h} className="px-4 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((s) =>
            s.isDefault ? (
              <tr key={s.id} className={isViolet ? 'bg-violet-50/60' : 'bg-indigo-50/60'}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isViolet ? 'bg-violet-100' : 'bg-indigo-100'}`}>
                      <span className={`text-xs font-black ${isViolet ? 'text-violet-600' : 'text-indigo-600'}`}>
                        {s.fullName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-[#0b1c30] text-sm">{s.fullName}</p>
                      <span className="font-mono text-xs text-slate-400">{s.staffId}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">{s.email}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                    <ShieldCheck size={10} /> Protected
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Button size="sm" variant="secondary" onClick={() => onView(s)}>
                    <Eye size={13} /> View
                  </Button>
                </td>
              </tr>
            ) : (
              <tr key={s.id} className={`transition-colors ${isViolet ? 'hover:bg-violet-50/30' : 'hover:bg-indigo-50/30'}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-black text-slate-500">
                        {s.fullName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0b1c30] text-sm">{s.fullName}</p>
                      <span className="font-mono text-xs text-slate-400">{s.staffId}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">{s.email}</td>
                <td className="px-4 py-3">
                  <Badge color={s.isActive ? 'green' : 'red'}>{s.isActive ? 'Active' : 'Inactive'}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => onView(s)}>
                      <Eye size={13} /> View
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => onEdit(s)}>
                      <Pencil size={13} /> Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => onDelete(s)}>
                      <Trash2 size={13} /> Delete
                    </Button>
                  </div>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
};

// ────────────────────────────────────────────────────────────────────────────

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

  const openCreate = () => setModal({ mode: 'pick' });
  const openCreateWithRole = (role) => { setServerError(''); setModal({ mode: 'create', role }); };
  const openEdit = (s) => { setServerError(''); setModal({ mode: 'edit', data: s }); };
  const closeModal = () => setModal(null);

  const admins = staff?.filter((s) => s.role === 'Admin') ?? [];
  const staffMembers = staff?.filter((s) => s.role === 'Staff') ?? [];

  if (isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Staff Management"
        subtitle="Manage staff accounts and access roles"
        action={<Button onClick={openCreate}><Plus size={16} /> Add Staff</Button>}
      />

      <div className="grid grid-cols-2 gap-6">

        {/* ── Admins Column ── */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Admins</p>
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs font-semibold text-violet-600 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-full">
              {admins.length} {admins.length === 1 ? 'admin' : 'admins'}
            </span>
          </div>
          {admins.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
              <EmptyState message="No admins found." />
            </div>
          ) : (
            <StaffTable
              rows={admins}
              accentColor="violet"
              onView={(s) => setModal({ mode: 'view', data: s })}
              onEdit={openEdit}
              onDelete={(s) => setDeleteTarget({ id: s.id, name: s.fullName })}
            />
          )}
        </div>

        {/* ── Staff Members Column ── */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Staff Members</p>
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
              {staffMembers.length} {staffMembers.length === 1 ? 'member' : 'members'}
            </span>
          </div>
          {staffMembers.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
              <EmptyState message="No staff members found." />
            </div>
          ) : (
            <StaffTable
              rows={staffMembers}
              accentColor="indigo"
              onView={(s) => setModal({ mode: 'view', data: s })}
              onEdit={openEdit}
              onDelete={(s) => setDeleteTarget({ id: s.id, name: s.fullName })}
            />
          )}
        </div>

      </div>

      {modal?.mode === 'pick' && (
        <RolePickerModal onClose={closeModal} onPick={openCreateWithRole} />
      )}
      {modal?.mode === 'view' && <ViewStaffModal staff={modal.data} onClose={closeModal} />}
      {modal?.mode === 'create' && (
        <CreateStaffModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
          lockedRole={modal.role}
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