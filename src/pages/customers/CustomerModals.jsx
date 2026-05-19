import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, Badge, ErrorMsg } from '../../components/ui';

const passwordSchema = z.string()
  .min(6, 'Password must be at least 6 characters')
  .max(32, 'Password must be 32 characters or less')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const createSchema = z.object({
  fullName: z.string().min(2, 'Required'),
  phone: z.string().min(7, 'Required'),
  email: z.string().email('Invalid email'),
  password: passwordSchema,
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
  address: z.string().min(3, 'Required'),
  vehicleNumber: z.string().min(2, 'Required'),
  vehicleMake: z.string().min(2, 'Required'),
  vehicleModel: z.string().min(2, 'Required'),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmNewPassword: z.string().optional(),
}).superRefine((data, ctx) => {
  const wantsPasswordChange = Boolean(
    data.currentPassword || data.newPassword || data.confirmNewPassword
  );

  if (!wantsPasswordChange) return;

  if (!data.currentPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Current password is required',
      path: ['currentPassword'],
    });
  }

  const passwordResult = passwordSchema.safeParse(data.newPassword || '');
  if (!passwordResult.success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: passwordResult.error.issues[0]?.message || 'Enter a valid new password',
      path: ['newPassword'],
    });
  }

  if (!data.confirmNewPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Confirm password is required',
      path: ['confirmNewPassword'],
    });
  } else if (data.newPassword !== data.confirmNewPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Passwords don't match",
      path: ['confirmNewPassword'],
    });
  }

  if (data.currentPassword && data.newPassword && data.currentPassword === data.newPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'New password must be different from current password',
      path: ['newPassword'],
    });
  }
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
            <Input {...register('password')} type="password" placeholder="6-32 chars, uppercase, number" error={errors.password} />
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Kathmandu" error={errors.address} className="col-span-2" />
          </Field>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>lock</span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Password Change</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Current Password" error={errors.currentPassword?.message}>
              <Input {...register('currentPassword')} type="password" placeholder="Enter current customer password" error={errors.currentPassword} />
            </Field>
          </div>
          <Field label="New Password" error={errors.newPassword?.message}>
            <Input {...register('newPassword')} type="password" placeholder="6-32 chars, uppercase, number" error={errors.newPassword} />
          </Field>
          <Field label="Confirm New Password" error={errors.confirmNewPassword?.message}>
            <Input {...register('confirmNewPassword')} type="password" placeholder="Repeat new password" error={errors.confirmNewPassword} />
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

// ─── View Customer Modal (invoice-style) ──────────────────────────────────────

export const ViewCustomerModal = ({ customer, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#0b1c30]">{customer.fullName}</h2>
          <p className="text-sm text-slate-400 mt-1">
            Customer ID:{' '}
            <span className="font-mono font-bold text-indigo-600">{customer.customerId}</span>
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6">

        {/* Personal Info Grid */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Phone</p>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-500">call</span>
              </div>
              <p className="font-bold text-[#0b1c30] text-sm">{customer.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email</p>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-500">mail</span>
              </div>
              <p className="font-bold text-[#0b1c30] text-sm break-all">{customer.email}</p>
            </div>
          </div>
        </div>

        {/* Address */}
        {customer.address && (
          <div className="bg-slate-50 rounded-lg px-4 py-3">
            <p className="text-xs text-slate-400 mb-1">Address</p>
            <p className="text-sm text-slate-700 font-medium">{customer.address}</p>
          </div>
        )}

        {/* Default badge */}
        {customer.isDefault && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>verified</span>
            <p className="text-sm text-indigo-700 font-medium">This is a system default customer account.</p>
          </div>
        )}

        {/* Vehicle Details Table */}
        <div className="overflow-hidden rounded-xl border border-slate-100">
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>directions_car</span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Vehicle Information</h3>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 w-40">Plate Number</td>
                <td className="px-5 py-4 font-bold text-[#0b1c30]">{customer.vehicleNumber}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Make</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{customer.vehicleMake}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Model</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{customer.vehicleModel}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Year</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{customer.vehicleYear}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Activity Panel */}
        <div className="bg-[#0b1c30] rounded-xl p-6 text-white">
          <p className="font-bold mb-4">Customer Activity</p>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
              <div>
                <p className="text-sm font-medium">Customer Registered</p>
                <p className="text-xs text-slate-400">
                  {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="px-8 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
        <p className="text-xs text-slate-400 flex items-center gap-1">
          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>verified</span>
          Powered by Vehora Logistics Pro
        </p>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>

    </div>
  </div>
);


// ─── Create / Edit Modals (unchanged) ─────────────────────────────────────────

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
      defaultValues={{
        ...customer,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }}
      onSubmit={(data) => {
        const payload = { ...data };
        const hasPasswordInput = Boolean(
          payload.currentPassword || payload.newPassword || payload.confirmNewPassword
        );
        payload.changePassword = hasPasswordInput;

        if (!hasPasswordInput) {
          delete payload.currentPassword;
          delete payload.newPassword;
          delete payload.confirmNewPassword;
        }

        onSubmit(payload);
      }}
      serverError={serverError}
    />
  </Modal>
);
