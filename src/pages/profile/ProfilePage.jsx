import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Mail, Phone, Shield, Calendar, Pencil, X, Check, Lock } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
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

// ─── Edit Form ────────────────────────────────────────────────────────────────
const EditForm = ({ profile, onCancel, onSuccess }) => {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    currentPassword: '',
    newPassword: '',
  });
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: (data) => api.put('/profile', data),
    onSuccess: (_, variables) => { onSuccess(variables.email); },
    onError: (e) => setServerError(e.response?.data?.message || 'Update failed.'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');
    mutation.mutate({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      currentPassword: form.currentPassword || null,
      newPassword: form.newPassword || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {serverError && <ErrorMsg message={serverError} />}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Full Name">
          <Input
            value={form.fullName}
            onChange={e => setForm({ ...form, fullName: e.target.value })}
            placeholder="Full Name"
            required
          />
        </Field>
        <Field label="Phone">
          <Input
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone"
            required
          />
        </Field>
        <Field label="Email" className="col-span-2">
          <Input
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            required
          />
        </Field>
      </div>

      {/* Password change section */}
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
              <Input
                type="password"
                value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                placeholder="Current password"
              />
            </Field>
            <Field label="New Password">
              <Input
                type="password"
                value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                placeholder="New password"
              />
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
const ProfilePage = () => {
  const [editing, setEditing] = useState(false);
  const { login, logout, user, token } = useAuthStore();
  const qc = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get('/profile').then(r => r.data),
  });

  // Admin and default admin cannot edit their profile
  const isAdmin = profile?.role === 'Admin';
  const isDefault = profile?.isDefault === true;
  const canEdit = !isAdmin && !isDefault;

  const roleColor = profile?.role === 'Admin'
    ? 'bg-indigo-100 text-indigo-700'
    : 'bg-emerald-100 text-emerald-700';

  const handleSuccess = (updatedEmail) => {
    const emailChanged = updatedEmail?.trim().toLowerCase() !== profile.email?.trim().toLowerCase();

    if (emailChanged) {
      qc.clear();
      logout();
      window.location.replace('/login?reauth=email-changed');
      return;
    }

    qc.invalidateQueries(['profile']);
    api.get('/profile').then(r => {
      login(token, {
        ...user,
        fullName: r.data.fullName,
        email: r.data.email,
      });
    });
    setEditing(false);
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="My Profile"
        subtitle="View and manage your account details"
      />

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] overflow-hidden">

        {/* Header Banner */}
        <div className="h-24 bg-gradient-to-r from-indigo-600 to-indigo-400" />

        {/* Avatar + Name */}
        <div className="px-8 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-6">
            <div className="w-20 h-20 rounded-xl bg-white border-4 border-white shadow-lg flex items-center justify-center">
              <span className="text-3xl font-black text-indigo-600">
                {profile?.fullName?.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${roleColor}`}>
              {profile?.role}
            </span>
          </div>

          <h2 className="text-xl font-black text-[#0b1c30]">{profile?.fullName}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{profile?.email}</p>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-100 mx-8" />

        {/* Info or Edit Form */}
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

                {canEdit ? (
                  <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                    <Pencil size={13} /> Edit
                  </Button>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                    <Lock size={12} className="text-slate-400" />
                    <span className="text-xs font-semibold text-slate-400">
                      {isDefault ? "Default profile is read-only" : "Admin profile is read-only"}
                    </span>
                  </div>
                )}
              </div>

              <InfoRow icon={User} label="Full Name" value={profile?.fullName} />
              <InfoRow icon={Mail} label="Email Address" value={profile?.email} />
              <InfoRow icon={Phone} label="Phone Number" value={profile?.phone} />
              <InfoRow icon={Shield} label="Role" value={profile?.role} />
              <InfoRow
                icon={Calendar}
                label="Member Since"
                value={new Date(profile?.createdAt).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              />

              {!canEdit && (
                <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl px-5 py-4 flex items-center gap-3">
                  <Lock size={16} className="text-amber-500 flex-shrink-0" />
                  <p className="text-sm text-amber-700 font-medium">
                    {isDefault 
                      ? "This is a default system profile. It cannot be edited for security reasons." 
                      : "Admin profile details can only be changed by a system administrator directly in the database."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
