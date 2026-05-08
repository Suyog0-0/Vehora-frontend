import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, MapPin, Car, Lock,
  Calendar, Pencil, X, Check, Camera,
} from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Spinner, Button, Field, Input, ErrorMsg } from '../../components/ui';

// ─── Info Row ────────────────────────────────
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0">
    <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
      <Icon size={16} className="text-indigo-500" />
    </div>
    <div className="flex-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
        {label}
      </p>
      <p className="text-sm font-semibold text-[#0b1c30]">{value || '—'}</p>
    </div>
  </div>
);

// ─── Edit Form ────────────────────────────────
const EditForm = ({ profile, onCancel, onSuccess }) => {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    address: profile.address,
    vehicleNumber: profile.vehicleNumber,
    vehicleMake: profile.vehicleMake,
    vehicleModel: profile.vehicleModel,
    vehicleYear: profile.vehicleYear,
    currentPassword: '',
    newPassword: '',
  });

  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: (data) => api.put('/profile/customer', data),
    onSuccess: () => onSuccess(),
    onError: (e) => setServerError(e.response?.data?.message || 'Update failed.'),
  });

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');

    mutation.mutate({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      vehicleNumber: form.vehicleNumber,
      vehicleMake: form.vehicleMake,
      vehicleModel: form.vehicleModel,
      vehicleYear: Number(form.vehicleYear),
      currentPassword: form.currentPassword || null,
      newPassword: form.newPassword || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {serverError && <ErrorMsg message={serverError} />}

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-3 flex items-center gap-1.5">
          <User size={13} /> Personal Information
        </p>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name">
            <Input value={form.fullName} onChange={set('fullName')} required />
          </Field>

          <Field label="Phone">
            <Input value={form.phone} onChange={set('phone')} required />
          </Field>

          <Field label="Email" className="col-span-2">
            <Input value={form.email} onChange={set('email')} required />
          </Field>

          <Field label="Address" className="col-span-2">
            <Input value={form.address} onChange={set('address')} required />
          </Field>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>
          <X size={15} /> Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          <Check size={15} /> Save Changes
        </Button>
      </div>
    </form>
  );
};

// ─── MAIN PAGE ────────────────────────────────
const CustomerProfilePage = () => {
  const [editing, setEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef();
  const qc = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
  });

  const pictureMutation = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append('profilePicture', file);
      return api.put('/profile/customer/picture', fd);
    },
    onSuccess: () => {
      qc.invalidateQueries(['customerProfile']);
    },
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);

    pictureMutation.mutate(file);
  };

  if (isLoading) return <Spinner />;

  const avatarSrc = avatarPreview || profile?.profilePictureUrl;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="My Profile" subtitle="Manage your account" />

      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">

        <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-400" />

        <div className="px-8 pb-6">
          <div className="relative -mt-10">
            <div className="w-20 h-20 rounded-xl overflow-hidden border-4 border-white bg-white">
              {avatarSrc ? (
                <img src={avatarSrc} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold">
                  {profile?.fullName?.charAt(0)}
                </span>
              )}
            </div>

            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-lg text-white"
            >
              <Camera size={14} />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={handleAvatarChange}
            />
          </div>

          <h2 className="text-xl font-bold mt-4">{profile?.fullName}</h2>
          <p className="text-sm text-slate-500">{profile?.email}</p>
        </div>

        <div className="px-8 py-6">
          {editing ? (
            <EditForm
              profile={profile}
              onCancel={() => setEditing(false)}
              onSuccess={() => setEditing(false)}
            />
          ) : (
            <>
              <div className="flex justify-between mb-4">
                <h3 className="font-bold">Account Details</h3>
                <Button onClick={() => setEditing(true)} size="sm">
                  <Pencil size={14} /> Edit
                </Button>
              </div>

              <InfoRow icon={User} label="Full Name" value={profile?.fullName} />
              <InfoRow icon={Mail} label="Email" value={profile?.email} />
              <InfoRow icon={Phone} label="Phone" value={profile?.phone} />
              <InfoRow icon={MapPin} label="Address" value={profile?.address} />
              <InfoRow icon={Car} label="Vehicle" value={profile?.vehicleNumber} />
              <InfoRow icon={Calendar} label="Year" value={profile?.vehicleYear} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfilePage;