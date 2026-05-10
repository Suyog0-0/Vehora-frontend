import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, MapPin, Car, Hash,
  Calendar, Pencil, Trash2, Plus, X, Check,
  Search, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';
import { PageHeader, Spinner, Button, Field, Input, ErrorMsg } from '../../components/ui';

// ─── Zod schemas ──────────────────────────────────────────────────────────────
const baseSchema = {
  fullName:      z.string().min(2, 'Full name is required'),
  email:         z.string().email('Enter a valid email'),
  phone:         z.string().min(7, 'Phone number is required'),
  address:       z.string().min(3, 'Address is required'),
  vehicleNumber: z.string().min(2, 'Vehicle number is required'),
  vehicleMake:   z.string().min(2, 'Vehicle make is required'),
  vehicleModel:  z.string().min(2, 'Vehicle model is required'),
  vehicleYear:   z.number({ invalid_type_error: 'Please enter a year' })
    .int().min(1990, 'Min 1990').max(new Date().getFullYear() + 1, 'Invalid year'),
};

const createSchema = z.object({
  ...baseSchema,
  password: z.string().min(6, 'Minimum 6 characters'),
});

const editSchema = z.object({
  ...baseSchema,
  newPassword: z.string().optional(),
}).refine((d) => !d.newPassword || d.newPassword.length >= 6, {
  message: 'New password must be at least 6 characters',
  path: ['newPassword'],
});

// ─── Reusable customer form fields ───────────────────────────────────────────
const CustomerFormFields = ({ register, errors, control, isEdit = false }) => (
  <div className="space-y-5">
    {/* Personal */}
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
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
            <Input {...register('email')} type="email" placeholder="ram@example.com" />
          </Field>
        </div>
        <div className="col-span-2">
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Kathmandu, Nepal" />
          </Field>
        </div>
        {!isEdit && (
          <div className="col-span-2">
            <Field label="Password" error={errors.password?.message}>
              <Input {...register('password')} type="password" placeholder="Min 6 characters" />
            </Field>
          </div>
        )}
        {isEdit && (
          <div className="col-span-2">
            <Field label="New Password (leave blank to keep)" error={errors.newPassword?.message}>
              <Input {...register('newPassword')} type="password" placeholder="Leave blank to keep current" />
            </Field>
          </div>
        )}
      </div>
    </div>

    {/* Vehicle */}
    <div className="pt-3 border-t border-slate-100">
      <p className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
        <Car size={12} /> Vehicle Details
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Field label="Number Plate" error={errors.vehicleNumber?.message}>
            <Input {...register('vehicleNumber')} placeholder="Ba 1 Cha 1234" />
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
  </div>
);

