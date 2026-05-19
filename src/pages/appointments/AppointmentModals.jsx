import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, AlertCircle } from 'lucide-react';
import { Modal, Button } from '../../components/ui';
import api from '../../api/axios';

const serviceTypes = [
  'General Service', 'Oil Change', 'Brake Service', 'Tire Service',
  'Engine Diagnostic', 'Transmission Service', 'Air Conditioning',
  'Electrical Service', 'Body Work', 'Other'
];

const inputClass = "w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm font-medium text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all";
const textareaClass = "w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm font-medium text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none";
const selectClass = "w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm font-medium text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all appearance-none";
const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1";
const disabledInputClass = "w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-lg text-sm font-medium text-slate-500 placeholder-slate-400 cursor-default";

export const CreateAppointmentModal = ({ onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    scheduledDate: '', scheduledTime: '09:00', serviceType: '', vehicleDetails: '', notes: ''
  });

  // Fetch the currently logged-in customer's profile to get their vehicle details
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: () => api.get('/profile/customer').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      if (!formData.scheduledDate) {
        throw new Error('Appointment date is required');
      }

      const dateTimeString = `${formData.scheduledDate}T${formData.scheduledTime}:00`;
      const scheduledDateTime = new Date(dateTimeString);

      if (isNaN(scheduledDateTime.getTime())) {
        throw new Error('Invalid date or time selected');
      }

      if (scheduledDateTime <= new Date()) {
        throw new Error('Appointment must be scheduled for a future date and time');
      }

      onSubmit({ ...formData, scheduledDate: scheduledDateTime.toISOString() });
    } catch (error) {
      console.error('Form validation error:', error);
      throw error;
    }
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  const vehicleMake = profile?.vehicleMake || '';
  const vehicleModel = profile?.vehicleModel || '';
  const rawYear = Number(profile?.vehicleYear);
  const vehicleYear = profile?.vehicleYear && !isNaN(rawYear) ? String(rawYear) : '';

  return (
    <Modal onClose={onClose} title="Book Service Appointment" subtitle="Vehora Core System">
      <div className="w-full max-w-xl">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Date + Time side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Appointment Date</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>event</span>
                <input type="date" value={formData.scheduledDate} min={minDateString} required
                  onChange={(e) => handleChange('scheduledDate', e.target.value)}
                  className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Appointment Time</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>schedule</span>
                <input type="time" value={formData.scheduledTime} required
                  onChange={(e) => handleChange('scheduledTime', e.target.value)}
                  className={inputClass} min="08:00" max="17:00" />
              </div>
            </div>
          </div>

          {/* Service Type */}
          <div>
            <label className={labelClass}>Service Type</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>home_repair_service</span>
              <select value={formData.serviceType} required
                onChange={(e) => handleChange('serviceType', e.target.value)}
                className={selectClass}>
                <option value="">Select service type</option>
                {serviceTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 pointer-events-none" style={{ fontSize: '18px' }}>expand_more</span>
            </div>
          </div>

          {/* Vehicle Details */}
          <div>
            <label className={labelClass}>Vehicle Details</label>
            <div className="space-y-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>pin</span>
                <input type="text" placeholder="Vehicle Number — e.g. Ba 1 Cha 1234" value={formData.vehicleDetails}
                  onChange={(e) => handleChange('vehicleDetails', e.target.value)} required
                  className={inputClass} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>directions_car</span>
                  <input type="text"
                    placeholder={profileLoading ? 'Loading...' : 'Make'}
                    value={vehicleMake}
                    disabled
                    className={disabledInputClass} />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>drive_eta</span>
                  <input type="text"
                    placeholder={profileLoading ? 'Loading...' : 'Model'}
                    value={vehicleModel}
                    disabled
                    className={disabledInputClass} />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>calendar_today</span>
                  <input type="text"
                    placeholder={profileLoading ? 'Loading...' : 'Year'}
                    value={vehicleYear}
                    disabled
                    className={disabledInputClass} />
                </div>
              </div>
              <p className="text-xs text-slate-400">Enter your vehicle number above. Make, model, and year are pre-filled from your profile.</p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelClass}>Additional Notes (Optional)</label>
            <div className="relative">
              <span className="absolute left-3 top-4 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>notes</span>
              <textarea rows={3} placeholder="Describe any specific issues or requirements..." value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                className={textareaClass} />
            </div>
          </div>

          {/* Info Notice */}
          <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100 flex gap-3">
            <span className="material-symbols-outlined text-indigo-600" style={{ fontSize: '18px' }}>info</span>
            <p className="text-xs text-indigo-900 leading-relaxed">
              Appointments are subject to technician availability. A confirmation will be sent once approved.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1" disabled={isPending}>Cancel</Button>
            <Button type="submit" className="flex-[2]" disabled={isPending}>
              {isPending ? 'Booking...' : 'Book Appointment'}
            </Button>
          </div>

        </form>
      </div>
    </Modal>
  );
};

