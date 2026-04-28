import { useState } from 'react';
import { X, Calendar, Clock, Car, FileText, AlertCircle } from 'lucide-react';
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

// Create Appointment Modal
export const CreateAppointmentModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    scheduledDate: '',
    serviceType: '',
    vehicleDetails: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const appointmentData = {
      ...formData,
      scheduledDate: new Date(formData.scheduledDate).toISOString()
    };
    onSubmit(appointmentData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Book Service Appointment</h2>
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
              <Calendar size={16} className="inline mr-1" />
              Appointment Date
            </label>
            <Input
              type="date"
              value={formData.scheduledDate.split('T')[0] || ''}
              onChange={(e) => {
                const time = formData.scheduledDate.split('T')[1] || '10:00:00';
                handleChange('scheduledDate', `${e.target.value}T${time}`);
              }}
              min={minDateString}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Clock size={16} className="inline mr-1" />
              Preferred Time
            </label>
            <Input
              type="time"
              value={formData.scheduledDate.split('T')[1]?.substring(0, 5) || ''}
              onChange={(e) => {
                const date = formData.scheduledDate.split('T')[0] || minDateString;
                handleChange('scheduledDate', `${date}T${e.target.value}:00`);
              }}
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
              required
            >
              <option value="">Select service type</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Car size={16} className="inline mr-1" />
              Vehicle Details
            </label>
            <Input
              placeholder="e.g., Toyota Camry 2020, ABC-1234"
              value={formData.vehicleDetails}
              onChange={(e) => handleChange('vehicleDetails', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Additional Notes (Optional)
            </label>
            <Textarea
              placeholder="Any specific concerns or requirements..."
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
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
              {isPending ? 'Booking...' : 'Book Appointment'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// Edit Appointment Modal
export const EditAppointmentModal = ({ appointment, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    scheduledDate: appointment.scheduledDate,
    serviceType: appointment.serviceType,
    vehicleDetails: appointment.vehicleDetails,
    notes: appointment.notes || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const appointmentData = {
      ...formData,
      scheduledDate: new Date(formData.scheduledDate).toISOString()
    };
    onSubmit(appointmentData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Update Appointment</h2>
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
              <Calendar size={16} className="inline mr-1" />
              Appointment Date
            </label>
            <Input
              type="date"
              value={formData.scheduledDate ? formData.scheduledDate.split('T')[0] : ""}
              onChange={(e) => {
                const time = formData.scheduledDate.split('T')[1] || '10:00:00';
                handleChange('scheduledDate', `${e.target.value}T${time}`);
              }}
              min={minDateString}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Clock size={16} className="inline mr-1" />
              Preferred Time
            </label>
            <Input
              type="time"
              value={formData.scheduledDate.split('T')[1]?.substring(0, 5) || ''}
              onChange={(e) => {
                const date = formData.scheduledDate.split('T')[0];
                handleChange('scheduledDate', `${date}T${e.target.value}:00`);
              }}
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
              required
            >
              {serviceTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Car size={16} className="inline mr-1" />
              Vehicle Details
            </label>
            <Input
              value={formData.vehicleDetails}
              onChange={(e) => handleChange('vehicleDetails', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={16} className="inline mr-1" />
              Additional Notes (Optional)
            </label>
            <Textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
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
              {isPending ? 'Updating...' : 'Update Appointment'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// View Appointment Modal logic remains the same (no inputs required here)
export const ViewAppointmentModal = ({ appointment, onClose }) => {
  return (
    <Modal onClose={onClose}>
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-[#0b1c30]">Appointment Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Calendar size={20} className="text-indigo-500" />
            <div>
              <p className="text-sm text-slate-600">Date & Time</p>
              <p className="font-medium text-[#0b1c30]">
                {new Date(appointment.scheduledDate).toLocaleDateString()} at{' '}
                {new Date(appointment.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock size={20} className="text-indigo-500" />
            <div>
              <p className="text-sm text-slate-600">Service Type</p>
              <p className="font-medium text-[#0b1c30]">{appointment.serviceType}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Car size={20} className="text-indigo-500" />
            <div>
              <p className="text-sm text-slate-600">Vehicle Details</p>
              <p className="font-medium text-[#0b1c30]">{appointment.vehicleDetails}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FileText size={20} className="text-indigo-500" />
            <div>
              <p className="text-sm text-slate-600">Status</p>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                appointment.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                appointment.status === 'Completed' ? 'bg-green-100 text-green-700' :
                appointment.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {appointment.status}
              </span>
            </div>
          </div>

          {appointment.notes && (
            <div className="flex items-start gap-3">
              <FileText size={20} className="text-indigo-500 mt-1" />
              <div className="flex-1">
                <p className="text-sm text-slate-600">Additional Notes</p>
                <p className="font-medium text-[#0b1c30]">{appointment.notes}</p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Created: {new Date(appointment.createdAt).toLocaleDateString()}
              {appointment.updatedAt !== appointment.createdAt && (
                <span> • Updated: {new Date(appointment.updatedAt).toLocaleDateString()}</span>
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