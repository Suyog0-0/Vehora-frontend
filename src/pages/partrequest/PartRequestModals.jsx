import { useState } from 'react';
import { X, Package, Car, DollarSign, FileText, AlertCircle } from 'lucide-react';
import { Modal, Button, Input, Textarea } from '../../components/ui';

const categories = [
  'Engine',
  'Transmission',
  'Brakes',
  'Suspension',
  'Electrical',
  'Body Parts',
  'Interior',
  'Tires & Wheels',
  'Exhaust',
  'Cooling System',
  'Fuel System',
  'Other'
];

// Create Part Request Modal
export const CreatePartRequestModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    partName: '',
    category: '',
    manufacturer: '',
    partNumber: '',
    vehicleCompatibility: '',
    quantityRequested: 1,
    maxPrice: '',
    description: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const requestData = {
      ...formData,
      maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null
    };
    onSubmit(requestData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Request Part</h2>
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
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Package size={16} className="inline mr-1" />
              Part Name *
            </label>
            <Input
              placeholder="e.g., Brake Pads, Oil Filter"
              value={formData.partName}
              onChange={(e) => handleChange('partName', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select category</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Manufacturer
              </label>
              <Input
                placeholder="e.g., Bosch, Denso"
                value={formData.manufacturer}
                onChange={(e) => handleChange('manufacturer', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Part Number
              </label>
              <Input
                placeholder="e.g., 04152-YZZA1"
                value={formData.partNumber}
                onChange={(e) => handleChange('partNumber', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Car size={16} className="inline mr-1" />
              Vehicle Compatibility *
            </label>
            <Input
              placeholder="e.g., Toyota Camry 2015-2020"
              value={formData.vehicleCompatibility}
              onChange={(e) => handleChange('vehicleCompatibility', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Quantity *
              </label>
              <Input
                type="number"
                min="1"
                value={formData.quantityRequested}
                onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                <DollarSign size={16} className="inline mr-1" />
                Max Price (Optional)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.maxPrice}
                onChange={(e) => handleChange('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Description (Optional)
            </label>
            <Textarea
              placeholder="Additional details about the part you need..."
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
            />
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
              {isPending ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// Edit Part Request Modal
export const EditPartRequestModal = ({ partRequest, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    partName: partRequest.partName,
    category: partRequest.category,
    manufacturer: partRequest.manufacturer || '',
    partNumber: partRequest.partNumber || '',
    vehicleCompatibility: partRequest.vehicleCompatibility,
    quantityRequested: partRequest.quantityRequested,
    maxPrice: partRequest.maxPrice?.toString() || '',
    description: partRequest.description || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const requestData = {
      ...formData,
      maxPrice: formData.maxPrice ? parseFloat(formData.maxPrice) : null
    };
    onSubmit(requestData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Update Part Request</h2>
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
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Package size={16} className="inline mr-1" />
              Part Name *
            </label>
            <Input
              value={formData.partName}
              onChange={(e) => handleChange('partName', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Manufacturer
              </label>
              <Input
                value={formData.manufacturer}
                onChange={(e) => handleChange('manufacturer', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Part Number
              </label>
              <Input
                value={formData.partNumber}
                onChange={(e) => handleChange('partNumber', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Car size={16} className="inline mr-1" />
              Vehicle Compatibility *
            </label>
            <Input
              value={formData.vehicleCompatibility}
              onChange={(e) => handleChange('vehicleCompatibility', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Quantity *
              </label>
              <Input
                type="number"
                min="1"
                value={formData.quantityRequested}
                onChange={(e) => handleChange('quantityRequested', parseInt(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                <DollarSign size={16} className="inline mr-1" />
                Max Price (Optional)
              </label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={formData.maxPrice}
                onChange={(e) => handleChange('maxPrice', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Description (Optional)
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
            />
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
              {isPending ? 'Updating...' : 'Update Request'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// View Part Request Modal
export const ViewPartRequestModal = ({ partRequest, onClose }) => {
  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Part Request Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Package size={20} className="text-indigo-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm text-slate-600">Part Name</p>
              <p className="font-medium text-[#0b1c30]">{partRequest.partName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
              {partRequest.category}
            </span>
          </div>

          {(partRequest.manufacturer || partRequest.partNumber) && (
            <div className="grid grid-cols-2 gap-4">
              {partRequest.manufacturer && (
                <div>
                  <p className="text-sm text-slate-600">Manufacturer</p>
                  <p className="font-medium text-[#0b1c30]">{partRequest.manufacturer}</p>
                </div>
              )}
              {partRequest.partNumber && (
                <div>
                  <p className="text-sm text-slate-600">Part Number</p>
                  <p className="font-medium text-[#0b1c30]">{partRequest.partNumber}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-start gap-3">
            <Car size={20} className="text-indigo-500 mt-1" />
            <div className="flex-1">
              <p className="text-sm text-slate-600">Vehicle Compatibility</p>
              <p className="font-medium text-[#0b1c30]">{partRequest.vehicleCompatibility}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600">Quantity Requested</p>
              <p className="font-medium text-[#0b1c30]">{partRequest.quantityRequested}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Maximum Price</p>
              <p className="font-medium text-[#0b1c30]">
                {partRequest.maxPrice ? `$${Number(partRequest.maxPrice).toFixed(2)}` : 'No limit'}
              </p>
            </div>
          </div>

          {partRequest.description && (
            <div className="flex items-start gap-3">
              <FileText size={20} className="text-indigo-500 mt-1" />
              <div className="flex-1">
                <p className="text-sm text-slate-600">Description</p>
                <p className="font-medium text-[#0b1c30]">{partRequest.description}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
              partRequest.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
              partRequest.status === 'Approved' ? 'bg-blue-100 text-blue-700' :
              partRequest.status === 'Ordered' ? 'bg-purple-100 text-purple-700' :
              partRequest.status === 'Available' ? 'bg-green-100 text-green-700' :
              'bg-red-100 text-red-700'
            }`}>
              {partRequest.status}
            </span>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Requested: {new Date(partRequest.createdAt).toLocaleDateString()}
              {partRequest.updatedAt !== partRequest.createdAt && (
                <span> • Updated: {new Date(partRequest.updatedAt).toLocaleDateString()}</span>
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
