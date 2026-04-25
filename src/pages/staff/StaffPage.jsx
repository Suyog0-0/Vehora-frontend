import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { Modal, PageHeader, Button, Field, Input, Select, Badge, EmptyState, Spinner, ErrorMsg } from '../../components/ui';

const createSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Min 6 characters'),
  role: z.enum(['Admin', 'Staff']),
  phone: z.string().min(7, 'Required'),
});

const editSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  role: z.enum(['Admin', 'Staff']),
  phone: z.string().min(7, 'Required'),
  isActive: z.boolean(),
});

const StaffForm = ({ id, defaultValues, schema, onSubmit, isSubmitting, serverError, isEdit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <ErrorMsg message={serverError} />}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Full Name" error={errors.fullName?.message}>
          <Input {...register('fullName')} placeholder="Jane Doe" error={errors.fullName} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="+977 98XXXXXXXX" error={errors.phone} />
        </Field>
      </div>
      <Field label="Email" error={errors.email?.message}>
        <Input {...register('email')} type="email" placeholder="jane@vehora.com" error={errors.email} />
      </Field>
      {!isEdit && (
        <Field label="Password" error={errors.password?.message}>
          <Input {...register('password')} type="password" placeholder="Min 6 characters" error={errors.password} />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Role" error={errors.role?.message}>
          <Select {...register('role')}>
            <option value="Staff">Staff</option>
            <option value="Admin">Admin</option>
          </Select>
        </Field>
        {isEdit && (
          <Field label="Status">
            <Select {...register('isActive', { setValueAs: (v) => v === 'true' })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </Field>
        )}
      </div>
    </form>
  );
};

const StaffPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');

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
    onSuccess: () => qc.invalidateQueries(['staff']),
  });

  return (
    <div>
      <PageHeader
        title="Staff Management"
        subtitle="Manage staff accounts and access roles"
        action={
          <Button onClick={() => { setServerError(''); setModal({ mode: 'create' }); }}>
            <Plus size={16} /> Add Staff
          </Button>
        }
      />

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff?.length === 0
                ? <tr><td colSpan={6}><EmptyState /></td></tr>
                : staff?.map((s) => (
                  <tr key={s.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{s.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{s.email}</td>
                    <td className="px-6 py-4 text-slate-600">{s.phone}</td>
                    <td className="px-6 py-4"><Badge color={s.role === 'Admin' ? 'violet' : 'gray'}>{s.role}</Badge></td>
                    <td className="px-6 py-4"><Badge color={s.isActive ? 'green' : 'red'}>{s.isActive ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => { setServerError(''); setModal({ mode: 'edit', data: s }); }}>
                          <Pencil size={13} /> Edit
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { if (window.confirm('Delete this staff member?')) deleteMutation.mutate(s.id); }}>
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
          title="Add Staff Member"
          subtitle="Create a new staff account."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="staff-form" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Saving…' : 'Create Staff'}
              </Button>
            </>
          }
        >
          <StaffForm
            id="staff-form"
            schema={createSchema}
            defaultValues={{ role: 'Staff' }}
            isEdit={false}
            onSubmit={(data) => createMutation.mutate(data)}
            isSubmitting={createMutation.isPending}
            serverError={serverError}
          />
        </Modal>
      )}

      {modal?.mode === 'edit' && (
        <Modal
          title="Edit Staff Member"
          subtitle="Update account details and permissions."
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" form="staff-form" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          }
        >
          <StaffForm
            id="staff-form"
            schema={editSchema}
            defaultValues={{ ...modal.data }}
            isEdit={true}
            onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
            isSubmitting={updateMutation.isPending}
            serverError={serverError}
          />
        </Modal>
      )}
    </div>
  );
};

export default StaffPage;