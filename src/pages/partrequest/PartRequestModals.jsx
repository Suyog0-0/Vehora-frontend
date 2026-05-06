import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, AlertCircle, Package } from 'lucide-react';
import { Modal, Button } from '../../components/ui';
import api from '../../api/axios';

const categories = [
  'Engine', 'Transmission', 'Brakes', 'Suspension', 'Electrical',
  'Body Parts', 'Interior', 'Tires & Wheels', 'Exhaust', 'Cooling System',
  'Fuel System', 'Other'
];

const inputClass = "w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const selectClass = "w-full appearance-none bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";

export const CreatePartRequestModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    partName: '', category: '', manufacturer: '', partNumber: '',
    vehicleCompatibility: '', quantityRequested: 1, maxPrice: '', description: '',
    requestType: 'available' // 'available' or 'custom'
  });

  // Fetch available parts from inventory
  const { data: availableParts, isLoading: partsLoading } = useQuery({
    queryKey: ['availableParts'],
    queryFn: async () => {
      try {
        const response = await api.get('/parts');
        return response.data || [];
      } catch (error) {
        console.error('Failed to fetch available parts:', error);
        return [];
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      // Validate form data
      if (!formData.partName || formData.partName.trim().length === 0) {
        throw new Error('Part name is required');
      }
      
      if (!formData.category || formData.category.trim().length === 0) {
        throw new Error('Category is required');
      }
      
      if (!formData.vehicleCompatibility || formData.vehicleCompatibility.trim().length === 0) {
        throw new Error('Vehicle compatibility is required');
      }
      
      if (!formData.quantityRequested || formData.quantityRequested < 1) {
        throw new Error('Quantity must be at least 1');
      }
      
      if (formData.quantityRequested > 100) {
        throw new Error('Quantity cannot exceed 100');
      }
      
      // Validate max price if provided
      let maxPrice = null;
      if (formData.maxPrice && formData.maxPrice.trim().length > 0) {
        maxPrice = parseFloat(formData.maxPrice);
        if (isNaN(maxPrice) || maxPrice <= 0) {
          throw new Error('Maximum price must be a valid positive number');
        }
        if (maxPrice > 100000) {
          throw new Error('Maximum price seems too high, please verify');
        }
      }
      
      // Submit the form
      onSubmit({ ...formData, maxPrice });
    } catch (error) {
      console.error('Form validation error:', error);
      // Let the parent component handle the error
      throw error;
    }
  };

  const handlePartSelection = (part) => {
    setFormData(prev => ({
      ...prev,
      partName: part.name,
      category: part.category,
      manufacturer: '', // Will be filled from available part data if available
      partNumber: '', // Will be filled from available part data if available
      requestType: 'available'
    }));
  };

  const handleCustomPart = () => {
    setFormData(prev => ({
      ...prev,
      partName: '',
      category: '',
      manufacturer: '',
      partNumber: '',
      requestType: 'custom'
    }));
  };

  const handleChange = (field, value) => {
    try {
      setFormData(prev => ({ ...prev, [field]: value }));
    } catch (error) {
      console.error('Error updating form data:', error);
    }
  };

  return (
    <Modal onClose={onClose} title="New Part Request" subtitle="Specify part details for our logistics network to fulfill.">
      <div className="w-full max-w-2xl">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <div className="bg-slate-50/50 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Request Type Selection */}
            <div>
              <label className={labelClass}>Request Type</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, requestType: 'available' }))}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                    formData.requestType === 'available'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Package size={18} className="inline mr-2" />
                  Available Part
                </button>
                <button
                  type="button"
                  onClick={handleCustomPart}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${
                    formData.requestType === 'custom'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span className="material-symbols-outlined inline mr-2" style={{ fontSize: '18px' }}>add_circle</span>
                  Custom Part
                </button>
              </div>
            </div>

            {/* Available Parts Selection */}
            {formData.requestType === 'available' && (
              <div>
                <label className={labelClass}>Select Available Part</label>
                <div className="relative">
                  <select 
                    value={formData.partName} 
                    onChange={(e) => {
                      const selectedPart = availableParts?.find(p => p.name === e.target.value);
                      if (selectedPart) {
                        handlePartSelection(selectedPart);
                      }
                    }} 
                    required 
                    className={selectClass}
                    disabled={partsLoading}
                  >
                    <option value="">Select from available parts</option>
                    {availableParts?.filter(part => part.stockQuantity > 0).map(part => (
                      <option key={part.id} value={part.name}>
                        {part.name} (Stock: {part.stockQuantity}) - ${part.price?.toFixed(2)}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
                </div>
                {partsLoading && (
                  <p className="text-xs text-slate-500 mt-1">Loading available parts...</p>
                )}
              </div>
            )}

            {/* Part Name + Category */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>
                  {formData.requestType === 'available' ? 'Selected Part' : 'Part Name'}
                </label>
                <input 
                  type="text" 
                  placeholder={formData.requestType === 'available' ? "Selected part will appear here" : "e.g. Turbocharger Housing"} 
                  value={formData.partName}
                  onChange={(e) => handleChange('partName', e.target.value)} 
                  required 
                  className={inputClass} 
                  disabled={formData.requestType === 'available'}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <div className="relative">
                  <select 
                    value={formData.category} 
                    onChange={(e) => handleChange('category', e.target.value)} 
                    required 
                    className={selectClass}
                    disabled={formData.requestType === 'available'}
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
                </div>
              </div>
            </div>

            {/* Manufacturer + Part Number + Quantity */}
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className={labelClass}>Manufacturer</label>
                <input type="text" placeholder="e.g. Bosch" value={formData.manufacturer}
                  onChange={(e) => handleChange('manufacturer', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Part Number</label>
                <input type="text" placeholder="SKU-99021" value={formData.partNumber}
                  onChange={(e) => handleChange('partNumber', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Quantity</label>
                <input type="number" min="1" value={formData.quantityRequested}
                  onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value))} required className={inputClass} />
              </div>
            </div>

            {/* Vehicle Compatibility + Max Price */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Vehicle Compatibility</label>
                <div className="flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3">
                  <span className="material-symbols-outlined text-slate-400 mr-2" style={{ fontSize: '18px' }}>directions_car</span>
                  <input type="text" placeholder="e.g. Toyota Camry 2015-2020" value={formData.vehicleCompatibility}
                    onChange={(e) => handleChange('vehicleCompatibility', e.target.value)} required
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Max Price (Rs.)</label>
                <div className="flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3">
                  <span className="text-sm text-slate-400 mr-2 font-medium">Rs.</span>
                  <input type="number" step="0.01" min="0" placeholder="0.00" value={formData.maxPrice}
                    onChange={(e) => handleChange('maxPrice', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>Detailed Description</label>
              <textarea rows={4} placeholder="Describe specific requirements, condition, or packaging instructions..." value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none" />
            </div>

          </form>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-4 pt-4 mt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} disabled={isPending}
            className="px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
            Cancel
          </button>
          <button type="submit" onClick={(e) => { e.preventDefault(); document.querySelector('form').requestSubmit(); }} disabled={isPending}
            className="px-8 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-lg shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 active:scale-95 transition-all flex items-center gap-2">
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null });
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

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
          <form onSubmit={handleSubmit} className="space-y-6" id="edit-part-form">

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Part Name</label>
                <input type="text" value={formData.partName}
                  onChange={(e) => handleChange('partName', e.target.value)} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <div className="relative">
                  <select value={formData.category} onChange={(e) => handleChange('category', e.target.value)} required className={selectClass}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-slate-400" style={{ fontSize: '18px' }}>expand_more</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className={labelClass}>Manufacturer</label>
                <input type="text" value={formData.manufacturer}
                  onChange={(e) => handleChange('manufacturer', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Part Number</label>
                <input type="text" value={formData.partNumber}
                  onChange={(e) => handleChange('partNumber', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Quantity</label>
                <input type="number" min="1" value={formData.quantityRequested}
                  onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value))} required className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Vehicle Compatibility</label>
                <div className="flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3">
                  <span className="material-symbols-outlined text-slate-400 mr-2" style={{ fontSize: '18px' }}>directions_car</span>
                  <input type="text" value={formData.vehicleCompatibility}
                    onChange={(e) => handleChange('vehicleCompatibility', e.target.value)} required
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Max Price (Rs.)</label>
                <div className="flex items-center bg-slate-100 rounded-lg focus-within:bg-white focus-within:ring-1 focus-within:ring-indigo-500 transition-all px-3">
                  <span className="text-sm text-slate-400 mr-2 font-medium">Rs.</span>
                  <input type="number" step="0.01" min="0" value={formData.maxPrice}
                    onChange={(e) => handleChange('maxPrice', e.target.value)}
                    className="w-full bg-transparent border-none py-3 text-sm text-[#0b1c30] placeholder-slate-400 outline-none" />
                </div>
              </div>
            </div>

            <div>
              <label className={labelClass}>Detailed Description</label>
              <textarea rows={4} value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full bg-slate-100 border-none rounded-lg p-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none" />
            </div>

          </form>
        </div>

        {/* Footer Buttons */}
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