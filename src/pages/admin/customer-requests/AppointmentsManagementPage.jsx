import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, CheckCircle, XCircle, User, Eye, Edit } from 'lucide-react';
import api from '../../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner } from '../../../components/ui';

const AppointmentsManagementPage = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch all service appointments for admin
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['adminAppointments'],
    queryFn: async () => {
      try {
        const response = await api.get('/AdminServiceAppointments');
        return response.data?.data || [];
      } catch (error) {
        console.error('Failed to fetch appointments:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch appointments');
      }
    },
  });

  // Update appointment status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/AdminServiceAppointments/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['adminAppointments']);
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast('Appointment status updated successfully', 'success');
      }
    },
    onError: (error) => {
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast(error.response?.data?.message || 'Failed to update status', 'error');
      }
    },
  });

  const filtered = appointments?.filter((appointment) => {
    const matchesSearch = 
      appointment.serviceType?.toLowerCase().includes(search.toLowerCase()) ||
      appointment.vehicleDetails?.toLowerCase().includes(search.toLowerCase()) ||
      appointment.customerName?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || appointment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const colors = {
      'Scheduled': 'blue',
      'Confirmed': 'green',
      'In Progress': 'yellow',
      'Completed': 'green',
      'Cancelled': 'red'
    };
    const icons = {
      'Scheduled': <Calendar size={12} className="mr-1" />,
      'Confirmed': <CheckCircle size={12} className="mr-1" />,
      'In Progress': <Clock size={12} className="mr-1" />,
      'Completed': <CheckCircle size={12} className="mr-1" />,
      'Cancelled': <XCircle size={12} className="mr-1" />
    };
    
    return (
      <Badge color={colors[status] || 'gray'}>
        {icons[status]}
        {status}
      </Badge>
    );
  };

  const handleStatusUpdate = (id, newStatus) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  return (
    <div>
      <PageHeader
        title="Customer Service Appointments"
        subtitle="Manage and confirm customer service appointments"
      />

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search by service type, vehicle, or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none bg-slate-100 border-none rounded-lg px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all pr-10"
          >
            <option value="all">All Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
        </div>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                {['Customer', 'Date & Time', 'Service Type', 'Vehicle', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No appointments found." /></td></tr>
                : filtered?.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                          <User size={16} className="text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-[#0b1c30]">{appointment.customerName}</p>
                          <p className="text-xs text-slate-400">{appointment.customerEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-slate-400" />
                        <div>
                          <p className="font-medium text-[#0b1c30]">
                            {appointment.scheduledDate ? new Date(appointment.scheduledDate).toLocaleDateString() : 'N/A'}
                          </p>
                          <p className="text-xs text-slate-400">
                            {appointment.scheduledDate ? new Date(appointment.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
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
                        {/* Removed View button per user request */}
                        {appointment.status === 'Scheduled' && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleStatusUpdate(appointment.id, 'Confirmed')}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle size={13} /> Confirm
                          </Button>
                        )}
                        {appointment.status === 'Confirmed' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="secondary"
                              onClick={() => handleStatusUpdate(appointment.id, 'In Progress')}
                              disabled={updateStatusMutation.isPending}
                            >
                              <Clock size={13} /> Start
                            </Button>
                            <Button 
                              size="sm" 
                              variant="danger"
                              onClick={() => handleStatusUpdate(appointment.id, 'Cancelled')}
                              disabled={updateStatusMutation.isPending}
                            >
                              <XCircle size={13} /> Cancel
                            </Button>
                          </>
                        )}
                        {appointment.status === 'In Progress' && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleStatusUpdate(appointment.id, 'Completed')}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle size={13} /> Complete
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
  );
};

export default AppointmentsManagementPage;
