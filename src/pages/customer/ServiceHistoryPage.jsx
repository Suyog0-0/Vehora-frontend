import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, CheckCircle, Clock, Eye, Car, Wrench } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, Modal } from '../../components/ui';

const ServiceHistoryPage = () => {
  const [selectedService, setSelectedService] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const { data: services, isLoading, error } = useQuery({
    queryKey: ['customerServiceHistory'],
    queryFn: async () => {
      const response = await api.get('/customerservicehistory');
      return response.data.data;
    },
  });

  const { data: stats } = useQuery({
    queryKey: ['customerServiceStats'],
    queryFn: async () => {
      const response = await api.get('/customerservicehistory/stats');
      return response.data.data;
    },
  });

  const handleViewDetails = async (appointmentId) => {
    try {
      const response = await api.get(`/customerservicehistory/${appointmentId}`);
      setSelectedService(response.data.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to fetch service details:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'confirmed':
      case 'approved':
        return 'blue';
      case 'scheduled':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <CheckCircle size={16} />;
      case 'confirmed':
      case 'approved':
        return <Clock size={16} />;
      default:
        return <Calendar size={16} />;
    }
  };

  if (isLoading) return <Spinner />;
  
  if (error) {
    return (
      <div className="bg-white p-8 rounded-xl border border-slate-100 text-center">
        <Wrench size={48} className="mx-auto text-slate-300 mb-4" />
        <p className="text-slate-500">Failed to load service history</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Service History"
        subtitle="View your approved service appointments and maintenance records"
      />

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Services</p>
                <p className="text-2xl font-bold text-[#0b1c30]">{stats.totalServices}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Wrench size={24} className="text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Completed</p>
                <p className="text-2xl font-bold text-[#0b1c30]">{stats.completedServices}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Confirmed</p>
                <p className="text-2xl font-bold text-[#0b1c30]">{stats.confirmedServices}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock size={24} className="text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Completion Rate</p>
                <p className="text-2xl font-bold text-[#0b1c30]">{stats.completionRate}%</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Calendar size={24} className="text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {!services || services.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-100 text-center">
          <Wrench size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">No service history available</p>
          <p className="text-sm text-slate-400 mt-2">Your approved service appointments will appear here</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-[#0b1c30]">Service Appointments</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Appointment ID</th>
                  <th className="px-6 py-4">Scheduled Date</th>
                  <th className="px-6 py-4">Service Type</th>
                  <th className="px-6 py-4">Vehicle Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((service) => (
                  <tr key={service.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#0b1c30]">#{service.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-slate-400" />
                        {new Date(service.scheduledDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Wrench size={16} className="text-slate-400" />
                        <span className="font-medium">{service.serviceType}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400" />
                        <span className="text-sm text-slate-600">{service.vehicleDetails}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge color={getStatusColor(service.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(service.status)}
                          {service.status}
                        </div>
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewDetails(service.id)}
                        className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Service Detail Modal */}
      {showDetailModal && selectedService && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={`Service Appointment #${selectedService.id} Details`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Service Header */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-sm font-medium text-slate-600">Customer Information</p>
                <p className="font-semibold text-[#0b1c30]">{selectedService.customerName}</p>
                <p className="text-sm text-slate-500">{selectedService.customerPhone}</p>
                <p className="text-sm text-slate-500">{selectedService.vehicleNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-600">Appointment Details</p>
                <p className="text-sm text-slate-500">Scheduled: {new Date(selectedService.scheduledDate).toLocaleDateString()}</p>
                <p className="text-sm text-slate-500">Created: {new Date(selectedService.createdAt).toLocaleDateString()}</p>
                <Badge color={getStatusColor(selectedService.status)} className="mt-2">
                  <div className="flex items-center gap-1">
                    {getStatusIcon(selectedService.status)}
                    {selectedService.status}
                  </div>
                </Badge>
              </div>
            </div>

            {/* Vehicle Information */}
            <div>
              <h4 className="font-semibold text-[#0b1c30] mb-4">Vehicle Information</h4>
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-600">Make & Model</p>
                  <p className="font-medium">{selectedService.vehicleMake} {selectedService.vehicleModel}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Year</p>
                  <p className="font-medium">{selectedService.vehicleYear}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-slate-600">Additional Details</p>
                  <p className="font-medium">{selectedService.vehicleDetails}</p>
                </div>
              </div>
            </div>

            {/* Service Information */}
            <div>
              <h4 className="font-semibold text-[#0b1c30] mb-4">Service Information</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Wrench size={20} className="text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Service Type</p>
                    <p className="font-medium">{selectedService.serviceType}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Calendar size={20} className="text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Scheduled Date</p>
                    <p className="font-medium">{new Date(selectedService.scheduledDate).toLocaleDateString()} at {new Date(selectedService.scheduledDate).toLocaleTimeString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock size={20} className="text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Last Updated</p>
                    <p className="font-medium">{new Date(selectedService.updatedAt).toLocaleDateString()} at {new Date(selectedService.updatedAt).toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            {selectedService.notes && (
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-600 mb-2">Service Notes:</p>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">{selectedService.notes}</p>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ServiceHistoryPage;