// ─── Create Modal ─────────────────────────────────────────────────────────────
const CreateModal = ({ onClose }) => {
  const [serverError, setServerError] = useState('');
  const qc = useQueryClient();

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(createSchema),
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post('/customers', data),
    onSuccess: () => { qc.invalidateQueries(['customers']); onClose(); },
    onError: (e) => setServerError(e.response?.data?.message || 'Failed to create customer.'),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-base font-bold text-[#0b1c30]">Add New Customer</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
            <X size={16} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="p-6">
          {serverError && <div className="mb-4"><ErrorMsg message={serverError} /></div>}
          <CustomerFormFields register={register} errors={errors} control={control} isEdit={false} />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <Button variant="secondary" type="button" onClick={onClose}>
              <X size={15} /> Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || mutation.isPending}>
              <Check size={15} /> {mutation.isPending ? 'Creating…' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Edit Modal ───────────────────────────────────────────────────────────────
const EditModal = ({ customer, onClose }) => {
  const [serverError, setServerError] = useState('');
  const qc = useQueryClient();

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: {
      fullName:      customer.fullName,
      email:         customer.email,
      phone:         customer.phone,
      address:       customer.address,
      vehicleNumber: customer.vehicleNumber,
      vehicleMake:   customer.vehicleMake,
      vehicleModel:  customer.vehicleModel,
      vehicleYear:   customer.vehicleYear,
      newPassword:   '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put(`/customers/${customer.id}`, data),
    onSuccess: () => { qc.invalidateQueries(['customers']); onClose(); },
    onError: (e) => setServerError(e.response?.data?.message || 'Update failed.'),
  });

  const onSubmit = (data) => {
    const payload = { ...data };
    if (!payload.newPassword) delete payload.newPassword;
    mutation.mutate(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-base font-bold text-[#0b1c30]">Edit Customer</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
            <X size={16} className="text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {serverError && <div className="mb-4"><ErrorMsg message={serverError} /></div>}
          <CustomerFormFields register={register} errors={errors} control={control} isEdit={true} />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <Button variant="secondary" type="button" onClick={onClose}>
              <X size={15} /> Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || mutation.isPending}>
              <Check size={15} /> {mutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
const DeleteModal = ({ customer, onClose }) => {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.delete(`/customers/${customer.id}`),
    onSuccess: () => { qc.invalidateQueries(['customers']); onClose(); },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash2 size={18} className="text-red-500" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0b1c30]">Delete Customer</h2>
            <p className="text-xs text-slate-400 mt-0.5">This action cannot be undone</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 mb-5">
          Are you sure you want to delete <strong>{customer.fullName}</strong>?
        </p>
        {mutation.isError && (
          <div className="mb-4">
            <ErrorMsg message={mutation.error?.response?.data?.message || 'Delete failed.'} />
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" type="button" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm font-bold py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {mutation.isPending ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Customer Row (expandable) ────────────────────────────────────────────────
const CustomerRow = ({ customer, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const userRole = JSON.parse(localStorage.getItem('vehora_user') || '{}')?.role;
  const isAdmin = userRole === 'Admin';

  return (
    <>
      <tr
        className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Avatar + name */}
        <td className="px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-indigo-600">
                {customer.fullName?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0b1c30]">{customer.fullName}</p>
              <p className="text-xs text-slate-400">{customer.customerId}</p>
            </div>
          </div>
        </td>

        <td className="px-5 py-3.5 text-sm text-slate-600">{customer.email}</td>
        <td className="px-5 py-3.5 text-sm text-slate-600">{customer.phone}</td>

        {/* Vehicle */}
        <td className="px-5 py-3.5">
          <div>
            <p className="text-sm font-medium text-[#0b1c30]">
              {customer.vehicleMake} {customer.vehicleModel}
            </p>
            <p className="text-xs text-slate-400">{customer.vehicleNumber} · {customer.vehicleYear}</p>
          </div>
        </td>

        {/* Default badge */}
        <td className="px-5 py-3.5">
          {customer.isDefault && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
              Default
            </span>
          )}
        </td>

        {/* Actions */}
        <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-2">
            {!customer.isDefault && (
              <>
                <button
                  onClick={() => onEdit(customer)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                  title="Edit"
                >
                  <Pencil size={13} />
                </button>
                {isAdmin && (
                  <button
                    onClick={() => onDelete(customer)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </>
            )}
            <span className="text-slate-300">
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </div>
        </td>
      </tr>

      {/* Expanded detail row */}
      {expanded && (
        <tr className="bg-indigo-50/40">
          <td colSpan={6} className="px-8 py-4">
            <div className="grid grid-cols-4 gap-4 text-xs">
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <MapPin size={11} /> Address
                </p>
                <p className="text-[#0b1c30] font-medium">{customer.address}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <User size={11} /> Registered By
                </p>
                <p className="text-[#0b1c30] font-medium">{customer.registeredBy}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <Calendar size={11} /> Joined
                </p>
                <p className="text-[#0b1c30] font-medium">
                  {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric', month: 'short', day: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <Hash size={11} /> Customer ID
                </p>
                <p className="text-[#0b1c30] font-medium font-mono">{customer.customerId}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
const CustomersPage = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [searchName,    setSearchName]    = useState('');
  const [searchPhone,   setSearchPhone]   = useState('');
  const [searchVehicle, setSearchVehicle] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

  const handleSearch = async () => {
    if (!searchName && !searchPhone && !searchVehicle) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (searchName)    params.append('name', searchName);
      if (searchPhone)   params.append('phone', searchPhone);
      if (searchVehicle) params.append('vehicleNumber', searchVehicle);
      const res = await api.get(`/customers/search?${params}`);
      setSearchResults(res.data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchName('');
    setSearchPhone('');
    setSearchVehicle('');
    setSearchResults(null);
  };

  const displayed = searchResults ?? customers;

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

      {/* Search bar */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0_4px_12px_rgba(19,27,46,0.05)] p-4 mb-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-36">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Name</p>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search name…"
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg bg-slate-50 border border-transparent focus:border-indigo-400 focus:bg-white outline-none transition-all"
            />
          </div>
        </div>
        <div className="flex-1 min-w-36">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Phone</p>
          <div className="relative">
            <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search phone…"
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg bg-slate-50 border border-transparent focus:border-indigo-400 focus:bg-white outline-none transition-all"
            />
          </div>
        </div>
        <div className="flex-1 min-w-36">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Vehicle No.</p>
          <div className="relative">
            <Car size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchVehicle}
              onChange={(e) => setSearchVehicle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search plate…"
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg bg-slate-50 border border-transparent focus:border-indigo-400 focus:bg-white outline-none transition-all"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSearch} disabled={searching}>
            <Search size={14} /> {searching ? 'Searching…' : 'Search'}
          </Button>
          {searchResults !== null && (
            <Button variant="secondary" onClick={clearSearch}>
              <X size={14} /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0_4px_12px_rgba(19,27,46,0.05)] overflow-hidden">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <User size={32} className="mb-3 opacity-30" />
            <p className="text-sm font-medium">
              {searchResults !== null ? 'No customers match your search' : 'No customers yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {['Customer', 'Email', 'Phone', 'Vehicle', '', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((c) => (
                  <CustomerRow
                    key={c.id}
                    customer={c}
                    onEdit={setEditTarget}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {displayed.length > 0 && (
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40">
            <p className="text-xs text-slate-400">
              Showing <span className="font-semibold text-slate-600">{displayed.length}</span> customer{displayed.length !== 1 ? 's' : ''}
              {searchResults !== null && ` matching your search`}
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreate   && <CreateModal onClose={() => setShowCreate(false)} />}
      {editTarget   && <EditModal   customer={editTarget}   onClose={() => setEditTarget(null)} />}
      {deleteTarget && <DeleteModal customer={deleteTarget} onClose={() => setDeleteTarget(null)} />}
    </div>
  );
};

export default CustomersPage;