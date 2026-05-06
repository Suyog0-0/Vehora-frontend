import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Calendar, Clock, Edit, Trash2, Eye, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreateAppointmentModal, EditAppointmentModal, ViewAppointmentModal } from './AppointmentModals';

const AppointmentsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  // Fetch appointments
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['appointments'],
    queryFn: async () => {
      try {
        const response = await api.get('/serviceappointments');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch appointments');
      }
    },
  });

  // Create appointment mutation
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/serviceappointments', data),
    onSuccess: () => {
      qc.invalidateQueries(['appointments']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while creating appointment'),
  });

  // Update appointment mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/serviceappointments/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries(['appointments']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while updating appointment'),
  });

  // Cancel appointment mutation
  const cancelMutation = useMutation({
    mutationFn: (id) => api.delete(`/serviceappointments/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries(['appointments']);
    },
    onError: (e) => alert(e.response?.data?.message || 'Failed to cancel appointment'),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (appointment) => { setServerError(''); setModal({ mode: 'edit', data: appointment }); };
  const openView = (appointment) => { setModal({ mode: 'view', data: appointment }); };
  const closeModal = () => setModal(null);

  const filtered = appointments?.filter((appointment) =>
    appointment.serviceType.toLowerCase().includes(search.toLowerCase()) ||
    appointment.vehicleDetails.toLowerCase().includes(search.toLowerCase()) ||
    appointment.status.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const colors = {
      'Scheduled': 'blue',
      'Confirmed': 'green',
      'Completed': 'green',
      'Cancelled': 'red',
      'In Progress': 'yellow'
    };
    return <Badge color={colors[status] || 'gray'}>{status}</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Service Appointments"
        subtitle="Manage your vehicle service appointments"
        action={<Button onClick={openCreate}><Plus size={16} /> Book Appointment</Button>}
      />

      <div className="mb-4">
        <Input
          placeholder="Search by service type, vehicle, or status…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Date & Time', 'Service Type', 'Vehicle', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={5}><EmptyState message="No appointments found." /></td></tr>
                : filtered?.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-slate-400" />
                        <div>
                          <p className="font-medium text-[#0b1c30]">
                            {new Date(appointment.scheduledDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-slate-400">
                            {new Date(appointment.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#0b1c30]">{appointment.serviceType}</p>
                      {appointment.notes && (
                        <p className="text-xs text-slate-400 truncate max-w-xs">{appointment.notes}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{appointment.vehicleDetails}</td>
                    <td className="px-6 py-4">{getStatusBadge(appointment.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => openView(appointment)}>
                          <Eye size={13} /> View
                        </Button>
                        {(appointment.status === 'Scheduled' || appointment.status === 'Confirmed') && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => openEdit(appointment)} disabled={appointment.status === 'Confirmed'}>
                              <Edit size={13} /> Edit
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: appointment.id, date: appointment.scheduledDate })}>
                              <Trash2 size={13} /> Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {modal?.mode === 'create' && (
        <CreateAppointmentModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'edit' && (
        <EditAppointmentModal
          appointment={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'view' && (
        <ViewAppointmentModal
          appointment={modal.data}
          onClose={closeModal}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Cancel Appointment?"
          description={`Are you sure you want to cancel your appointment on ${new Date(deleteTarget.date).toLocaleDateString()}? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => cancelMutation.mutate(deleteTarget.id)}
          isPending={cancelMutation.isPending}
        />
      )}
    </div>
  );
};

export default AppointmentsPage;
