import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal, Button, Field, Input, Select, Badge, ErrorMsg } from '../../components/ui';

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

const StaffForm = ({ id, defaultValues, schema, onSubmit, serverError, isEdit, lockedRole }) => {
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
        {!lockedRole && (
          <Field label="Role" error={errors.role?.message}>
            <Select {...register('role')}>
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </Select>
          </Field>
        )}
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

// ─── Role Picker Modal ────────────────────────────────────────────────────────

export const RolePickerModal = ({ onClose, onPick }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl p-8">
      <h2 className="text-xl font-bold text-[#0b1c30] mb-1">Add Staff Member</h2>
      <p className="text-sm text-slate-400 mb-6">What type of account do you want to create?</p>
      <div className="space-y-3">
        <button
          onClick={() => onPick('Staff')}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-xl border-2 border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-200 transition-colors">
            <span className="material-symbols-outlined text-indigo-600" style={{ fontSize: '20px' }}>badge</span>
          </div>
          <div>
            <p className="font-bold text-[#0b1c30] text-sm">Staff</p>
            <p className="text-xs text-slate-400">Can manage inventory and customers</p>
          </div>
        </button>
        <button
          onClick={() => onPick('Admin')}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-xl border-2 border-slate-100 hover:border-violet-300 hover:bg-violet-50/50 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0 group-hover:bg-violet-200 transition-colors">
            <span className="material-symbols-outlined text-violet-600" style={{ fontSize: '20px' }}>shield_person</span>
          </div>
          <div>
            <p className="font-bold text-[#0b1c30] text-sm">Admin</p>
            <p className="text-xs text-slate-400">Full access to all features and settings</p>
          </div>
        </button>
      </div>
      <button
        onClick={onClose}
        className="w-full mt-4 py-2.5 text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
      >
        Cancel
      </button>
    </div>
  </div>
);

// ─── View Staff Modal ─────────────────────────────────────────────────────────

export const ViewStaffModal = ({ staff, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#0b1c30]">{staff.fullName}</h2>
          <p className="text-sm text-slate-400 mt-1">
            Staff ID:{' '}
            <span className="font-mono font-bold text-indigo-600">{staff.staffId}</span>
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

        {/* Top Info Grid */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Phone</p>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-500">call</span>
              </div>
              <p className="font-bold text-[#0b1c30] text-sm">{staff.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Role</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge color={staff.role === 'Admin' ? 'violet' : 'gray'}>{staff.role}</Badge>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Status</p>
            <div className={`p-3 rounded-xl flex items-center gap-2 ${staff.isActive ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
              <span className={`material-symbols-outlined ${staff.isActive ? 'text-emerald-500' : 'text-red-500'}`} style={{ fontSize: '18px' }}>
                {staff.isActive ? 'check_circle' : 'cancel'}
              </span>
              <span className={`text-sm font-semibold ${staff.isActive ? 'text-emerald-700' : 'text-red-700'}`}>
                {staff.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="bg-slate-50 rounded-lg px-4 py-3">
          <p className="text-xs text-slate-400 mb-1">Email Address</p>
          <p className="text-sm text-slate-700 font-medium">{staff.email}</p>
        </div>

        {/* Default badge */}
        {staff.isDefault && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>verified</span>
            <p className="text-sm text-indigo-700 font-medium">This is a system default staff account and cannot be modified.</p>
          </div>
        )}

        {/* Details Table */}
        <div className="overflow-hidden rounded-xl border border-slate-100">
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>badge</span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Account Details</h3>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 w-40">Staff ID</td>
                <td className="px-5 py-4">
                  <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                    {staff.staffId}
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Full Name</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{staff.fullName}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Role</td>
                <td className="px-5 py-4">
                  <Badge color={staff.role === 'Admin' ? 'violet' : 'gray'}>{staff.role}</Badge>
                </td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Account Status</td>
                <td className="px-5 py-4">
                  <Badge color={staff.isActive ? 'green' : 'red'}>
                    {staff.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
              </tr>
            </tbody>
          </table>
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

// ─── Create / Edit Modals ─────────────────────────────────────────────────────

export const CreateStaffModal = ({ onClose, onSubmit, isPending, serverError, lockedRole }) => (
  <Modal
    title={lockedRole === 'Admin' ? 'Add Admin' : 'Add Staff Member'}
    subtitle={lockedRole === 'Admin' ? 'Create a new admin account.' : 'Create a new staff account.'}
    onClose={onClose}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="staff-form" disabled={isPending}>
          {isPending ? 'Saving…' : lockedRole === 'Admin' ? 'Create Admin' : 'Create Staff'}
        </Button>
      </>
    }
  >
    <StaffForm
      id="staff-form"
      schema={createSchema}
      defaultValues={{ role: lockedRole ?? 'Staff' }}
      isEdit={false}
      lockedRole={lockedRole}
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