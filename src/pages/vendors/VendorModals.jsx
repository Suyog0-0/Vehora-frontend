import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, ErrorMsg } from '../../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Required'),
  contactPerson: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  address: z.string().min(5, 'Required'),
});

const VendorForm = ({ id, defaultValues, onSubmit, serverError }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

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

// ─── Exported Modals ──────────────────────────────────────────────────────────

export const CreateVendorModal = ({ onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Add Vendor"
    subtitle="Register a new parts supplier."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="vendor-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Add Vendor'}
        </Button>
      </>
    }
  >
    <VendorForm
      id="vendor-form"
      defaultValues={{}}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);

export const EditVendorModal = ({ vendor, onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Edit Vendor"
    subtitle="Update the supplier's details."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="vendor-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save Changes'}
        </Button>
      </>
    }
  >
    <VendorForm
      id="vendor-form"
      defaultValues={vendor}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);