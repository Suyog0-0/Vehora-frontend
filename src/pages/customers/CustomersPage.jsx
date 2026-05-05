import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Eye, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { ViewCustomerModal, CreateCustomerModal, EditCustomerModal } from './CustomerModals';

const CustomersPage = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'Admin';
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  const { data: customers, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/customers').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/customers', data),
    onSuccess: () => { qc.invalidateQueries(['customers']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/customers/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['customers']); setModal(null); },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/customers/${id}`),
    onSuccess: () => { setDeleteTarget(null); qc.invalidateQueries(['customers']); },
    onError: (e) => alert(e.response?.data?.message || `Delete failed (${e.response?.status})`),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (c) => { setServerError(''); setModal({ mode: 'edit', data: c }); };
  const closeModal = () => setModal(null);

  const filtered = customers?.filter((c) =>
    c.fullName.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.vehicleNumber.toLowerCase().includes(search.toLowerCase()) ||
    c.customerId.toLowerCase().includes(search.toLowerCase())
  );

  const defaultCustomers = filtered?.filter((c) => c.isDefault) ?? [];
  const regularCustomers = filtered?.filter((c) => !c.isDefault) ?? [];

  return (
    <div>
      <PageHeader
        title="Customer Management"
        subtitle="Register and manage customers"
        action={<Button onClick={openCreate}><Plus size={16} /> Add Customer</Button>}
      />

      <div className="mb-4">
        <Input
          placeholder="Search by name, phone, vehicle plate or customer ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="space-y-8">

          {/* Default Customers */}
          {defaultCustomers.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">System Accounts</p>
              <div className="grid grid-cols-1 gap-3">
                {defaultCustomers.map((c) => (
                  <div key={c.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-6 py-4 shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-base font-black text-blue-600">
                          {c.fullName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-bold text-[#0b1c30] text-sm">{c.fullName}</p>
                          <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">{c.customerId}</span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <ShieldCheck size={11} /> Protected
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{c.email} • {c.phone} • {c.vehicleNumber} {c.vehicleMake} {c.vehicleModel}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: c })}>
                      <Eye size={13} /> View
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regular Customers */}
          <div>
            {defaultCustomers.length > 0 && (
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Customers</p>
            )}
            {regularCustomers.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
                <EmptyState message="No customers found." />
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <tr>
                      {['Customer ID', 'Customer', 'Phone', 'Vehicle', 'Registered By', 'Actions'].map((h) => (
                        <th key={h} className="px-6 py-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {regularCustomers.length === 0
                      ? <tr><td colSpan={6}><EmptyState message="No customers found." /></td></tr>
                      : regularCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                              {c.customerId}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-[#0b1c30]">{c.fullName}</p>
                            <p className="text-xs text-slate-400">{c.email}</p>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-[#0b1c30]">{c.vehicleNumber}</p>
                            <p className="text-xs text-slate-400">{c.vehicleMake} {c.vehicleModel} ({c.vehicleYear})</p>
                          </td>
                          <td className="px-6 py-4"><Badge color="gray">{c.registeredBy}</Badge></td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <Button size="sm" variant="secondary" onClick={() => setModal({ mode: 'view', data: c })}>
                                <Eye size={13} /> View
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => openEdit(c)}>
                                <Pencil size={13} /> Edit
                              </Button>
                              {isAdmin && (
                                <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: c.id, name: c.fullName })}>
                                  <Trash2 size={13} /> Delete
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {modal?.mode === 'view' && <ViewCustomerModal customer={modal.data} onClose={closeModal} />}
      {modal?.mode === 'create' && (
        <CreateCustomerModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}
      {modal?.mode === 'edit' && (
        <EditCustomerModal
          customer={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          title="Delete Customer?"
          description={`Are you sure you want to remove "${deleteTarget.name}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default CustomersPage;