import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Modal, PageHeader, Button, Field, Input, Badge, EmptyState, Spinner, ErrorMsg } from '../../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Required'),
  category: z.string().min(2, 'Required'),
  price: z.coerce.number().positive('Must be positive'),
  stockQuantity: z.coerce.number().int().min(0, 'Cannot be negative'),
  description: z.string().optional(),
});

const PartForm = ({ id, defaultValues, onSubmit, isSubmitting, serverError, submitLabel }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Part Name" error={errors.name?.message}>
          <Input {...register('name')} placeholder="e.g. Brake Pad" error={errors.name} />
        </Field>
        <Field label="Category" error={errors.category?.message}>
          <Input {...register('category')} placeholder="e.g. Braking Systems" error={errors.category} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (Rs.)" error={errors.price?.message}>
          <Input {...register('price')} type="number" step="0.01" placeholder="0.00" error={errors.price} />
        </Field>
        <Field label="Stock Quantity" error={errors.stockQuantity?.message}>
          <Input {...register('stockQuantity')} type="number" placeholder="0" error={errors.stockQuantity} />
        </Field>
      </div>

      <Field label="Description (optional)">
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Brief description of this part…"
          className="w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
        />
      </Field>
    </form>
  );
};

const PartsPage = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [search, setSearch] = useState('');

  const { data: parts, isLoading } = useQuery({
    queryKey: ['parts'],
    queryFn: () => api.get('/parts').then((r) => r.data),
  });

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
    onSuccess: () => qc.invalidateQueries(['parts']),
  });

  const filtered = parts?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const stockBadge = (qty) => {
    if (qty === 0) return <Badge color="red">Out of Stock</Badge>;
    if (qty < 10) return <Badge color="yellow">Low: {qty}</Badge>;
    return <Badge color="green">{qty} in stock</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Parts Inventory"
        subtitle="Manage all vehicle parts and stock levels"
        action={isAdmin && (
          <Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}>
            <Plus size={16} /> Add Part
          </Button>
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
                {['Part Name', 'Category', 'Price', 'Stock', 'Updated', ...(isAdmin ? ['Actions'] : [])].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No parts found." /></td></tr>
                : filtered?.map((p) => (
                  <tr key={p.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{p.name}</td>
                    <td className="px-6 py-4"><Badge color="gray">{p.category}</Badge></td>
                    <td className="px-6 py-4 text-slate-600">Rs. {Number(p.price).toFixed(2)}</td>
                    <td className="px-6 py-4">{stockBadge(p.stockQuantity)}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(p.updatedAt).toLocaleDateString()}</td>
                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: p }); }}>
                            <Pencil size={13} /> Edit
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(p.id); }}>
                            <Trash2 size={13} /> Delete
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'create' && (
        <Modal
          title="Add New Part"
          subtitle="Enter details for the new inventory item."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="part-form" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Saving…' : 'Add Part'}
              </Button>
            </>
          }
        >
          <PartForm
            id="part-form"
            defaultValues={{ stockQuantity: 0 }}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
            serverError={serverError}
            submitLabel="Add Part"
          />
        </Modal>
      )}

      {modal?.mode === 'edit' && (
        <Modal
          title="Edit Part"
          subtitle="Update the details for this inventory item."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="part-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          }
        >
          <PartForm
            id="part-form"
            defaultValues={modal.data}
            onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
            isSubmitting={updateMutation.isPending}
            serverError={serverError}
            submitLabel="Save Changes"
          />
        </Modal>
      )}
    </div>
  );
};

export default PartsPage;