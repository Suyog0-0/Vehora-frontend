import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, CheckCircle, XCircle, User, Eye, ThumbsUp, AlertCircle } from 'lucide-react';
import api from '../../../api/axios';
import { PageHeader, Button, Input, Badge, EmptyState, Spinner } from '../../../components/ui';

const ReviewsManagementPage = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [serverError, setServerError] = useState('');

  const openCreate = () => { setServerError(''); setModal({ mode: 'create' }); };
  const openEdit = (review) => { setServerError(''); setModal({ mode: 'edit', data: review }); };
  const openView = (review) => { setServerError(''); setModal({ mode: 'view', data: review }); };
  const closeModal = () => setModal(null);

  // Fetch all service reviews for admin
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['adminReviews'],
    queryFn: async () => {
      try {
        const response = await api.get('/AdminServiceReviews');
        return response.data?.data || [];
      } catch (error) {
        console.error('Failed to fetch reviews:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
      }
    },
  });

  // Update review status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, isApproved }) => api.put(`/AdminServiceReviews/${id}/status`, { isApproved }),
    onSuccess: () => {
      qc.invalidateQueries(['adminReviews']);
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast('Review status updated successfully', 'success');
      }
    },
    onError: (error) => {
      if (typeof window !== 'undefined' && window.showToast) {
        window.showToast(error.response?.data?.message || 'Failed to update status', 'error');
      }
    },
  });

  const filtered = reviews?.filter((review) => {
    const matchesSearch = 
      review.title?.toLowerCase().includes(search.toLowerCase()) ||
      review.reviewText?.toLowerCase().includes(search.toLowerCase()) ||
      review.serviceType?.toLowerCase().includes(search.toLowerCase()) ||
      review.customerName?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'approved' && review.isApproved) ||
      (statusFilter === 'pending' && !review.isApproved);
    
    return matchesSearch && matchesStatus;
  });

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
      <Badge color="green">
        <CheckCircle size={12} className="mr-1" />
        Approved
      </Badge> : 
      <Badge color="yellow">
        <AlertCircle size={12} className="mr-1" />
        Pending Approval
      </Badge>;
  };

  const handleStatusUpdate = (id, isApproved) => {
    updateStatusMutation.mutate({ id, isApproved });
  };

  return (
    <div>
      <PageHeader
        title="Customer Service Reviews"
        subtitle="Manage and approve customer service reviews"
      />

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search by title, content, service, or customer..."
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
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
          </select>
          <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
        </div>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="space-y-4">
          {filtered?.length === 0
            ? <EmptyState message="No reviews found." />
            : filtered?.map((review) => (
              <div key={review.id} className="bg-white rounded-xl border border-slate-100 p-6 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {/* Customer Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <User size={20} className="text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#0b1c30]">{review.customerName}</p>
                        <p className="text-sm text-slate-400">{review.customerEmail}</p>
                      </div>
                    </div>
                    
                    {/* Rating and Status */}
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center">
                        {renderStars(review.rating)}
                        <span className="ml-2 text-sm font-medium text-slate-600">({review.rating}/5)</span>
                      </div>
                      {modal?.mode === 'view' && (
                        <ViewReviewModal review={modal.data} onClose={closeModal} />
                      )}
                      {getStatusBadge(review.isApproved)}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-[#0b1c30] mb-1">{review.title}</h3>
                    {review.serviceType && (
                      <p className="text-sm text-slate-500 mb-2">Service: {review.serviceType}</p>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex gap-2">
                    {/* Removed View button per user request */}
                    {!review.isApproved && (
                      <>
                        <Button 
                          size="sm" 
                          variant="secondary"
                          onClick={() => handleStatusUpdate(review.id, true)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <CheckCircle size={13} /> Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="danger"
                          onClick={() => handleStatusUpdate(review.id, false)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <XCircle size={13} /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                
                <p className="text-slate-600 mb-3 line-clamp-3">{review.reviewText}</p>
                
                {review.wouldRecommend && (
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
    </div>
  );
};

export default ReviewsManagementPage;
