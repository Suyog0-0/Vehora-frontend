import { useState } from 'react';
import { X, ThumbsUp, AlertCircle } from 'lucide-react';
import { Modal } from '../../components/ui';

const serviceTypes = [
  'General Service', 'Oil Change', 'Brake Service', 'Tire Service',
  'Engine Diagnostic', 'Transmission Service', 'Air Conditioning',
  'Electrical Service', 'Body Work', 'Other'
];

const inputClass = "w-full bg-slate-100 border-none rounded-lg py-3 px-4 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";

// Star rating using material symbols to match the HTML design
const StarRating = ({ rating, onChange, interactive = false }) => (
  <div className="flex gap-2">
    {Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        onClick={() => interactive && onChange(i + 1)}
        className={`material-symbols-outlined text-4xl transition-colors ${interactive ? 'cursor-pointer' : 'cursor-default'} ${i < rating ? 'text-indigo-600' : 'text-slate-300 hover:text-indigo-400'}`}
        style={i < rating ? { fontVariationSettings: "'FILL' 1" } : {}}
      >
        star
      </span>
    ))}
  </div>
);

export const CreateReviewModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    // wouldRecommend starts false; user must explicitly check it.
    // When rating drops to 1–2 it is also auto-cleared.
    rating: 4, title: '', reviewText: '', wouldRecommend: false, serviceType: ''
  });

  const [validationError, setValidationError] = useState('');

  const handleChange = (field, value) => {
    try {
      setValidationError('');
      setFormData(prev => {
        const next = { ...prev, [field]: value };
        // Auto-uncheck "would recommend" when rating is poor (1 or 2)
        if (field === 'rating' && value <= 2) {
          next.wouldRecommend = false;
        }
        return next;
      });
    } catch (error) {
      console.error('Error updating form data:', error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      setValidationError('Please select a valid rating between 1 and 5 stars');
      return;
    }

    if (!formData.title || formData.title.trim().length === 0) {
      setValidationError('Review title is required');
      return;
    }

    if (!formData.reviewText || formData.reviewText.trim().length === 0) {
      setValidationError('Review details are required');
      return;
    }

    if (formData.reviewText.trim().length < 10) {
      setValidationError('Review details must be at least 10 characters long');
      return;
    }

    onSubmit(formData);
  };

  const displayError = serverError || validationError;

  // Only allow checking "would recommend" if rating is 3 or above
  const canRecommend = formData.rating >= 3;

  return (
    <Modal onClose={onClose} title="Write Service Review" subtitle="Vehora Core System">
      <div className="w-full max-w-lg">

        {displayError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="create-review-form">

          {/* Star Rating */}
          <div className="flex flex-col items-center justify-center py-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Overall Satisfaction</p>
            <StarRating rating={formData.rating} onChange={(r) => handleChange('rating', r)} interactive />
          </div>

          {/* Service Type */}
          <div>
            <label className={labelClass}>Service Type</label>
            <div className="relative">
              <select value={formData.serviceType} onChange={(e) => handleChange('serviceType', e.target.value)}
                className="w-full appearance-none bg-slate-100 border-none rounded-lg py-3 px-4 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
                <option value="">Select service type (optional)</option>
                {serviceTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
            </div>
          </div>

          {/* Review Title */}
          <div>
            <label className={labelClass}>Review Title</label>
            <input type="text" placeholder="Summarize your experience" value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)} required className={inputClass} />
          </div>

          {/* Review Details */}
          <div>
            <label className={labelClass}>Review Details</label>
            <textarea rows={4} placeholder="How was the service? Any specific details about the parts or the technician..."
              value={formData.reviewText} onChange={(e) => handleChange('reviewText', e.target.value)} required
              className="w-full bg-slate-100 border-none rounded-lg py-3 px-4 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none" />
          </div>

          {/* Recommend Checkbox — only shown & enabled when rating >= 3 */}
          {canRecommend && (
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={formData.wouldRecommend}
                onChange={(e) => handleChange('wouldRecommend', e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all" />
              <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">
                I would recommend this service to others
              </span>
            </label>
          )}

        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-6 px-6 py-4 rounded-b-xl">
          <button type="button" onClick={onClose} disabled={isPending}
            className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            Cancel
          </button>
          <button type="submit" form="create-review-form" disabled={isPending}
            className="px-6 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all">
            {isPending ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>

      </div>
    </Modal>
  );
};

export const EditReviewModal = ({ review, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    rating: review.rating,
    title: review.title,
    reviewText: review.reviewText,
    // If rating was already poor, ensure wouldRecommend is false
    wouldRecommend: review.rating >= 3 ? review.wouldRecommend : false,
    serviceType: review.serviceType || ''
  });

  const handleChange = (field, value) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value };
      // Auto-uncheck "would recommend" when rating is poor
      if (field === 'rating' && value <= 2) {
        next.wouldRecommend = false;
      }
      return next;
    });
  };

  const canRecommend = formData.rating >= 3;

  return (
    <Modal onClose={onClose} title="Update Review" subtitle="Vehora Core System">
      <div className="w-full max-w-lg">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-4" id="edit-review-form">

          {/* Star Rating */}
          <div className="flex flex-col items-center justify-center py-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Overall Satisfaction</p>
            <StarRating rating={formData.rating} onChange={(r) => handleChange('rating', r)} interactive />
          </div>

          {/* Service Type */}
          <div>
            <label className={labelClass}>Service Type</label>
            <div className="relative">
              <select value={formData.serviceType} onChange={(e) => handleChange('serviceType', e.target.value)}
                className="w-full appearance-none bg-slate-100 border-none rounded-lg py-3 px-4 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
                <option value="">Select service type (optional)</option>
                {serviceTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
            </div>
          </div>

          {/* Review Title */}
          <div>
            <label className={labelClass}>Review Title</label>
            <input type="text" value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)} required className={inputClass} />
          </div>

          {/* Review Details */}
          <div>
            <label className={labelClass}>Review Details</label>
            <textarea rows={4} value={formData.reviewText}
              onChange={(e) => handleChange('reviewText', e.target.value)} required
              className="w-full bg-slate-100 border-none rounded-lg py-3 px-4 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none" />
          </div>

          {/* Recommend Checkbox — only shown & enabled when rating >= 3 */}
          {canRecommend && (
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" checked={formData.wouldRecommend}
                onChange={(e) => handleChange('wouldRecommend', e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all" />
              <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">
                I would recommend this service to others
              </span>
            </label>
          )}

          {/* Resubmit notice */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
            <p className="text-xs text-blue-600"><strong>Note:</strong> Your updated review will be resubmitted for approval.</p>
          </div>

        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-6 px-6 py-4 rounded-b-xl">
          <button type="button" onClick={onClose} disabled={isPending}
            className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            Cancel
          </button>
          <button type="submit" form="edit-review-form" disabled={isPending}
            className="px-6 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all">
            {isPending ? 'Updating...' : 'Update Review'}
          </button>
        </div>

      </div>
    </Modal>
  );
};

export const ViewReviewModal = ({ review, onClose }) => (
  <Modal onClose={onClose} title="Review Details" subtitle="Vehora Core System">
    <div className="w-full max-w-lg">

      <div className="space-y-4">

        {/* Stars + approval status */}
        <div className="flex flex-col items-center py-2">
          <div className="flex gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={`material-symbols-outlined text-4xl cursor-default ${i < review.rating ? 'text-indigo-600' : 'text-slate-300'}`}
                style={i < review.rating ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                star
              </span>
            ))}
          </div>
          <span className={`mt-3 inline-flex px-2 py-1 text-xs font-medium rounded-md border ${review.isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {review.isApproved ? 'Approved' : 'Pending Approval'}
          </span>
        </div>

        {/* Title + service type */}
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Review Title</p>
          <h3 className="text-lg font-semibold text-[#0b1c30]">{review.title}</h3>
          {review.serviceType && <p className="text-sm text-slate-500 mt-1">Service: {review.serviceType}</p>}
        </div>

        {/* Review text */}
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Review</p>
          <p className="text-sm text-slate-600 leading-relaxed">{review.reviewText}</p>
        </div>

        {/* Only show "Would recommend" when both the flag is true AND rating was good */}
        {review.wouldRecommend && review.rating >= 3 && (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 rounded-lg p-3">
            <ThumbsUp size={16} />
            <span className="text-sm font-medium">Would recommend this service</span>
          </div>
        )}

        <p className="text-xs text-slate-400">Posted: {new Date(review.createdAt).toLocaleDateString()}</p>

      </div>

      {/* Footer */}
      <div className="flex justify-end pt-4 mt-4 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-6 px-6 py-4 rounded-b-xl">
        <button onClick={onClose}
          className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          Close
        </button>
      </div>

    </div>
  </Modal>
);