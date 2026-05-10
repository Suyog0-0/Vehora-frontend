import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Minimum 6 characters'),
  confirmPassword: z.string(),
  phone: z.string().min(7, 'Phone number is required'),
  address: z.string().min(3, 'Address is required'),
  vehicleNumber: z.string().min(2, 'Vehicle number is required'),
  vehicleMake: z.string().min(2, 'Vehicle make is required'),
  vehicleModel: z.string().min(2, 'Vehicle model is required'),
  vehicleYear: z
    .number({ invalid_type_error: 'Please select a year' })
    .int()
    .min(1990, 'Min year 1990')
    .max(new Date().getFullYear() + 1, 'Invalid year'),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// ── Year Picker — native date input, extracts year from selected date ─────────
const YearPicker = ({ value, onChange, error }) => {
  const currentYear = new Date().getFullYear();

  // Convert stored year number → "YYYY-01-01" for the date input
  const dateValue = value ? `${value}-01-01` : '';

  const handleChange = (e) => {
    const raw = e.target.value; // "YYYY-MM-DD"
    if (!raw) { onChange(undefined); return; }
    const year = parseInt(raw.split('-')[0], 10);
    if (!isNaN(year) && year >= 1990 && year <= currentYear + 1) {
      onChange(year);
    }
  };

  return (
    <div className="relative">
      <span
        className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        style={{ fontSize: '17px', zIndex: 1 }}
      >
        calendar_month
      </span>
      <input
        type="date"
        value={dateValue}
        onChange={handleChange}
        min="1990-01-01"
        max={`${currentYear + 1}-12-31`}
        className={`w-full bg-slate-50 rounded-lg py-2.5 pl-10 pr-4 text-sm border transition-all outline-none
          ${error
            ? 'border-red-300 bg-red-50'
            : 'border-transparent focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 hover:bg-slate-100'
          }
          ${!value ? 'text-slate-400' : 'text-[#0b1c30] font-semibold'}`}
      />
    </div>
  );
};

// ── Field & Input ─────────────────────────────────────────────────────────────
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
      {label}
    </label>
    {children}
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

const InputField = ({ icon, error, ...props }) => (
  <div className="relative">
    {icon && (
      <span
        className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        style={{ fontSize: '17px' }}
      >
        {icon}
      </span>
    )}
    <input
      {...props}
      className={`w-full bg-slate-50 rounded-lg py-2.5 ${icon ? 'pl-10' : 'pl-4'} pr-4 text-sm border ${
        error ? 'border-red-300 bg-red-50' : 'border-transparent'
      } focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all`}
    />
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────────
const CustomerSignupPage = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { vehicleYear: undefined },
  });

  const nextStep = async () => {
    const fields = ['fullName', 'email', 'password', 'confirmPassword', 'phone', 'address'];
    const valid = await trigger(fields);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const { confirmPassword, ...payload } = data;
      await api.post('/auth/customer-register', payload);
      navigate('/login?registered=true');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6">
      <div className="w-full max-w-lg">

        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-600/30">
            <span className="material-symbols-outlined text-white text-3xl">build</span>
          </div>
          <h1 className="text-3xl font-black text-[#0b1c30] tracking-tight">Vehora</h1>
          <p className="text-sm text-slate-400 mt-1">Create your customer account</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-6">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step >= s ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'
                }`}
              >
                {step > s
                  ? <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check</span>
                  : s}
              </div>
              <span className={`text-xs font-medium ${step >= s ? 'text-indigo-600' : 'text-slate-400'}`}>
                {s === 1 ? 'Personal Info' : 'Vehicle Details'}
              </span>
              {s < 2 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-indigo-600' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-[0_20px_30px_-10px_rgba(19,27,46,0.1)]">

          {serverError && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>error</span>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>

            {/* ── Step 1: Personal Info ── */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-5">
                  <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>badge</span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Personal Information</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Field label="Full Name" error={errors.fullName?.message}>
                      <InputField {...register('fullName')} icon="person" placeholder="Ram Bahadur" error={errors.fullName} />
                    </Field>
                  </div>
                  <Field label="Email Address" error={errors.email?.message}>
                    <InputField {...register('email')} type="email" icon="mail" placeholder="ram@example.com" error={errors.email} />
                  </Field>
                  <Field label="Phone Number" error={errors.phone?.message}>
                    <InputField {...register('phone')} icon="phone" placeholder="+977 98XXXXXXXX" error={errors.phone} />
                  </Field>
                  <Field label="Password" error={errors.password?.message}>
                    <InputField {...register('password')} type="password" icon="lock" placeholder="Min 6 characters" error={errors.password} />
                  </Field>
                  <Field label="Confirm Password" error={errors.confirmPassword?.message}>
                    <InputField {...register('confirmPassword')} type="password" icon="lock_reset" placeholder="Repeat password" error={errors.confirmPassword} />
                  </Field>
                  <div className="col-span-2">
                    <Field label="Address" error={errors.address?.message}>
                      <InputField {...register('address')} icon="location_on" placeholder="Kathmandu, Nepal" error={errors.address} />
                    </Field>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={nextStep}
                  className="w-full mt-2 bg-indigo-600 text-white py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
                >
                  Continue to Vehicle Details →
                </button>
              </div>
            )}

            {/* ── Step 2: Vehicle Details ── */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-5">
                  <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>directions_car</span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Vehicle Details</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Field label="Vehicle Number Plate" error={errors.vehicleNumber?.message}>
                      <InputField {...register('vehicleNumber')} icon="pin" placeholder="Ba 1 Cha 1234" error={errors.vehicleNumber} />
                    </Field>
                  </div>
                  <Field label="Make (Brand)" error={errors.vehicleMake?.message}>
                    <InputField {...register('vehicleMake')} icon="garage" placeholder="Toyota" error={errors.vehicleMake} />
                  </Field>
                  <Field label="Model" error={errors.vehicleModel?.message}>
                    <InputField {...register('vehicleModel')} icon="directions_car" placeholder="Hilux" error={errors.vehicleModel} />
                  </Field>

                  <div className="col-span-2">
                    <Field label="Vehicle Year" error={errors.vehicleYear?.message}>
                      <Controller
                        name="vehicleYear"
                        control={control}
                        render={({ field }) => (
                          <YearPicker
                            value={field.value}
                            onChange={field.onChange}
                            error={errors.vehicleYear}
                          />
                        )}
                      />
                    </Field>
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-2 w-full bg-indigo-600 text-white py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Creating account…' : 'Create Account'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSignupPage;