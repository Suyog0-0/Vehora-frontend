import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Phone, Car, Hash, Calendar, Pencil, X, Check, MapPin, Camera } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';
import { PageHeader, Spinner, Button, Field, Input, ErrorMsg } from '../../components/ui';

// ─── Info Row ─────────────────────────────────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0">
    <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
      <Icon size={16} className="text-indigo-500" />
    </div>
    <div className="flex-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-[#0b1c30]">{value}</p>
    </div>
  </div>
);

// ─── Year Picker ──────────────────────────────────────────────────────────────
const YearPicker = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const [decade, setDecade] = useState(() => Math.floor((value || currentYear) / 10) * 10);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => { if (value) setDecade(Math.floor(value / 10) * 10); }, [value]);

  const years = Array.from({ length: 12 }, (_, i) => decade + i);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full rounded-lg bg-slate-100 px-4 py-3 text-sm text-left flex items-center justify-between outline-none transition-all ${
          error ? 'ring-1 ring-red-400' : open ? 'ring-1 ring-indigo-500 bg-white' : 'hover:bg-slate-200'
        }`}
      >
        <span className={value ? 'text-[#0b1c30]' : 'text-slate-400'}>{value ?? 'Select year'}</span>
        <span
          className={`material-symbols-outlined text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          style={{ fontSize: '16px' }}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-50 bg-white rounded-xl border border-slate-200 shadow-[0_16px_40px_-8px_rgba(19,27,46,0.18)] p-4 w-full min-w-[260px]">
          <div className="flex items-center justify-between mb-3">
            <button type="button" onClick={() => setDecade((d) => d - 10)} disabled={decade <= 1980}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_left</span>
            </button>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{decade} – {decade + 11}</p>
            <button type="button" onClick={() => setDecade((d) => d + 10)} disabled={decade + 10 > currentYear + 1}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>chevron_right</span>
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {years.map((y) => {
              const disabled = y > currentYear + 1 || y < 1990;
              const selected = y === value;
              return (
                <button key={y} type="button" disabled={disabled}
                  onClick={() => { onChange(y); setOpen(false); }}
                  className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                    selected   ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : disabled ? 'text-slate-300 cursor-not-allowed'
                               : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600'
                  }`}
                >
                  {y}
                </button>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-center">
            <button type="button" onClick={() => { onChange(currentYear); setOpen(false); }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>today</span>
              Current Year ({currentYear})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Validation schema ────────────────────────────────────────────────────────
const schema = z.object({
  fullName:        z.string().min(2, 'Full name is required'),
  email:           z.string().email('Enter a valid email'),
  phone:           z.string().min(7, 'Phone number is required'),
  address:         z.string().min(3, 'Address is required'),
  vehicleNumber:   z.string().min(2, 'Vehicle number is required'),
  vehicleMake:     z.string().min(2, 'Vehicle make is required'),
  vehicleModel:    z.string().min(2, 'Vehicle model is required'),
  vehicleYear:     z.number({ invalid_type_error: 'Please select a year' }).int().min(1990).max(new Date().getFullYear() + 1),
  currentPassword: z.string().optional(),
  newPassword:     z.string().optional(),
})
.refine((d) => !d.newPassword || d.currentPassword, {
  message: 'Current password is required to set a new password',
  path: ['currentPassword'],
})
.refine((d) => !d.newPassword || d.newPassword.length >= 6, {
  message: 'New password must be at least 6 characters',
  path: ['newPassword'],
});

// ─── Edit Form ────────────────────────────────────────────────────────────────
const EditForm = ({ profile, onCancel, onSuccess }) => {
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName:        profile.fullName,
      email:           profile.email,
      phone:           profile.phone,
      address:         profile.address,
      vehicleNumber:   profile.vehicleNumber,
      vehicleMake:     profile.vehicleMake,
      vehicleModel:    profile.vehicleModel,
      vehicleYear:     profile.vehicleYear,
      currentPassword: '',
      newPassword:     '',
    },
  });

  const mutation = useMutation({
    mutationFn: (data) => api.put('/profile/customer', data),
    onSuccess: () => onSuccess(),
    onError: (e) => setServerError(e.response?.data?.message || 'Update failed.'),
  });

  const onSubmit = (data) => {
    setServerError('');
    const payload = { ...data };
    if (!payload.currentPassword) delete payload.currentPassword;
    if (!payload.newPassword)     delete payload.newPassword;
    mutation.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <ErrorMsg message={serverError} />}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Full Name" error={errors.fullName?.message}>
          <Input {...register('fullName')} placeholder="Full Name" />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="Phone" />
        </Field>
        <div className="col-span-2">
          <Field label="Email" error={errors.email?.message}>
            <Input {...register('email')} type="email" placeholder="Email" />
          </Field>
        </div>
        <div className="col-span-2">
          <Field label="Address" error={errors.address?.message}>
            <Input {...register('address')} placeholder="Address" />
          </Field>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <Car size={14} className="text-slate-400" /> Vehicle Details
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Vehicle Number Plate" error={errors.vehicleNumber?.message}>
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
              <Controller
                name="vehicleYear"
                control={control}
                render={({ field }) => (
                  <YearPicker value={field.value} onChange={field.onChange} error={errors.vehicleYear} />
                )}
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>lock</span>
          {showPassword ? 'Cancel Password Change' : 'Change Password'}
        </button>
        {showPassword && (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Field label="Current Password" error={errors.currentPassword?.message}>
              <Input {...register('currentPassword')} type="password" placeholder="Current password" />
            </Field>
            <Field label="New Password" error={errors.newPassword?.message}>
              <Input {...register('newPassword')} type="password" placeholder="New password" />
            </Field>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>
          <X size={15} /> Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          <Check size={15} /> {mutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const CustomerProfilePage = () => {
  const [editing,   setEditing]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const [imgTs,     setImgTs]     = useState(Date.now()); // ← cache-buster, updated after every upload
  const fileRef = useRef(null);
  const qc      = useQueryClient();

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:7000';

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn:  () => api.get('/profile/customer').then((r) => r.data),
  });

  const handleSuccess = () => {
    qc.invalidateQueries(['customerProfile']);
    setEditing(false);
  };

  // ── Profile picture upload ──────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadErr('');
    setUploading(true);

    try {
      const fd = new FormData();
      fd.append('profilePicture', file);

      // Do NOT set Content-Type manually — axios sets it with the correct boundary
      const res = await api.put('/profile/customer/picture', fd);

      // Update cached profile with new URL
      qc.setQueryData(['customerProfile'], (old) =>
        old ? { ...old, profilePictureUrl: res.data.profilePictureUrl } : old
      );

      // Bump timestamp so the <img> src changes and browser fetches the new file
      setImgTs(Date.now());

    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Upload failed.';
      setUploadErr(msg);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  if (isLoading) return <Spinner />;

  // imgTs changes after each upload → browser always fetches the latest file
  const picUrl = profile?.profilePictureUrl
    ? `${API_BASE}${profile.profilePictureUrl}?v=${imgTs}`
    : null;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your account details"
      />

      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] overflow-hidden">

        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-400" />

        {/* Avatar + badge */}
        <div className="px-8 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-6">

            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 rounded-xl bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                {picUrl
                  ? <img src={picUrl} alt="Profile" className="w-full h-full object-cover" />
                  : <span className="text-3xl font-black text-indigo-600">
                      {profile?.fullName?.charAt(0).toUpperCase()}
                    </span>
                }
              </div>

              {/* Camera button */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                title="Change profile photo"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center justify-center shadow-md transition-colors disabled:opacity-60"
              >
                {uploading
                  ? <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  : <Camera size={13} className="text-white" />
                }
              </button>

              {/* Hidden file input */}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* Role badge */}
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
              Customer
            </span>
          </div>

          {/* Upload error */}
          {uploadErr && (
            <p className="text-xs text-red-500 -mt-4 mb-3 flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>error</span>
              {uploadErr}
            </p>
          )}

          {/* Name + email */}
          <h2 className="text-xl font-black text-[#0b1c30]">{profile?.fullName}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{profile?.email}</p>
        </div>

        <div className="h-px bg-slate-100 mx-8" />

        <div className="px-8 py-6">
          {editing ? (
            <>
              <h3 className="text-sm font-bold text-[#0b1c30] mb-4 flex items-center gap-2">
                <Pencil size={15} className="text-indigo-500" /> Edit Profile
              </h3>
              <EditForm
                profile={profile}
                onCancel={() => setEditing(false)}
                onSuccess={handleSuccess}
              />
            </>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-[#0b1c30]">Account Details</h3>
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil size={13} /> Edit
                </Button>
              </div>

              <InfoRow icon={User}     label="Full Name"     value={profile?.fullName} />
              <InfoRow icon={Mail}     label="Email Address" value={profile?.email} />
              <InfoRow icon={Phone}    label="Phone Number"  value={profile?.phone} />
              <InfoRow icon={MapPin}   label="Address"       value={profile?.address} />
              <InfoRow
                icon={Calendar}
                label="Member Since"
                value={new Date(profile?.createdAt).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              />

              <div className="mt-6 pt-5 border-t border-slate-100">
                <h3 className="text-sm font-bold text-[#0b1c30] mb-2">Vehicle Details</h3>
                <InfoRow icon={Hash}     label="Number Plate" value={profile?.vehicleNumber} />
                <InfoRow icon={Car}      label="Make (Brand)" value={profile?.vehicleMake} />
                <InfoRow icon={Car}      label="Model"        value={profile?.vehicleModel} />
                <InfoRow icon={Calendar} label="Year"         value={profile?.vehicleYear?.toString()} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfilePage;