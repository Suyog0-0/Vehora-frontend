import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Package, Edit, Trash2, Eye, AlertCircle, DollarSign } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreatePartRequestModal, EditPartRequestModal, ViewPartRequestModal } from './PartRequestModals';

const PartRequestsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  // Fetch part requests
  const { data: partRequests, isLoading } = useQuery({
    queryKey: ['partRequests'],
    queryFn: async () => {
      try {
        const response = await api.get('/partrequests');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch part requests');
      }
    },
  });

  // Create part request mutation
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/partrequests', data),
    onSuccess: () => {
      qc.invalidateQueries(['partRequests']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while creating part request'),
  });

  // Update part request mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/partrequests/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries(['partRequests']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while updating part request'),
  });

  // Cancel part request mutation
  const cancelMutation = useMutation({
    mutationFn: (id) => api.delete(`/partrequests/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries(['partRequests']);
    },
    onError: (e) => alert(e.response?.data?.message || 'Failed to cancel part request'),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (partRequest) => { setServerError(''); setModal({ mode: 'edit', data: partRequest }); };
  const openView = (partRequest) => { setModal({ mode: 'view', data: partRequest }); };
  const closeModal = () => setModal(null);

  const filtered = partRequests?.filter((request) =>
    request.partName.toLowerCase().includes(search.toLowerCase()) ||
    request.category.toLowerCase().includes(search.toLowerCase()) ||
    request.manufacturer?.toLowerCase().includes(search.toLowerCase()) ||
    request.status.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const colors = {
      'Pending': 'yellow',
      'Approved': 'blue',
      'Ordered': 'purple',
      'Available': 'green',
      'Cancelled': 'red'
    };
    return <Badge color={colors[status] || 'gray'}>{status}</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Part Requests"
        subtitle="Request unavailable parts for your vehicle"
        action={<Button onClick={openCreate}><Plus size={16} /> Request Part</Button>}
      />

      <div className="mb-4">
        <Input
          placeholder="Search by part name, category, manufacturer, or status…"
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
                {['Part Details', 'Category', 'Quantity', 'Max Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No part requests found." /></td></tr>
                : filtered?.map((request) => (
                  <tr key={request.id} className="hover:bg-indigo-50/30 transition-colors">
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
                        <Button size="sm" variant="secondary" onClick={() => openView(request)}>
                          <Eye size={13} /> View
                        </Button>
                        {request.status === 'Pending' && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => openEdit(request)}>
                              <Edit size={13} /> Edit
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: request.id, name: request.partName })}>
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
        <CreatePartRequestModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'edit' && (
        <EditPartRequestModal
          partRequest={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'view' && (
        <ViewPartRequestModal
          partRequest={modal.data}
          onClose={closeModal}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Cancel Part Request?"
          description={`Are you sure you want to cancel your request for "${deleteTarget.name}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => cancelMutation.mutate(deleteTarget.id)}
          isPending={cancelMutation.isPending}
        />
      )}
    </div>
  );
};

export default PartRequestsPage;
