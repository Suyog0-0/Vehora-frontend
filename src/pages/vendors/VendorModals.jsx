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

export const ViewVendorModal = ({ vendor, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

      {/* Header */}
      <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#0b1c30]">{vendor.name}</h2>
          <p className="text-sm text-slate-400 mt-1">
            Vendor ID: <span className="font-mono font-bold text-indigo-600">{vendor.vendorId}</span>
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
              <p className="font-bold text-[#0b1c30] text-sm">{vendor.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email</p>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-indigo-500">mail</span>
              </div>
              <p className="font-bold text-[#0b1c30] text-sm break-all">{vendor.email}</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Contact Person</p>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="font-semibold text-[#0b1c30] text-sm">{vendor.contactPerson}</p>
              <p className="text-xs text-slate-400">Representative</p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-slate-50 rounded-lg px-4 py-3">
          <p className="text-xs text-slate-400 mb-1">Address</p>
          <p className="text-sm text-slate-700 font-medium">{vendor.address}</p>
        </div>

        {/* Default badge */}
        {vendor.isDefault && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '16px' }}>verified</span>
            <p className="text-sm text-indigo-700 font-medium">This is a system default vendor account.</p>
          </div>
        )}

        {/* Vendor Details Table */}
        <div className="overflow-hidden rounded-xl border border-slate-100">
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>storefront</span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Vendor Information</h3>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 w-40">Vendor ID</td>
                <td className="px-5 py-4">
                  <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                    {vendor.vendorId}
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Vendor Name</td>
                <td className="px-5 py-4 font-bold text-[#0b1c30]">{vendor.name}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Contact Person</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{vendor.contactPerson}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Phone</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{vendor.phone}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Email</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{vendor.email}</td>
              </tr>
              <tr className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Address</td>
                <td className="px-5 py-4 font-semibold text-[#0b1c30]">{vendor.address}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Activity Panel */}
        <div className="bg-[#0b1c30] rounded-xl p-6 text-white">
          <p className="font-bold mb-4">Vendor Activity</p>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
              <div>
                <p className="text-sm font-medium">Vendor Registered</p>
                <p className="text-xs text-slate-400">
                  {new Date(vendor.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
              <div>
                <p className="text-sm font-medium">Contact Representative</p>
                <p className="text-xs text-slate-400">{vendor.contactPerson}</p>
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