import { useState } from 'react';
import { X, AlertCircle, Plus } from 'lucide-react';
import { Modal, Button } from '../../components/ui';

const DEFAULT_CATEGORIES = [
  'Engine', 'Transmission', 'Brakes', 'Suspension', 'Electrical',
  'Body Parts', 'Interior', 'Tires & Wheels', 'Exhaust', 'Cooling System',
  'Fuel System', 'Other'
];

const MAX_PRICE_LIMIT = 500000; // Rs. 5 lakh reasonable upper bound

const inputClass = "w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const selectClass = "w-full appearance-none bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";
const errorClass = "mt-1 text-xs text-red-500 font-medium";

export const CreatePartRequestModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    partName: '', category: '', manufacturer: '', partNumber: '',
    vehicleCompatibility: '', quantityRequested: 1, maxPrice: '', description: '',
  });

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateForm = () => {
    const errors = {};

    if (!formData.partName || formData.partName.trim().length === 0) {
      errors.partName = 'Part name is required';
    } else if (formData.partName.trim().length < 2) {
      errors.partName = 'Part name must be at least 2 characters';
    }

    if (!formData.category || formData.category.trim().length === 0) {
      errors.category = 'Category is required';
    }

    if (!formData.vehicleCompatibility || formData.vehicleCompatibility.trim().length === 0) {
      errors.vehicleCompatibility = 'Vehicle compatibility is required';
    }

    if (!formData.quantityRequested || formData.quantityRequested < 1) {
      errors.quantityRequested = 'Quantity must be at least 1';
    } else if (formData.quantityRequested > 100) {
      errors.quantityRequested = 'Quantity cannot exceed 100';
    }

    if (formData.maxPrice && formData.maxPrice.toString().trim().length > 0) {
      const maxPrice = parseFloat(formData.maxPrice);
      if (isNaN(maxPrice) || maxPrice <= 0) {
        errors.maxPrice = 'Maximum price must be a valid positive number';
      } else if (maxPrice > MAX_PRICE_LIMIT) {
        errors.maxPrice = `Maximum price cannot exceed Rs. ${MAX_PRICE_LIMIT.toLocaleString()}`;
      }
    }

    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    const maxPrice = formData.maxPrice && formData.maxPrice.toString().trim().length > 0
      ? parseFloat(formData.maxPrice)
      : null;
    onSubmit({ ...formData, maxPrice });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (!categories.includes(trimmed)) {
      setCategories(prev => [...prev.slice(0, -1), trimmed, prev[prev.length - 1]]);
    }
    setFormData(prev => ({ ...prev, category: trimmed }));
    setNewCategory('');
    setShowAddCategory(false);
  };

  return (
    <Modal onClose={onClose} title="New Custom Part Request" subtitle="Request a custom or hard-to-find part for your vehicle.">
      <div className="w-full max-w-2xl">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        {/* Info banner - custom parts only */}
        <div className="mb-5 p-3 bg-indigo-50 border border-indigo-100 rounded-lg flex gap-2">
          <span className="material-symbols-outlined text-indigo-500 flex-shrink-0" style={{ fontSize: '18px' }}>info</span>
          <p className="text-xs text-indigo-800 leading-relaxed">
            This form is for requesting <strong>custom or unavailable parts</strong>. For parts already in our inventory, please visit the Parts page.
          </p>
        </div>

        <div className="bg-slate-50/50 rounded-xl p-6">
          <form onSubmit={handleSubmit} id="create-part-request-form" className="space-y-5">

            {/* Part Name + Category */}
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Part Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Turbocharger Housing"
                  value={formData.partName}
                  onChange={(e) => handleChange('partName', e.target.value)}
                  className={`${inputClass} ${fieldErrors.partName ? 'ring-1 ring-red-400' : ''}`}
                />
                {fieldErrors.partName && <p className={errorClass}>{fieldErrors.partName}</p>}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={labelClass} style={{ marginBottom: 0 }}>Category <span className="text-red-500">*</span></label>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(v => !v)}
                    className="flex items-center gap-0.5 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                  >
                    <Plus size={12} /> Add Category
                  </button>
                </div>
                {showAddCategory && (
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="New category name"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                      className={inputClass}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                )}
                <div className="relative">
                  <select
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className={`${selectClass} ${fieldErrors.category ? 'ring-1 ring-red-400' : ''}`}
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
                </div>
                {fieldErrors.category && <p className={errorClass}>{fieldErrors.category}</p>}
              </div>
            </div>

            {/* Manufacturer + Part Number + Quantity */}
            <div className="grid grid-cols-3 gap-5">
              <div>
                <label className={labelClass}>Manufacturer</label>
                <input type="text" placeholder="e.g. Bosch" value={formData.manufacturer}
                  onChange={(e) => handleChange('manufacturer', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Part Number</label>
                <input type="text" placeholder="e.g. SKU-99021" value={formData.partNumber}
                  onChange={(e) => handleChange('partNumber', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Quantity <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  placeholder="1"
                  value={formData.quantityRequested}
                  onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value, 10) || '')}
                  className={`${inputClass} ${fieldErrors.quantityRequested ? 'ring-1 ring-red-400' : ''}`}
                />
                {fieldErrors.quantityRequested && <p className={errorClass}>{fieldErrors.quantityRequested}</p>}
              </div>
            </div>

            {/* Vehicle Compatibility + Max Price */}
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Vehicle Compatibility <span className="text-red-500">*</span></label>
                <div className={`flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3 ${fieldErrors.vehicleCompatibility ? 'ring-1 ring-red-400' : ''}`}>
                  <span className="material-symbols-outlined text-slate-400 mr-2 flex-shrink-0" style={{ fontSize: '18px' }}>directions_car</span>
                  <input
                    type="text"
                    placeholder="e.g. Toyota Camry 2015–2020"
                    value={formData.vehicleCompatibility}
                    onChange={(e) => handleChange('vehicleCompatibility', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none"
                  />
                </div>
                {fieldErrors.vehicleCompatibility && <p className={errorClass}>{fieldErrors.vehicleCompatibility}</p>}
              </div>
              <div>
                <label className={labelClass}>Max Price (Rs.)</label>
                <div className={`flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3 ${fieldErrors.maxPrice ? 'ring-1 ring-red-400' : ''}`}>
                  <span className="text-sm text-slate-400 mr-2 font-medium flex-shrink-0">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={MAX_PRICE_LIMIT}
                    placeholder="0.00"
                    value={formData.maxPrice}
                    onChange={(e) => handleChange('maxPrice', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none"
                  />
                </div>
                {fieldErrors.maxPrice && <p className={errorClass}>{fieldErrors.maxPrice}</p>}
                {!fieldErrors.maxPrice && (
                  <p className="mt-1 text-xs text-slate-400">Optional. Max allowed: Rs. {MAX_PRICE_LIMIT.toLocaleString()}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>Detailed Description</label>
              <textarea
                rows={3}
                placeholder="Describe specific requirements, condition, compatibility notes, or any other details..."
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
              />
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-4 pt-4 mt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} disabled={isPending}
            className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
            Cancel
          </button>
          <button
            type="submit"
            form="create-part-request-form"
            disabled={isPending}
            className="px-8 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 active:scale-95 transition-all flex items-center gap-2"
          >
            <span>{isPending ? 'Submitting...' : 'Submit Request'}</span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
          </button>
        </div>

      </div>
    </Modal>
  );
};

export const EditPartRequestModal = ({ partRequest, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    partName: partRequest.partName, category: partRequest.category,
    manufacturer: partRequest.manufacturer || '', partNumber: partRequest.partNumber || '',
    vehicleCompatibility: partRequest.vehicleCompatibility,
    quantityRequested: partRequest.quantityRequested,
    maxPrice: partRequest.maxPrice?.toString() || '', description: partRequest.description || ''
  });

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.partName || formData.partName.trim().length === 0) errors.partName = 'Part name is required';
    if (!formData.category || formData.category.trim().length === 0) errors.category = 'Category is required';
    if (!formData.vehicleCompatibility || formData.vehicleCompatibility.trim().length === 0) errors.vehicleCompatibility = 'Vehicle compatibility is required';
    if (!formData.quantityRequested || formData.quantityRequested < 1) errors.quantityRequested = 'Quantity must be at least 1';
    else if (formData.quantityRequested > 100) errors.quantityRequested = 'Quantity cannot exceed 100';
    if (formData.maxPrice && formData.maxPrice.toString().trim().length > 0) {
      const maxPrice = parseFloat(formData.maxPrice);
      if (isNaN(maxPrice) || maxPrice <= 0) errors.maxPrice = 'Maximum price must be a valid positive number';
      else if (maxPrice > MAX_PRICE_LIMIT) errors.maxPrice = `Maximum price cannot exceed Rs. ${MAX_PRICE_LIMIT.toLocaleString()}`;
    }
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setFieldErrors({});
    onSubmit({ ...formData, maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (!categories.includes(trimmed)) setCategories(prev => [...prev.slice(0, -1), trimmed, prev[prev.length - 1]]);
    setFormData(prev => ({ ...prev, category: trimmed }));
    setNewCategory('');
    setShowAddCategory(false);
  };

  return (
    <Modal onClose={onClose} title="Update Part Request" subtitle="Modify the details of your existing part request.">
      <div className="w-full max-w-2xl">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <div className="bg-slate-50/50 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-5" id="edit-part-form">

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Part Name <span className="text-red-500">*</span></label>
                <input type="text" placeholder="e.g. Turbocharger Housing" value={formData.partName}
                  onChange={(e) => handleChange('partName', e.target.value)}
                  className={`${inputClass} ${fieldErrors.partName ? 'ring-1 ring-red-400' : ''}`} />
                {fieldErrors.partName && <p className={errorClass}>{fieldErrors.partName}</p>}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={labelClass} style={{ marginBottom: 0 }}>Category <span className="text-red-500">*</span></label>
                  <button type="button" onClick={() => setShowAddCategory(v => !v)}
                    className="flex items-center gap-0.5 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                    <Plus size={12} /> Add Category
                  </button>
                </div>
                {showAddCategory && (
                  <div className="flex gap-2 mb-2">
                    <input type="text" placeholder="New category name" value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                      className={inputClass} autoFocus />
                    <button type="button" onClick={handleAddCategory}
                      className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap">Add</button>
                  </div>
                )}
                <div className="relative">
                  <select value={formData.category} onChange={(e) => handleChange('category', e.target.value)}
                    className={`${selectClass} ${fieldErrors.category ? 'ring-1 ring-red-400' : ''}`}>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
                </div>
                {fieldErrors.category && <p className={errorClass}>{fieldErrors.category}</p>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-5">
              <div>
                <label className={labelClass}>Manufacturer</label>
                <input type="text" placeholder="e.g. Bosch" value={formData.manufacturer}
                  onChange={(e) => handleChange('manufacturer', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Part Number</label>
                <input type="text" placeholder="e.g. SKU-99021" value={formData.partNumber}
                  onChange={(e) => handleChange('partNumber', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Quantity <span className="text-red-500">*</span></label>
                <input type="number" min="1" max="100" placeholder="1" value={formData.quantityRequested}
                  onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value, 10) || '')}
                  className={`${inputClass} ${fieldErrors.quantityRequested ? 'ring-1 ring-red-400' : ''}`} />
                {fieldErrors.quantityRequested && <p className={errorClass}>{fieldErrors.quantityRequested}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Vehicle Compatibility <span className="text-red-500">*</span></label>
                <div className={`flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3 ${fieldErrors.vehicleCompatibility ? 'ring-1 ring-red-400' : ''}`}>
                  <span className="material-symbols-outlined text-slate-400 mr-2 flex-shrink-0" style={{ fontSize: '18px' }}>directions_car</span>
                  <input type="text" placeholder="e.g. Toyota Camry 2015–2020" value={formData.vehicleCompatibility}
                    onChange={(e) => handleChange('vehicleCompatibility', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
                {fieldErrors.vehicleCompatibility && <p className={errorClass}>{fieldErrors.vehicleCompatibility}</p>}
              </div>
              <div>
                <label className={labelClass}>Max Price (Rs.)</label>
                <div className={`flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3 ${fieldErrors.maxPrice ? 'ring-1 ring-red-400' : ''}`}>
                  <span className="text-sm text-slate-400 mr-2 font-medium flex-shrink-0">Rs.</span>
                  <input type="number" step="0.01" min="0" max={MAX_PRICE_LIMIT} placeholder="0.00" value={formData.maxPrice}
                    onChange={(e) => handleChange('maxPrice', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
                {fieldErrors.maxPrice && <p className={errorClass}>{fieldErrors.maxPrice}</p>}
                {!fieldErrors.maxPrice && (
                  <p className="mt-1 text-xs text-slate-400">Max allowed: Rs. {MAX_PRICE_LIMIT.toLocaleString()}</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Detailed Description</label>
              <textarea rows={3} placeholder="Describe specific requirements, condition, or packaging instructions..."
                value={formData.description} onChange={(e) => handleChange('description', e.target.value)}
                className="w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none" />
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-4 pt-4 mt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} disabled={isPending}
            className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
            Cancel
          </button>
          <button type="submit" form="edit-part-form" disabled={isPending}
            className="px-8 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 active:scale-95 transition-all flex items-center gap-2">
            <span>{isPending ? 'Updating...' : 'Update Request'}</span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
          </button>
        </div>

      </div>
    </Modal>
  );
};

export const ViewPartRequestModal = ({ partRequest, onClose }) => (
  <Modal onClose={onClose} title="Part Request Details" subtitle="Full details of this part request.">
    <div className="w-full max-w-2xl">

      <div className="bg-slate-50/50 rounded-xl p-6 space-y-4">

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Part Name</p>
            <p className="font-medium text-[#0b1c30]">{partRequest.partName}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Category</p>
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">{partRequest.category}</span>
          </div>
        </div>

        {(partRequest.manufacturer || partRequest.partNumber) && (
          <div className="grid grid-cols-2 gap-4">
            {partRequest.manufacturer && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Manufacturer</p>
                <p className="font-medium text-[#0b1c30]">{partRequest.manufacturer}</p>
              </div>
            )}
            {partRequest.partNumber && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Part Number</p>
                <p className="font-medium text-[#0b1c30]">{partRequest.partNumber}</p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Vehicle Compatibility</p>
            <p className="font-medium text-[#0b1c30]">{partRequest.vehicleCompatibility}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Quantity</p>
            <p className="font-medium text-[#0b1c30]">{partRequest.quantityRequested}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Max Price</p>
            <p className="font-medium text-[#0b1c30]">{partRequest.maxPrice ? `Rs. ${Number(partRequest.maxPrice).toFixed(2)}` : 'No limit'}</p>
          </div>
        </div>

        {partRequest.description && (
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Description</p>
            <p className="font-medium text-[#0b1c30]">{partRequest.description}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Status</p>
          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
            partRequest.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
            partRequest.status === 'Approved' ? 'bg-blue-100 text-blue-700' :
            partRequest.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
            'bg-green-100 text-green-700'
          }`}>{partRequest.status}</span>
        </div>

      </div>

      <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
        <button onClick={onClose}
          className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
          Close
        </button>
      </div>

    </div>
  </Modal>
);