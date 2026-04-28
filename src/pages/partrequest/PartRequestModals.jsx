import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Modal, Button } from '../../components/ui';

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
    vehicleCompatibility: '', quantityRequested: 1, maxPrice: '', description: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null });
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-semibold text-[#0b1c30]">New Part Request</h2>
            <p className="text-sm text-slate-500 mt-1">Specify part details for our logistics network to fulfill.</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <div className="bg-slate-50/50 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Part Name + Category */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Part Name</label>
                <input type="text" placeholder="e.g. Turbocharger Housing" value={formData.partName}
                  onChange={(e) => handleChange('partName', e.target.value)} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <div className="relative">
                  <select value={formData.category} onChange={(e) => handleChange('category', e.target.value)} required className={selectClass}>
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
    <Modal onClose={onClose}>
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-semibold text-[#0b1c30]">Update Part Request</h2>
            <p className="text-sm text-slate-500 mt-1">Modify the details of your existing part request.</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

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
  <Modal onClose={onClose}>
    <div className="w-full max-w-2xl">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-2xl font-semibold text-[#0b1c30]">Part Request Details</h2>
          <p className="text-sm text-slate-500 mt-1">Full details of this part request.</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-400">
          <X size={20} />
        </button>
      </div>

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