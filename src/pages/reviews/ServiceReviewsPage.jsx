import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Star, Edit, Trash2, Eye, ThumbsUp, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner, DeleteModal } from '../../components/ui';
import { CreateReviewModal, EditReviewModal, ViewReviewModal } from './ReviewModals';

const ServiceReviewsPage = () => {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  // Fetch reviews
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: async () => {
      try {
        const response = await api.get('/servicereviews');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
      }
    },
  });

  // Create review mutation
  const createMutation = useMutation({
    mutationFn: (data) => api.post('/servicereviews', data),
    onSuccess: () => {
      qc.invalidateQueries(['reviews']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while creating review'),
  });

  // Update review mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/servicereviews/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries(['reviews']);
      setModal(null);
    },
    onError: (e) => setServerError(e.response?.data?.message || 'Error occurred while updating review'),
  });

  // Delete review mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/servicereviews/${id}`),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries(['reviews']);
    },
    onError: (e) => alert(e.response?.data?.message || 'Failed to delete review'),
  });

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (review) => { setServerError(''); setModal({ mode: 'edit', data: review }); };
  const openView = (review) => { setModal({ mode: 'view', data: review }); };
  const closeModal = () => setModal(null);

  const filtered = reviews?.filter((review) =>
    review.title.toLowerCase().includes(search.toLowerCase()) ||
    review.reviewText.toLowerCase().includes(search.toLowerCase()) ||
    review.serviceType?.toLowerCase().includes(search.toLowerCase())
  );

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
      />
    ));
  };

  const getStatusBadge = (isApproved) => {
    return isApproved ? 
      <Badge color="green">Approved</Badge> : 
      <Badge color="yellow">Pending Approval</Badge>;
  };

  return (
    <div>
      <PageHeader
        title="Service Reviews"
        subtitle="Share your experience with our services"
        action={<Button onClick={openCreate}><Plus size={16} /> Write Review</Button>}
      />

      <div className="mb-4">
        <Input
          placeholder="Search by title, content, or service type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="space-y-4">
          {filtered?.length === 0
            ? <EmptyState message="No reviews found." />
            : filtered?.map((review) => (
              <div key={review.id} className="bg-white rounded-xl border border-slate-100 p-6 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center">
                        {renderStars(review.rating)}
                        <span className="ml-2 text-sm font-medium text-slate-600">({review.rating}/5)</span>
                      </div>
                      {getStatusBadge(review.isApproved)}
                    </div>
                    <h3 className="text-lg font-semibold text-[#0b1c30] mb-1">{review.title}</h3>
                    {review.serviceType && (
                      <p className="text-sm text-slate-500 mb-2">Service: {review.serviceType}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openView(review)}>
                      <Eye size={13} /> View
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(review)}>
                      <Edit size={13} /> Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget({ id: review.id, title: review.title })}>
                      <Trash2 size={13} /> Delete
                    </Button>
                  </div>
                </div>
                
                <p className="text-slate-600 mb-3 line-clamp-3">{review.reviewText}</p>
                
                {review.wouldRecommend && review.rating >= 3 && (
                  <div className="flex items-center gap-2 text-green-600 mb-3">
                    <ThumbsUp size={16} />
                    <span className="text-sm font-medium">Would recommend</span>
                  </div>
                )}
                
                <p className="text-xs text-slate-400">
                  Posted: {new Date(review.createdAt).toLocaleDateString()}
                  {review.updatedAt !== review.createdAt && (
                    <span> • Updated: {new Date(review.updatedAt).toLocaleDateString()}</span>
                  )}
                </p>
              </div>
            ))}
        </div>
      )}

      {/* Modals */}
      {modal?.mode === 'create' && (
        <CreateReviewModal
          onClose={closeModal}
          onSubmit={(data) => createMutation.mutate(data)}
          isPending={createMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'edit' && (
        <EditReviewModal
          review={modal.data}
          onClose={closeModal}
          onSubmit={(data) => updateMutation.mutate({ id: modal.data.id, data })}
          isPending={updateMutation.isPending}
          serverError={serverError}
        />
      )}

      {modal?.mode === 'view' && (
        <ViewReviewModal
          review={modal.data}
          onClose={closeModal}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Review?"
          description={`Are you sure you want to delete your review "${deleteTarget.title}"? This action cannot be undone.`}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default ServiceReviewsPage;