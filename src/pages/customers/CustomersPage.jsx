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

const CustomerForm = ({ id, defaultValues, onSubmit, isSubmitting, serverError }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && <ErrorMsg message={serverError} />}

      {/* Customer Info */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>badge</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Customer Information</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.fullName?.message}>
            <Input {...register('fullName')} placeholder="Ram Bahadur" error={errors.fullName} />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <Input {...register('phone')} placeholder="+977 98XXXXXXXX" error={errors.phone} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input {...register('email')} type="email" placeholder="ram@example.com" error={errors.email} />
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Kathmandu" error={errors.address} />
          </Field>
        </div>
      </div>

      {/* Vehicle Info */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>directions_car</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Vehicle Details</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Vehicle Number" error={errors.vehicleNumber?.message}>
            <Input {...register('vehicleNumber')} placeholder="Ba 1 Cha 1234" error={errors.vehicleNumber} />
          </Field>
          <Field label="Year" error={errors.vehicleYear?.message}>
            <Input {...register('vehicleYear')} type="number" placeholder="2020" error={errors.vehicleYear} />
          </Field>
          <Field label="Make" error={errors.vehicleMake?.message}>
            <Input {...register('vehicleMake')} placeholder="Toyota" error={errors.vehicleMake} />
          </Field>
          <Field label="Model" error={errors.vehicleModel?.message}>
            <Input {...register('vehicleModel')} placeholder="Hilux" error={errors.vehicleModel} />
          </Field>
        </div>
      </div>
    </form>
  );
};

const ViewModal = ({ customer, onClose }) => (
  <Modal title="Customer Details" subtitle="Full profile and vehicle information" onClose={onClose}
    footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
    <div className="space-y-6 text-sm">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>badge</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Personal Info</h3>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          <dt className="text-slate-400">Name</dt><dd className="font-semibold text-[#0b1c30]">{customer.fullName}</dd>
          <dt className="text-slate-400">Phone</dt><dd>{customer.phone}</dd>
          <dt className="text-slate-400">Email</dt><dd>{customer.email}</dd>
          <dt className="text-slate-400">Address</dt><dd>{customer.address}</dd>
          <dt className="text-slate-400">Registered by</dt><dd>{customer.registeredBy}</dd>
        </dl>
      </div>
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>directions_car</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Vehicle Info</h3>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          <dt className="text-slate-400">Plate</dt><dd className="font-semibold text-[#0b1c30]">{customer.vehicleNumber}</dd>
          <dt className="text-slate-400">Make / Model</dt><dd>{customer.vehicleMake} {customer.vehicleModel}</dd>
          <dt className="text-slate-400">Year</dt><dd>{customer.vehicleYear}</dd>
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

  const { data: customers, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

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
      <PageHeader
        title="Customer Management"
        subtitle="Register and manage customers and their vehicles"
        action={
          <Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}>
            <Plus size={16} /> Add Customer
          </Button>
        }
      />

      <div className="mb-5">
        <Input
          placeholder="Search by name, phone, or vehicle plate…"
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
                {['Customer', 'Phone', 'Vehicle', 'Registered By', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={5}><EmptyState message="No customers found." /></td></tr>
                : filtered?.map((c) => (
                  <tr key={c.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0b1c30]">{c.fullName}</p>
                      <p className="text-xs text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0b1c30]">{c.vehicleNumber}</p>
                      <p className="text-xs text-slate-400">{c.vehicleMake} {c.vehicleModel} ({c.vehicleYear})</p>
                    </td>
                    <td className="px-6 py-4"><Badge color="gray">{c.registeredBy}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: c })}>
                          <Eye size={13} /> View
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: c }); }}>
                          <Pencil size={13} /> Edit
                        </Button>
                        {isAdmin && (
                          <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete?')) deleteMutation.mutate(c.id); }}>
                            <Trash2 size={13} /> Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.mode === 'view' && <ViewModal customer={modal.data} onClose={() => setModal(null)} />}

      {modal?.mode === 'create' && (
        <Modal
          title="Register Customer"
          subtitle="Create a new customer profile and vehicle record."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="customer-form" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Saving…' : 'Register'}
              </Button>
            </>
          }
        >
          <CustomerForm
            id="customer-form"
            defaultValues={{ vehicleYear: new Date().getFullYear() }}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
            serverError={serverError}
          />
        </Modal>
      )}

      {modal?.mode === 'edit' && (
        <Modal
          title="Edit Customer"
          subtitle="Update the customer's profile and vehicle information."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="customer-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          }
        >
          <CustomerForm
            id="customer-form"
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

export default CustomersPage;