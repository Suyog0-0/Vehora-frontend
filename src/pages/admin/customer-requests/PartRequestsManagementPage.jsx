import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package, Edit, Eye, CheckCircle, XCircle, Clock, AlertCircle, User } from 'lucide-react';
import api from '../../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner } from '../../../components/ui';

const PartRequestsManagementPage = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch all part requests for admin
  const { data: partRequests, isLoading } = useQuery({
    queryKey: ['adminPartRequests'],
    queryFn: async () => {
      try {
        const response = await api.get('/AdminPartRequests');
        return response.data?.data || [];
      } catch (error) {
        console.error('Failed to fetch part requests:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch part requests');
      }
    },
  });

  // Update part request status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/AdminPartRequests/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['adminPartRequests']);
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast('Part request status updated successfully', 'success');
      }
    },
    onError: (error) => {
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast(error.response?.data?.message || 'Failed to update status', 'error');
      }
    },
  });

  const filtered = partRequests?.filter((request) => {
    const matchesSearch = 
      request.partName?.toLowerCase().includes(search.toLowerCase()) ||
      request.category?.toLowerCase().includes(search.toLowerCase()) ||
      request.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      request.vehicleCompatibility?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const colors = {
      'Pending': 'yellow',
      'Approved': 'blue',
      'Ordered': 'purple',
      'Available': 'green',
      'Cancelled': 'red'
    };
    const icons = {
      'Pending': <Clock size={12} className="mr-1" />,
      'Approved': <CheckCircle size={12} className="mr-1" />,
      'Ordered': <Package size={12} className="mr-1" />,
      'Available': <CheckCircle size={12} className="mr-1" />,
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
        title="Customer Part Requests"
        subtitle="Manage and respond to customer part requests"
      />

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search by part name, customer, or vehicle..."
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
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Ordered">Ordered</option>
            <option value="Available">Available</option>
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
                {['Customer', 'Part Details', 'Category', 'Quantity', 'Max Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={7}><EmptyState message="No part requests found." /></td></tr>
                : filtered?.map((request) => (
                  <tr key={request.id} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                          <User size={16} className="text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-[#0b1c30]">{request.customerName}</p>
                          <p className="text-xs text-slate-400">{request.customerEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <Package size={20} className="text-indigo-500 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#0b1c30]">{request.partName}</p>
                          {request.manufacturer && (
                            <p className="text-xs text-slate-400">Manufacturer: {request.manufacturer}</p>
                          )}
                          {request.partNumber && (
                            <p className="text-xs text-slate-400">Part #: {request.partNumber}</p>
                          )}
                          <p className="text-xs text-slate-400 mt-1">{request.vehicleCompatibility}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge color="gray">{request.category}</Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{request.quantityRequested}</td>
                    <td className="px-6 py-4">
                      {request.maxPrice ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-medium text-slate-400">Rs.</span>
                          <span className="text-slate-600 font-medium">
                            {Number(request.maxPrice).toLocaleString('en-NP', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-sm">No limit</span>
                      )}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(request.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {/* Removed View button per user request */}
                        {request.status === 'Pending' && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleStatusUpdate(request.id, 'Approved')}
                            disabled={updateStatusMutation.isPending}
                          >
                            <CheckCircle size={13} /> Approve
                          </Button>
                        )}
                        {request.status === 'Pending' && (
                          <Button 
                            size="sm" 
                            variant="danger"
                            onClick={() => handleStatusUpdate(request.id, 'Cancelled')}
                            disabled={updateStatusMutation.isPending}
                          >
                            <XCircle size={13} /> Cancel
                          </Button>
                        )}
                        {request.status === 'Approved' && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleStatusUpdate(request.id, 'Ordered')}
                            disabled={updateStatusMutation.isPending}
                          >
                            <Package size={13} /> Mark Ordered
                          </Button>
                        )}
                        {request.status === 'Ordered' && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleStatusUpdate(request.id, 'Available')}
                            disabled={updateStatusMutation.isPending}
                            title="Marks as available and adds to inventory"
                          >
                            <CheckCircle size={13} /> Mark Available & Add to Inventory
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

export default PartRequestsManagementPage;