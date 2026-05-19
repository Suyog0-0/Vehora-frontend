import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User,
  Car,
  Pencil,
  Trash2,
  Plus,
  X,
  Check,
  Search,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';
import {
  PageHeader,
  Spinner,
  Button,
  Field,
  Input,
  ErrorMsg,
} from '../../components/ui';
import { ViewCustomerModal } from './CustomerModals';

const baseSchema = {
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Phone number is required'),
  address: z.string().min(3, 'Address is required'),
  vehicleNumber: z.string().min(2, 'Vehicle number is required'),
  vehicleMake: z.string().min(2, 'Vehicle make is required'),
  vehicleModel: z.string().min(2, 'Vehicle model is required'),
  vehicleYear: z
    .number({ invalid_type_error: 'Please enter a year' })
    .int()
    .min(1990, 'Min 1990')
    .max(new Date().getFullYear() + 1, 'Invalid year'),
};

const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(32, 'Password must be 32 characters or less')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const createSchema = z
  .object({
    ...baseSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

const editSchema = z
  .object({
    ...baseSchema,
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
    confirmNewPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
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
        message:
          passwordResult.error.issues[0]?.message ||
          'Enter a valid new password',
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

    if (
      data.currentPassword &&
      data.newPassword &&
      data.currentPassword === data.newPassword
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'New password must be different from current password',
        path: ['newPassword'],
      });
    }
  });

const PasswordInput = ({
  registration,
  error,
  visible,
  onToggle,
  placeholder,
}) => (
  <div className="relative">
    <Input
      {...registration}
      type={visible ? 'text' : 'password'}
      placeholder={placeholder}
      error={error}
      className="pr-11"
    />
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600"
      aria-label={visible ? 'Hide password' : 'Show password'}
      title={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? <EyeOff size={15} /> : <Eye size={15} />}
    </button>
  </div>
);

