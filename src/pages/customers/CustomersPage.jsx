import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Modal, PageHeader, Button, Field, Input, Badge, EmptyState, Spinner, ErrorMsg } from '../../components/ui';

const schema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  address: z.string().min(3, 'Required'),
  vehicleNumber: z.string().min(2, 'Required'),
  vehicleMake: z.string().min(2, 'Required'),
  vehicleModel: z.string().min(2, 'Required'),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
});

const CustomerForm = ({ defaultValues, onSubmit, isSubmitting, serverError, submitLabel }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Customer Info</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Full Name" error={errors.fullName?.message}><Input {...register('fullName')} placeholder="Ram Bahadur" error={errors.fullName} /></Field>
          <Field label="Phone" error={errors.phone?.message}><Input {...register('phone')} placeholder="+977 98XXXXXXXX" error={errors.phone} /></Field>
          <Field label="Email" error={errors.email?.message}><Input {...register('email')} type="email" placeholder="ram@example.com" error={errors.email} /></Field>
          <Field label="Address" error={errors.address?.message}><Input {...register('address')} placeholder="Kathmandu" error={errors.address} /></Field>
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Vehicle Details</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Vehicle Number" error={errors.vehicleNumber?.message}><Input {...register('vehicleNumber')} placeholder="Ba 1 Cha 1234" error={errors.vehicleNumber} /></Field>
          <Field label="Year" error={errors.vehicleYear?.message}><Input {...register('vehicleYear')} type="number" placeholder="2020" error={errors.vehicleYear} /></Field>
          <Field label="Make" error={errors.vehicleMake?.message}><Input {...register('vehicleMake')} placeholder="Toyota" error={errors.vehicleMake} /></Field>
          <Field label="Model" error={errors.vehicleModel?.message}><Input {...register('vehicleModel')} placeholder="Hilux" error={errors.vehicleModel} /></Field>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : submitLabel}</Button>
      </div>
    </form>
  );
};

const ViewModal = ({ customer, onClose }) => (
  <Modal title="Customer Details" onClose={onClose}>
    <div className="space-y-4 text-sm">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Personal</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
          <dt className="text-gray-500">Name</dt><dd className="font-medium">{customer.fullName}</dd>
          <dt className="text-gray-500">Phone</dt><dd>{customer.phone}</dd>
          <dt className="text-gray-500">Email</dt><dd>{customer.email}</dd>
          <dt className="text-gray-500">Address</dt><dd>{customer.address}</dd>
          <dt className="text-gray-500">Registered by</dt><dd>{customer.registeredBy}</dd>
        </dl>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Vehicle</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
          <dt className="text-gray-500">Plate</dt><dd className="font-medium">{customer.vehicleNumber}</dd>
          <dt className="text-gray-500">Make / Model</dt><dd>{customer.vehicleMake} {customer.vehicleModel}</dd>
          <dt className="text-gray-500">Year</dt><dd>{customer.vehicleYear}</dd>
        </dl>
      </div>
    </div>
  </Modal>
);

const CustomersPage = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [search, setSearch] = useState('');

  const { data: customers, isLoading } = useQuery({ queryKey: ['customers'], queryFn: () => api.get('/customers').then((r) => r.data) });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/customers', data),
    onSuccess: () => { qc.invalidateQueries(['customers']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/customers/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['customers']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/customers/${id}`),
    onSuccess: () => qc.invalidateQueries(['customers']),
  });

  const filtered = customers?.filter((c) =>
    c.fullName.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.vehicleNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader title="Customer Management" subtitle="Register and manage customers"
        action={<Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}><Plus size={16} /> Add Customer</Button>} />

      <div className="mb-4">
        <Input placeholder="Search by name, phone, or vehicle plate…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>{['Customer', 'Phone', 'Vehicle', 'Registered By', 'Actions'].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered?.length === 0 ? <tr><td colSpan={5}><EmptyState message="No customers found." /></td></tr> : filtered?.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3"><p className="font-medium text-gray-900">{c.fullName}</p><p className="text-xs text-gray-400">{c.email}</p></td>
                  <td className="px-5 py-3 text-gray-600">{c.phone}</td>
                  <td className="px-5 py-3"><p className="font-medium">{c.vehicleNumber}</p><p className="text-xs text-gray-400">{c.vehicleMake} {c.vehicleModel} ({c.vehicleYear})</p></td>
                  <td className="px-5 py-3"><Badge color="gray">{c.registeredBy}</Badge></td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: c })}><Eye size={13} /> View</Button>
                      <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: c }); }}><Pencil size={13} /> Edit</Button>
                      {isAdmin && <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(c.id); }}><Trash2 size={13} /> Delete</Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'view' && <ViewModal customer={modal.data} onClose={() => setModal(null)} />}
      {modal?.mode === 'create' && <Modal title="Register Customer" onClose={() => setModal(null)}><CustomerForm defaultValues={{ vehicleYear: new Date().getFullYear() }} onSubmit={(data) => createMutation.mutate(data)} isSubmitting={createMutation.isPending} serverError={serverError} submitLabel="Register" /></Modal>}
      {modal?.mode === 'edit' && <Modal title="Edit Customer" onClose={() => setModal(null)}><CustomerForm defaultValues={modal.data} onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })} isSubmitting={updateMutation.isPending} serverError={serverError} submitLabel="Save Changes" /></Modal>}
    </div>
  );
};

export default CustomersPage;