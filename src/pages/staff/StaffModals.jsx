import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, Select, ErrorMsg } from '../../components/ui';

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

const StaffForm = ({ id, defaultValues, schema, onSubmit, serverError, isEdit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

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

// ─── Exported Modals ──────────────────────────────────────────────────────────

export const CreateStaffModal = ({ onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Add Staff Member"
    subtitle="Create a new staff account."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="staff-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Create Staff'}
        </Button>
      </>
    }
  >
    <StaffForm
      id="staff-form"
      schema={createSchema}
      defaultValues={{ role: 'Staff' }}
      isEdit={false}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);

export const EditStaffModal = ({ staff, onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Edit Staff Member"
    subtitle="Update account details and permissions."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="staff-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save Changes'}
        </Button>
      </>
    }
  >
    <StaffForm
      id="staff-form"
      schema={editSchema}
      defaultValues={{ ...staff }}
      isEdit={true}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);