export const EditAppointmentModal = ({ appointment, onClose, onSubmit, isPending, serverError }) => {
  const [formData, setFormData] = useState({
    scheduledDate: appointment.scheduledDate,
    serviceType: appointment.serviceType,
    vehicleDetails: appointment.vehicleDetails,
    notes: appointment.notes || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, scheduledDate: new Date(formData.scheduledDate).toISOString() });
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  return (
    <Modal onClose={onClose} title="Update Appointment" subtitle="Vehora Core System">
      <div className="w-full max-w-xl">

        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500" />
            <span className="text-sm text-red-600">{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Appointment Date</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>event</span>
                <input type="date" min={minDateString} required
                  value={formData.scheduledDate.split('T')[0]}
                  onChange={(e) => {
                    const time = formData.scheduledDate.split('T')[1] || '10:00:00';
                    handleChange('scheduledDate', `${e.target.value}T${time}`);
                  }}
                  className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Service Type</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>home_repair_service</span>
                <select value={formData.serviceType} required
                  onChange={(e) => handleChange('serviceType', e.target.value)}
                  className={selectClass}>
                  {serviceTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 pointer-events-none" style={{ fontSize: '18px' }}>expand_more</span>
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass}>Vehicle Details</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>directions_car</span>
              <input type="text" value={formData.vehicleDetails} required
                onChange={(e) => handleChange('vehicleDetails', e.target.value)}
                className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Additional Notes (Optional)</label>
            <div className="relative">
              <span className="absolute left-3 top-4 material-symbols-outlined text-slate-400" style={{ fontSize: '18px' }}>notes</span>
              <textarea rows={3} value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                className={textareaClass} />
            </div>
          </div>

          <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100 flex gap-3">
            <span className="material-symbols-outlined text-indigo-600" style={{ fontSize: '18px' }}>info</span>
            <p className="text-xs text-indigo-900 leading-relaxed">
              Changes are subject to technician availability. A confirmation will be sent once approved.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} className="flex-1" disabled={isPending}>Cancel</Button>
            <Button type="submit" className="flex-[2]" disabled={isPending}>
              {isPending ? 'Updating...' : 'Update Appointment'}
            </Button>
          </div>

        </form>
      </div>
    </Modal>
  );
};

export const ViewAppointmentModal = ({ appointment, onClose }) => (
  <Modal onClose={onClose} title="Appointment Details" subtitle="Vehora Core System">
    <div className="w-full max-w-xl">
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '20px' }}>event</span>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Date & Time</p>
            <p className="font-medium text-[#0b1c30]">
              {new Date(appointment.scheduledDate).toLocaleDateString()} at{' '}
              {new Date(appointment.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '20px' }}>home_repair_service</span>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Service Type</p>
            <p className="font-medium text-[#0b1c30]">{appointment.serviceType}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '20px' }}>directions_car</span>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vehicle Details</p>
            <p className="font-medium text-[#0b1c30]">{appointment.vehicleDetails}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
          <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '20px' }}>info</span>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</p>
            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full mt-1 ${
              appointment.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
              appointment.status === 'Completed' ? 'bg-green-100 text-green-700' :
              'bg-red-100 text-red-700'
            }`}>{appointment.status}</span>
          </div>
        </div>

        {appointment.notes && (
          <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
            <span className="material-symbols-outlined text-indigo-500 mt-0.5" style={{ fontSize: '20px' }}>notes</span>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Notes</p>
              <p className="font-medium text-[#0b1c30]">{appointment.notes}</p>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button onClick={onClose} className="flex-1">Close</Button>
        </div>
      </div>
    </div>
  </Modal>
);