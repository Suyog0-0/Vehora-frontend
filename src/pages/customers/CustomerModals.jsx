import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, Badge, ErrorMsg } from '../../components/ui';

const createSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Minimum 6 characters'),
  address: z.string().min(3, 'Required'),
  vehicleNumber: z.string().min(2, 'Required'),
  vehicleMake: z.string().min(2, 'Required'),
  vehicleModel: z.string().min(2, 'Required'),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
});

const editSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  newPassword: z.string().min(6, 'Minimum 6 characters').optional().or(z.literal('')),
  address: z.string().min(3, 'Required'),
  vehicleNumber: z.string().min(2, 'Required'),
  vehicleMake: z.string().min(2, 'Required'),
  vehicleModel: z.string().min(2, 'Required'),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
});

const CreateCustomerForm = ({ id, defaultValues, onSubmit, serverError }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues,
  });

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && <ErrorMsg message={serverError} />}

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
          <Field label="Password" error={errors.password?.message}>
            <Input {...register('password')} type="password" placeholder="Min 6 characters" error={errors.password} />
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Kathmandu" error={errors.address} className="col-span-2" />
          </Field>
        </div>
      </div>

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

const EditCustomerForm = ({ id, defaultValues, onSubmit, serverError }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues,
  });

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && <ErrorMsg message={serverError} />}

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
          <Field label="New Password (optional)" error={errors.newPassword?.message}>
            <Input {...register('newPassword')} type="password" placeholder="Leave blank to keep current" error={errors.newPassword} />
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Kathmandu" error={errors.address} />
          </Field>
        </div>
      </div>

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

// ─── Exported Modals ──────────────────────────────────────────────────────────

export const ViewCustomerModal = ({ customer, onClose }) => (
  <Modal
    title="Customer Details"
    subtitle="Full profile and vehicle information"
    onClose={onClose}
    footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
  >
    <div className="space-y-6 text-sm">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>badge</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Personal Info</h3>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          <dt className="text-slate-400">Customer ID</dt>
          <dd className="font-mono font-bold text-indigo-600">{customer.customerId}</dd>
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




export const CreateCustomerModal = ({ onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Register Customer"
    subtitle="Create a new customer profile and vehicle record."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="customer-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Register'}
        </Button>
      </>
    }
  >
    <CreateCustomerForm
      id="customer-form"
      defaultValues={{ vehicleYear: new Date().getFullYear() }}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);

export const EditCustomerModal = ({ customer, onClose, onSubmit, isPending, serverError }) => (
  <Modal
    title="Edit Customer"
    subtitle="Update the customer's profile and vehicle information."
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="customer-form" disabled={isPending}>
          {isPending ? 'Saving…' : 'Save Changes'}
        </Button>
      </>
    }
  >
    <EditCustomerForm
      id="customer-form"
      defaultValues={{ ...customer, newPassword: '' }}
      onSubmit={onSubmit}
      serverError={serverError}
    />
  </Modal>
);