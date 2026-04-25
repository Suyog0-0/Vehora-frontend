import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { Modal, PageHeader, Button, Field, Input, EmptyState, Spinner, ErrorMsg } from '../../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Required'),
  contactPerson: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  address: z.string().min(5, 'Required'),
});

const VendorForm = ({ id, defaultValues, onSubmit, isSubmitting, serverError }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <ErrorMsg message={serverError} />}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Vendor Name" error={errors.name?.message}>
          <Input {...register('name')} placeholder="Supplier Co." error={errors.name} />
        </Field>
        <Field label="Contact Person" error={errors.contactPerson?.message}>
          <Input {...register('contactPerson')} placeholder="John Smith" error={errors.contactPerson} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="+977 98XXXXXXXX" error={errors.phone} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} type="email" placeholder="vendor@example.com" error={errors.email} />
        </Field>
      </div>
      <Field label="Address" error={errors.address?.message}>
        <Input {...register('address')} placeholder="Kathmandu, Nepal" error={errors.address} />
      </Field>
    </form>
  );
};

const VendorsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');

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
    onSuccess: () => qc.invalidateQueries(['vendors']),
  });

  return (
    <div>
      <PageHeader
        title="Vendor Management"
        subtitle="Manage your parts suppliers and contacts"
        action={
          <Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}>
            <Plus size={16} /> Add Vendor
          </Button>
        }
      />

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Vendor', 'Contact', 'Phone', 'Email', 'Address', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No vendors yet." /></td></tr>
                : vendors?.map((v) => (
                  <tr key={v.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{v.name}</td>
                    <td className="px-6 py-4 text-slate-600">{v.contactPerson}</td>
                    <td className="px-6 py-4 text-slate-600">{v.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{v.email}</td>
                    <td className="px-6 py-4 text-slate-400">{v.address}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: v }); }}>
                          <Pencil size={13} /> Edit
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(v.id); }}>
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
        <Modal
          title="Add Vendor"
          subtitle="Register a new parts supplier."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="vendor-form" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Saving…' : 'Add Vendor'}
              </Button>
            </>
          }
        >
          <VendorForm
            id="vendor-form"
            defaultValues={{}}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
            serverError={serverError}
          />
        </Modal>
      )}

      {modal?.mode === 'edit' && (
        <Modal
          title="Edit Vendor"
          subtitle="Update the supplier's details."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="vendor-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          }
        >
          <VendorForm
            id="vendor-form"
            defaultValues={modal.data}
            onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
            isSubmitting={updateMutation.isPending}
            serverError={serverError}
          />
        </Modal>
      )}
    </div>
  );
};

export default VendorsPage;