const CustomerFormFields = ({ register, errors, isEdit = false }) => {
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const togglePassword = (field) => {
    setVisiblePasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-500">
          <User size={12} /> Personal Information
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.fullName?.message}>
            <Input {...register('fullName')} placeholder="Ram Bahadur" />
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <Input {...register('phone')} placeholder="+977 98XXXXXXXX" />
          </Field>
          <div className="col-span-2">
            <Field label="Email" error={errors.email?.message}>
              <Input
                {...register('email')}
                type="email"
                placeholder="ram@example.com"
              />
            </Field>
          </div>
          <div className="col-span-2">
            <Field label="Address" error={errors.address?.message}>
              <Input {...register('address')} placeholder="Kathmandu, Nepal" />
            </Field>
          </div>
          {!isEdit && (
            <>
              <Field label="Password" error={errors.password?.message}>
                <PasswordInput
                  registration={register('password')}
                  error={errors.password}
                  visible={Boolean(visiblePasswords.password)}
                  onToggle={() => togglePassword('password')}
                  placeholder="6-32 chars, uppercase, number"
                />
              </Field>
              <Field
                label="Confirm Password"
                error={errors.confirmPassword?.message}
              >
                <PasswordInput
                  registration={register('confirmPassword')}
                  error={errors.confirmPassword}
                  visible={Boolean(visiblePasswords.confirmPassword)}
                  onToggle={() => togglePassword('confirmPassword')}
                  placeholder="Repeat password"
                />
              </Field>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-3">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-500">
          <Car size={12} /> Vehicle Details
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Number Plate" error={errors.vehicleNumber?.message}>
              <Input
                {...register('vehicleNumber')}
                placeholder="Ba 1 Cha 1234"
              />
            </Field>
          </div>
          <Field label="Make (Brand)" error={errors.vehicleMake?.message}>
            <Input {...register('vehicleMake')} placeholder="Toyota" />
          </Field>
          <Field label="Model" error={errors.vehicleModel?.message}>
            <Input {...register('vehicleModel')} placeholder="Hilux" />
          </Field>
          <div className="col-span-2">
            <Field label="Vehicle Year" error={errors.vehicleYear?.message}>
              <Input
                {...register('vehicleYear', { valueAsNumber: true })}
                type="number"
                placeholder={`e.g. ${new Date().getFullYear()}`}
              />
            </Field>
          </div>
        </div>
      </div>

      {isEdit && (
        <div className="border-t border-slate-100 pt-3">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-500">
            <Lock size={12} /> Password Change
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Field
                label="Current Password"
                error={errors.currentPassword?.message}
              >
                <PasswordInput
                  registration={register('currentPassword')}
                  error={errors.currentPassword}
                  visible={Boolean(visiblePasswords.currentPassword)}
                  onToggle={() => togglePassword('currentPassword')}
                  placeholder="Enter current customer password"
                />
              </Field>
            </div>
            <Field label="New Password" error={errors.newPassword?.message}>
              <PasswordInput
                registration={register('newPassword')}
                error={errors.newPassword}
                visible={Boolean(visiblePasswords.newPassword)}
                onToggle={() => togglePassword('newPassword')}
                placeholder="6-32 chars, uppercase, number"
              />
            </Field>
            <Field
              label="Confirm New Password"
              error={errors.confirmNewPassword?.message}
            >
              <PasswordInput
                registration={register('confirmNewPassword')}
                error={errors.confirmNewPassword}
                visible={Boolean(visiblePasswords.confirmNewPassword)}
                onToggle={() => togglePassword('confirmNewPassword')}
                placeholder="Repeat new password"
              />
            </Field>
          </div>
        </div>
      )}
    </div>
  );
};

const CreateModal = ({ onClose }) => {
  const [serverError, setServerError] = useState('');
  const qc = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSchema),
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post('/customers', data),
    onSuccess: () => {
      qc.invalidateQueries(['customers']);
      onClose();
    },
    onError: (e) =>
      setServerError(e.response?.data?.message || 'Failed to create customer.'),
  });

  const onSubmit = (data) => {
    setServerError('');
    const payload = { ...data };
    delete payload.confirmPassword;
    mutation.mutate(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <h2 className="text-base font-bold text-[#0b1c30]">
            Add New Customer
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
          >
            <X size={16} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {serverError && (
            <div className="mb-4">
              <ErrorMsg message={serverError} />
            </div>
          )}
          <CustomerFormFields
            register={register}
            errors={errors}
            isEdit={false}
          />
          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              <X size={15} /> Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || mutation.isPending}>
              <Check size={15} />{' '}
              {mutation.isPending ? 'Creating…' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EditModal = ({ customer, onClose }) => {
  const [serverError, setServerError] = useState('');
  const qc = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: {
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      vehicleNumber: customer.vehicleNumber,
      vehicleMake: customer.vehicleMake,
      vehicleModel: customer.vehicleModel,
      vehicleYear: customer.vehicleYear,
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put(`/customers/${customer.id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      window.showToast?.('Customer changes saved successfully', 'success');
      onClose();
    },
    onError: (e) => {
      const message = e.response?.data?.message || 'Update failed.';
      if (message.toLowerCase().includes('current password')) {
        setError('currentPassword', { type: 'server', message });
      }
      setServerError(message);
    },
  });

  const onSubmit = (data) => {
    setServerError('');
    clearErrors(['currentPassword', 'newPassword', 'confirmNewPassword']);
    const payload = { ...data };
    const hasPasswordInput = Boolean(
      payload.currentPassword ||
      payload.newPassword ||
      payload.confirmNewPassword
    );
    payload.changePassword = hasPasswordInput;

    if (!hasPasswordInput) {
      delete payload.currentPassword;
      delete payload.newPassword;
      delete payload.confirmNewPassword;
    }

    mutation.mutate(payload);
  };

  const onInvalid = () => {
    setServerError('Please fix the highlighted fields before saving.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <h2 className="text-base font-bold text-[#0b1c30]">Edit Customer</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
          >
            <X size={16} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="p-6">
          {serverError && (
            <div className="mb-4">
              <ErrorMsg message={serverError} />
            </div>
          )}
          <CustomerFormFields
            register={register}
            errors={errors}
            isEdit={true}
          />
          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" type="button" onClick={onClose}>
              <X size={15} /> Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || mutation.isPending}>
              <Check size={15} />{' '}
              {mutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DeleteModal = ({ customer, onClose }) => {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.delete(`/customers/${customer.id}`),
    onSuccess: () => {
      qc.invalidateQueries(['customers']);
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-50">
            <Trash2 size={18} className="text-red-500" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0b1c30]">
              Delete Customer
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              This action cannot be undone
            </p>
          </div>
        </div>
        <p className="mb-5 text-sm text-slate-600">
          Are you sure you want to delete <strong>{customer.fullName}</strong>?
        </p>
        {mutation.isError && (
          <div className="mb-4">
            <ErrorMsg
              message={
                mutation.error?.response?.data?.message || 'Delete failed.'
              }
            />
          </div>
        )}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            type="button"
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="flex-1 rounded-lg bg-red-500 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:opacity-50"
          >
            {mutation.isPending ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Default Customer Row (protected, no expand) ──────────────────────────────
const DefaultCustomerRow = ({ customer, onView }) => (
  <tr className="bg-indigo-50/60">
    <td className="px-5 py-3.5">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100">
          <span className="text-xs font-black text-indigo-600">
            {customer.fullName?.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-sm font-bold text-[#0b1c30]">
            {customer.fullName}
          </p>
          <p className="text-xs text-slate-400">{customer.customerId}</p>
        </div>
      </div>
    </td>
    <td className="px-5 py-3.5 text-sm text-slate-500">{customer.email}</td>
    <td className="px-5 py-3.5 text-sm text-slate-500">{customer.phone}</td>
    <td className="px-5 py-3.5">
      <div>
        <p className="text-sm font-medium text-[#0b1c30]">
          {customer.vehicleMake} {customer.vehicleModel}
        </p>
        <p className="text-xs text-slate-400">
          {customer.vehicleNumber} · {customer.vehicleYear}
        </p>
      </div>
    </td>
    <td className="px-5 py-3.5">
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600">
        <ShieldCheck size={10} /> Protected
      </span>
    </td>
    <td className="px-5 py-3.5">
      <Button size="sm" variant="secondary" onClick={() => onView(customer)}>
        <Eye size={13} /> View
      </Button>
    </td>
  </tr>
);

// ─── Regular Customer Row (expandable) ───────────────────────────────────────
const CustomerRow = ({ customer, onView, onEdit, onDelete }) => {
  const userRole = JSON.parse(
    sessionStorage.getItem('vehora_user') || '{}'
  )?.role;
  const isAdmin = userRole === 'Admin';

  return (
    <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100">
            <span className="text-xs font-bold text-slate-500">
              {customer.fullName?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0b1c30]">
              {customer.fullName}
            </p>
            <p className="text-xs text-slate-400">{customer.customerId}</p>
          </div>
        </div>
      </td>

      <td className="px-5 py-3.5 text-sm text-slate-600">{customer.email}</td>
      <td className="px-5 py-3.5 text-sm text-slate-600">{customer.phone}</td>

      <td className="px-5 py-3.5">
        <div>
          <p className="text-sm font-medium text-[#0b1c30]">
            {customer.vehicleMake} {customer.vehicleModel}
          </p>
          <p className="text-xs text-slate-400">
            {customer.vehicleNumber} · {customer.vehicleYear}
          </p>
        </div>
      </td>

      <td className="px-5 py-3.5" />

      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onView(customer)}
          >
            <Eye size={13} /> View
          </Button>
          <button
            onClick={() => onEdit(customer)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
            title="Edit"
          >
            <Pencil size={13} />
          </button>
          {isAdmin && (
            <button
              onClick={() => onDelete(customer)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
              title="Delete"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};

const CustomersPage = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

  // Split default vs regular, default always on top
  const defaultCustomers = customers.filter((c) => c.isDefault);
  const regularCustomers = customers.filter((c) => !c.isDefault);

  const filterFn = (list) =>
    searchQuery.trim()
      ? list.filter((c) => {
          const q = searchQuery.trim().toLowerCase();
          return (
            c.fullName?.toLowerCase().includes(q) ||
            c.phone?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q) ||
            c.vehicleNumber?.toLowerCase().includes(q) ||
            c.vehicleMake?.toLowerCase().includes(q) ||
            c.vehicleModel?.toLowerCase().includes(q) ||
            c.customerId?.toLowerCase().includes(q)
          );
        })
      : list;

  const displayedDefault = filterFn(defaultCustomers);
  const displayedRegular = filterFn(regularCustomers);
  const totalDisplayed = displayedDefault.length + displayedRegular.length;

  if (isLoading) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} registered customer${customers.length !== 1 ? 's' : ''}`}
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={15} /> Add Customer
          </Button>
        }
      />

      <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-[0_4px_12px_rgba(19,27,46,0.05)]">
        <div className="relative flex-1">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, email, or vehicle number…"
            className="w-full rounded-lg border border-transparent bg-slate-50 py-2 pl-8 pr-3 text-sm outline-none transition-all focus:border-indigo-400 focus:bg-white"
          />
        </div>
        {searchQuery && (
          <Button variant="secondary" onClick={() => setSearchQuery('')}>
            <X size={14} /> Clear
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_4px_12px_rgba(19,27,46,0.05)]">
        {totalDisplayed === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <User size={32} className="mb-3 opacity-30" />
            <p className="text-sm font-medium">
              {searchQuery
                ? 'No customers match your search'
                : 'No customers yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {[
                    'Customer',
                    'Email',
                    'Phone',
                    'Vehicle',
                    'Status',
                    'Actions',
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Default customers always on top with protected styling */}
                {displayedDefault.map((c) => (
                  <DefaultCustomerRow
                    key={c.id}
                    customer={c}
                    onView={setViewTarget}
                  />
                ))}
                {/* Regular customers below */}
                {displayedRegular.map((c) => (
                  <CustomerRow
                    key={c.id}
                    customer={c}
                    onView={setViewTarget}
                    onEdit={setEditTarget}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalDisplayed > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3">
            <p className="text-xs text-slate-400">
              Showing{' '}
              <span className="font-semibold text-slate-600">
                {totalDisplayed}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-600">
                {customers.length}
              </span>{' '}
              customer{customers.length !== 1 ? 's' : ''}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>
        )}
      </div>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} />}
      {viewTarget && (
        <ViewCustomerModal
          customer={viewTarget}
          onClose={() => setViewTarget(null)}
        />
      )}
      {editTarget && (
        <EditModal customer={editTarget} onClose={() => setEditTarget(null)} />
      )}
      {deleteTarget && (
        <DeleteModal
          customer={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default CustomersPage;
