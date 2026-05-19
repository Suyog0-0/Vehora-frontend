import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, PackagePlus, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreatePartModal, EditPartModal } from './PartModals';

const PartsPage = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: parts, isLoading } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

  // Handle ?action=restock&id= from notification dropdown
  useEffect(() => {
    const action = searchParams.get('action');
    const id = searchParams.get('id');
    if (action === 'restock' && id && parts) {
      const part = parts.find((p) => String(p.id) === String(id));
      if (part) {
        // Use queueMicrotask to defer state updates and avoid cascading renders
        queueMicrotask(() => {
          setServerError('');
          setModal({ mode: 'restock', data: part });
          // Clear query params without navigation
          setSearchParams({}, { replace: true });
        });
      }
    }
  }, [searchParams, parts, setSearchParams]);

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/parts', data),
    onSuccess: () => { qc.invalidateQueries(['parts']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/parts/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['parts']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/parts/${id}`),
    onSuccess: () => { setDeleteTarget(null); qc.invalidateQueries(['parts']); },
    onError: (e) => alert(e.response?.data?.message || `Delete failed (${e.response?.status})`),
  });

  const openCreate  = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit    = (p) => { setServerError(''); setModal({ mode: 'edit', data: p }); };
  const openRestock = (p) => { setServerError(''); setModal({ mode: 'restock', data: p }); };
  const closeModal  = () => setModal(null);

  const filtered = parts?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const stockBadge = (qty) => {
    if (qty === 0)   return <Badge color="red">Out of Stock</Badge>;
    if (qty < 10)    return <Badge color="yellow">Low: {qty}</Badge>;
    return <Badge color="green">{qty} in stock</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Parts Inventory"
        subtitle="Manage all vehicle parts and stock levels"
        action={isAdmin && (
          <Button onClick={openCreate}><Plus size={16} /> Add Part</Button>
        )}
      />

      <div className="mb-5">
        <Input
          placeholder="Search by name or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['S.No', 'Part Name', 'Category', 'Price', 'Stock', 'Updated', ...(isAdmin ? ['Actions'] : [])].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={isAdmin ? 7 : 6}><EmptyState message="No parts found." /></td></tr>
                : filtered?.map((p, i) => {
                  const isDefault = p.name === 'Default Part';
                  return (
                    <tr key={p.id} className={`transition-colors ${isDefault ? 'bg-amber-50/40' : 'hover:bg-indigo-50/30'}`}>
                      <td className="px-6 py-4 text-slate-400 font-medium">{i + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#0b1c30]">{p.name}</span>
                          {isDefault && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              <ShieldCheck size={10} /> Protected
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4"><Badge color="gray">{p.category}</Badge></td>
                      <td className="px-6 py-4 text-slate-600">Rs. {Number(p.price).toFixed(2)}</td>
                      <td className="px-6 py-4">{stockBadge(p.stockQuantity)}</td>
                      <td className="px-6 py-4 text-slate-400">{new Date(p.updatedAt).toLocaleDateString()}</td>
                      {isAdmin && (
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => openRestock(p)}
                              title="Restock this part"
                            >
                              <PackagePlus size={13} /> Restock
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
                              <Pencil size={13} /> Edit
                            </Button>
                            {!isDefault && (
                              <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: p.id, name: p.name })}>
                                <Trash2 size={13} /> Delete
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'create' && (
        <CreatePartModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}

      {(modal?.mode === 'edit' || modal?.mode === 'restock') && (
        <EditPartModal
          part={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
          focusStock={modal.mode === 'restock'}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Part?"
          description={`Are you sure you want to remove "${deleteTarget.name}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default PartsPage;