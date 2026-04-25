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

const PartForm = ({ defaultValues, onSubmit, isSubmitting, serverError, submitLabel }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <ErrorMsg message={serverError} />}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Part Name" error={errors.name?.message}><Input {...register('name')} placeholder="Brake Pad" error={errors.name} /></Field>
        <Field label="Category" error={errors.category?.message}><Input {...register('category')} placeholder="Brakes" error={errors.category} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Price (Rs.)" error={errors.price?.message}><Input {...register('price')} type="number" step="0.01" placeholder="0.00" error={errors.price} /></Field>
        <Field label="Stock" error={errors.stockQuantity?.message}><Input {...register('stockQuantity')} type="number" placeholder="0" error={errors.stockQuantity} /></Field>
      </div>
      <Field label="Description (optional)">
        <textarea {...register('description')} rows={3} placeholder="Brief description…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
      </Field>
      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : submitLabel}</Button>
      </div>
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

  const { data: parts, isLoading } = useQuery({ queryKey: ['parts'], queryFn: () => api.get('/parts').then((r) => r.data) });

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
      <PageHeader title="Parts Inventory" subtitle="Manage all vehicle parts"
        action={isAdmin && <Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}><Plus size={16} /> Add Part</Button>} />

      <div className="mb-4">
        <Input placeholder="Search by name or category…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>{['Part Name', 'Category', 'Price', 'Stock', 'Updated', ...(isAdmin ? ['Actions'] : [])].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered?.length === 0 ? <tr><td colSpan={6}><EmptyState message="No parts found." /></td></tr> : filtered?.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-5 py-3"><Badge color="gray">{p.category}</Badge></td>
                  <td className="px-5 py-3 text-gray-700">Rs. {Number(p.price).toFixed(2)}</td>
                  <td className="px-5 py-3">{stockBadge(p.stockQuantity)}</td>
                  <td className="px-5 py-3 text-gray-500">{new Date(p.updatedAt).toLocaleDateString()}</td>
                  {isAdmin && (
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: p }); }}><Pencil size={13} /> Edit</Button>
                        <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(p.id); }}><Trash2 size={13} /> Delete</Button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'create' && <Modal title="Add Part" onClose={() => setModal(null)}><PartForm defaultValues={{ stockQuantity: 0 }} onSubmit={(data) => createMutation.mutate(data)} isSubmitting={createMutation.isPending} serverError={serverError} submitLabel="Add Part" /></Modal>}
      {modal?.mode === 'edit' && <Modal title="Edit Part" onClose={() => setModal(null)}><PartForm defaultValues={modal.data} onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })} isSubmitting={updateMutation.isPending} serverError={serverError} submitLabel="Save Changes" /></Modal>}
    </div>
  );
};

export default PartsPage;