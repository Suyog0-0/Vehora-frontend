import { useState } from 'react';
import { X, Star, ThumbsUp, FileText, AlertCircle } from 'lucide-react';
import { Modal, Button, Input, Textarea } from '../../components/ui';

const serviceTypes = [
  'General Service',
  'Oil Change',
  'Brake Service',
  'Tire Service',
  'Engine Diagnostic',
  'Transmission Service',
  'Air Conditioning',
  'Electrical Service',
  'Body Work',
  'Other'
];

// Star Rating Component
const StarRating = ({ rating, onChange, interactive = false }) => {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => interactive && onChange(i + 1)}
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
          disabled={!interactive}
        >
          <Star
            size={24}
            className={i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-slate-600">({rating}/5)</span>
    </div>
  );
};

// Create Review Modal
export const CreateReviewModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    title: '',
    reviewText: '',
    wouldRecommend: true,
    serviceType: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Write Service Review</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Rating *
            </label>
            <StarRating
              rating={formData.rating}
              onChange={(rating) => handleChange('rating', rating)}
              interactive={true}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Review Title *
            </label>
            <Input
              placeholder="Summarize your experience"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Review Details *
            </label>
            <Textarea
              placeholder="Share details about your service experience..."
              value={formData.reviewText}
              onChange={(e) => handleChange('reviewText', e.target.value)}
              rows={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service Type
            </label>
            <select
              value={formData.serviceType}
              onChange={(e) => handleChange('serviceType', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select service type (optional)</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="wouldRecommend"
              checked={formData.wouldRecommend}
              onChange={(e) => handleChange('wouldRecommend', e.target.checked)}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="wouldRecommend" className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <ThumbsUp size={16} />
              I would recommend this service
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-600">
              <strong>Note:</strong> Your review will be submitted for approval before being publicly visible.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isPending}
            >
              {isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// Edit Review Modal
export const EditReviewModal = ({ review, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    rating: review.rating,
    title: review.title,
    reviewText: review.reviewText,
    wouldRecommend: review.wouldRecommend,
    serviceType: review.serviceType || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Update Review</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Rating *
            </label>
            <StarRating
              rating={formData.rating}
              onChange={(rating) => handleChange('rating', rating)}
              interactive={true}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Review Title *
            </label>
            <Input
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Review Details *
            </label>
            <Textarea
              value={formData.reviewText}
              onChange={(e) => handleChange('reviewText', e.target.value)}
              rows={4}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Service Type
            </label>
            <select
              value={formData.serviceType}
              onChange={(e) => handleChange('serviceType', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select service type (optional)</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="wouldRecommend"
              checked={formData.wouldRecommend}
              onChange={(e) => handleChange('wouldRecommend', e.target.checked)}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="wouldRecommend" className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <ThumbsUp size={16} />
              I would recommend this service
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-600">
              <strong>Note:</strong> Your updated review will be resubmitted for approval.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isPending}
            >
              {isPending ? 'Updating...' : 'Update Review'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// View Review Modal
export const ViewReviewModal = ({ review, onClose }) => {
  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Review Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <StarRating rating={review.rating} />
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                review.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
              }`}>
                {review.isApproved ? 'Approved' : 'Pending Approval'}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[#0b1c30] mb-1">{review.title}</h3>
            {review.serviceType && (
              <p className="text-sm text-slate-500">Service: {review.serviceType}</p>
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Review</p>
            <p className="text-slate-600 leading-relaxed">{review.reviewText}</p>
          </div>

          {review.wouldRecommend && (
            <div className="flex items-center gap-2 text-green-600">
              <ThumbsUp size={16} />
              <span className="text-sm font-medium">Would recommend this service</span>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Posted: {new Date(review.createdAt).toLocaleDateString()}
              {review.updatedAt !== review.createdAt && (
                <span> • Updated: {new Date(review.updatedAt).toLocaleDateString()}</span>
              )}
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={onClose} className="flex-1">
              Close
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
