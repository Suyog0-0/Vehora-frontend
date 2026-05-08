import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, MapPin, Car, Lock,
  Calendar, Pencil, X, Check, Camera,
} from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Spinner, Button, Field, Input, ErrorMsg } from '../../components/ui';

// ─── Info Row — identical to admin ProfilePage ────────────────────────────────
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0">
    <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
      <Icon size={16} className="text-indigo-500" />
    </div>
    <div className="flex-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-[#0b1c30]">{value || '—'}</p>
    </div>
  </div>
);

// ─── Edit Form ────────────────────────────────────────────────────────────────
const EditForm = ({ profile, onCancel, onSuccess }) => {
  const [form, setForm] = useState({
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
  });
  const [serverError, setServerError]   = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: (data) => api.put('/profile/customer', data),
    onSuccess: () => onSuccess(),
    onError: (e) => setServerError(e.response?.data?.message || 'Update failed.'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');
    mutation.mutate({
      fullName:        form.fullName,
      email:           form.email,
      phone:           form.phone,
      address:         form.address,
      vehicleNumber:   form.vehicleNumber,
      vehicleMake:     form.vehicleMake,
      vehicleModel:    form.vehicleModel,
      vehicleYear:     Number(form.vehicleYear),
      currentPassword: form.currentPassword || null,
      newPassword:     form.newPassword     || null,
    });
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}

      {/* Personal */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
          <User size={13} /> Personal Information
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name">
            <Input value={form.fullName} onChange={set('fullName')} placeholder="Full Name" required />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={set('phone')} placeholder="+977 98XXXXXXXX" required />
          </Field>
          <Field label="Email" className="col-span-2">
            <Input type="email" value={form.email} onChange={set('email')} placeholder="email@example.com" required />
          </Field>
          <Field label="Address" className="col-span-2">
            <Input value={form.address} onChange={set('address')} placeholder="Kathmandu, Nepal" required />
          </Field>
        </div>
      </div>

      {/* Vehicle */}
      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs font-bold uppercase tracking-wider text-purple-500 mb-3 flex items-center gap-1.5">
          <Car size={13} /> Vehicle Details
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Number Plate" className="col-span-2">
            <Input value={form.vehicleNumber} onChange={set('vehicleNumber')} placeholder="Ba 1 Cha 1234" required />
          </Field>
          <Field label="Make (Brand)">
            <Input value={form.vehicleMake} onChange={set('vehicleMake')} placeholder="Toyota" required />
          </Field>
          <Field label="Model">
            <Input value={form.vehicleModel} onChange={set('vehicleModel')} placeholder="Hilux" required />
          </Field>
          <Field label="Year">
            <Input type="number" value={form.vehicleYear} onChange={set('vehicleYear')} placeholder="2020" required />
          </Field>
        </div>
      </div>

      {/* Password */}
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
            <Field label="Current Password">
              <Input type="password" value={form.currentPassword} onChange={set('currentPassword')} placeholder="Current password" />
            </Field>
            <Field label="New Password">
              <Input type="password" value={form.newPassword} onChange={set('newPassword')} placeholder="Min 6 characters" />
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
  const [editing, setEditing]             = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [successMsg, setSuccessMsg]       = useState('');
  const fileInputRef = useRef();
  const qc = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
  });

  // Upload picture immediately on file select
  const pictureMutation = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append('profilePicture', file);
      return api.put('/profile/customer/picture', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries(['customerProfile']);
      setSuccessMsg('Profile picture updated!');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Show instant preview
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
    // Upload to server
    pictureMutation.mutate(file);
  };

  const handleSuccess = () => {
    qc.invalidateQueries(['customerProfile']);
    setSuccessMsg('Profile updated successfully!');
    setEditing(false);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const getInitials = (name) =>
    name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  if (isLoading) return <Spinner />;

  const avatarSrc = avatarPreview || profile?.profilePictureUrl;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your account, vehicle details and settings"
      />

      {/* Success toast */}
      {successMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <Check size={15} /> {successMsg}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
           PROFILE CARD — same structure as admin ProfilePage
         ════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] overflow-hidden">

        {/* Gradient banner */}
        <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-400" />

        {/* Avatar + name */}
        <div className="px-8 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-6">

            {/* Avatar with camera overlay */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-xl bg-white border-4 border-white shadow-lg overflow-hidden flex items-center justify-center">
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-indigo-600">
                    {getInitials(profile?.fullName)}
                  </span>
                )}
              </div>

              {/* Hover overlay */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                title="Change photo"
              >
                <Camera size={20} className="text-white" />
              </button>

              {/* Always-visible camera badge */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-6 h-6 bg-indigo-600 rounded-lg flex items-center justify-center shadow border-2 border-white hover:bg-indigo-700 transition-colors"
                title="Change photo"
              >
                <Camera size={11} className="text-white" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            {/* Role badge */}
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
              Customer
            </span>
          </div>

          <h2 className="text-xl font-black text-[#0b1c30]">{profile?.fullName}</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            <span className="font-mono font-bold text-indigo-500">{profile?.customerId}</span>
            <span className="mx-2">·</span>
            {profile?.email}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-100 mx-8" />

        {/* Info or Edit form */}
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
              {/* Header with Edit button — only way to enter edit mode */}
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-[#0b1c30]">Account Details</h3>
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                  <Pencil size={13} /> Edit
                </Button>
              </div>

              {/* Personal info */}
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

              {/* Vehicle section */}
              <div className="mt-6 mb-1">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-500 flex items-center gap-1.5">
                  <Car size={13} /> Vehicle Details
                </p>
              </div>
              <InfoRow icon={Car}      label="Number Plate" value={profile?.vehicleNumber} />
              <InfoRow icon={Car}      label="Make (Brand)" value={profile?.vehicleMake} />
              <InfoRow icon={Car}      label="Model"        value={profile?.vehicleModel} />
              <InfoRow icon={Calendar} label="Year"         value={profile?.vehicleYear} />

              {/* Password row */}
              <div className="flex items-center gap-4 py-4">
                <div className="w-9 h-9 rounded-lg bg-yellow-50 flex items-center justify-center flex-shrink-0">
                  <Lock size={16} className="text-yellow-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">Password</p>
                  <p className="text-sm font-semibold tracking-widest text-slate-300">••••••••</p>
                </div>
                <p className="text-xs text-slate-400 italic">Click Edit to change</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfilePage;