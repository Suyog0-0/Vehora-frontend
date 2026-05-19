import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';

// ─── Schema ───────────────────────────────────────────────────────────────────
const schema = z
  .object({
    fullName: z
      .string()
      .min(1, 'Empty field found')
      .min(2, 'Invalid full name')
      .regex(/^[a-zA-Z\s]+$/, 'Invalid full name'),

    email: z
      .string()
      .min(1, 'Empty field found')
      .email('Invalid email address')
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'),

    password: z
      .string()
      .min(1, 'Empty field found')
      .min(6, 'Invalid password')
      .max(32, 'Invalid password')
      .regex(/[A-Z]/, 'Invalid password')
      .regex(/[0-9]/, 'Invalid password'),

    confirmPassword: z
      .string()
      .min(1, 'Empty field found'),

    phone: z
      .string()
      .min(1, 'Empty field found')
      .regex(/^\d+$/, 'Invalid phone number')
      .min(7, 'Invalid phone number')
      .max(10, 'Invalid phone number'),

    address: z
      .string()
      .min(1, 'Empty field found')
      .min(3, 'Invalid address'),

    vehicleNumber: z
      .string()
      .min(1, 'Empty field found')
      .min(2, 'Invalid vehicle number'),

    vehicleMake: z
      .string()
      .min(1, 'Empty field found')
      .min(2, 'Invalid vehicle make'),

    vehicleModel: z
      .string()
      .min(1, 'Empty field found')
      .min(2, 'Invalid vehicle model'),

    vehicleYear: z
      .number({ invalid_type_error: 'Empty field found' })
      .int()
      .min(1990, 'Invalid vehicle year')
      .max(new Date().getFullYear() + 1, 'Invalid vehicle year'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Invalid confirm password',
    path: ['confirmPassword'],
  });

// ─── Step 1 fields ────────────────────────────────────────────────────────────
const STEP1_FIELDS = ['fullName', 'email', 'password', 'confirmPassword', 'phone', 'address'];

// ─── Year Picker ──────────────────────────────────────────────────────────────
const YearPicker = ({ value, onChange, error }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1990 + 2 }, (_, i) => currentYear + 1 - i);

  return (
    <div className="relative">
      <span
        className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        style={{ fontSize: '17px', zIndex: 1 }}
      >
        calendar_month
      </span>
      <select
        value={value ?? ''}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val ? parseInt(val, 10) : undefined);
        }}
        className={`w-full appearance-none bg-slate-50 rounded-lg py-2.5 pl-10 pr-8 text-sm border transition-all outline-none
          ${error
            ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-1 focus:ring-red-300'
            : 'border-transparent focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 hover:bg-slate-100'
          }
          ${!value ? 'text-slate-400' : 'text-[#0b1c30] font-semibold'}`}
      >
        <option value="">Select year…</option>
        {years.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
      <span
        className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        style={{ fontSize: '16px' }}
      >
        expand_more
      </span>
    </div>
  );
};

// ─── Field wrapper ────────────────────────────────────────────────────────────
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
      {label}
    </label>
    {children}
    {error && (
      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
        <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>error</span>
        {error}
      </p>
    )}
  </div>
);

// ─── Input field ──────────────────────────────────────────────────────────────
const InputField = ({ icon, error, ...props }) => (
  <div className="relative">
    {icon && (
      <span
        className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        style={{ fontSize: '17px' }}
      >
        {icon}
      </span>
    )}
    <input
      {...props}
      className={`w-full bg-slate-50 rounded-lg py-2.5 ${icon ? 'pl-10' : 'pl-4'} pr-4 text-sm border transition-all outline-none
        ${error
          ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-1 focus:ring-red-300'
          : 'border-transparent focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 hover:bg-slate-100'
        }`}
    />
  </div>
);

// ─── Step indicator ───────────────────────────────────────────────────────────
const StepIndicator = ({ step }) => (
  <div className="flex items-center gap-2 mb-6">
    {[
      { num: 1, label: 'Personal Info' },
      { num: 2, label: 'Vehicle Details' },
    ].map((s, i, arr) => (
      <div key={s.num} className="flex items-center gap-2 flex-1">
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all flex-shrink-0 ${
            step > s.num
              ? 'bg-indigo-600 text-white'
              : step === s.num
              ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
              : 'bg-slate-200 text-slate-400'
          }`}
        >
          {step > s.num
            ? <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check</span>
            : s.num}
        </div>
        <span className={`text-xs font-semibold whitespace-nowrap ${step >= s.num ? 'text-indigo-600' : 'text-slate-400'}`}>
          {s.label}
        </span>
        {i < arr.length - 1 && (
          <div className={`flex-1 h-0.5 rounded-full ${step > s.num ? 'bg-indigo-600' : 'bg-slate-200'}`} />
        )}
      </div>
    ))}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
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
    mode: 'onTouched',
  });

  // Validates Step 1 fields before moving to Step 2
  const handleNext = async () => {
    const valid = await trigger(STEP1_FIELDS);
    if (valid) setStep(2);
  };

  const onSubmit = async (data) => {
    setServerError('');
    try {
      // Destructure out confirmPassword so it is not sent to the API.
      // Prefixed with _ to satisfy ESLint no-unused-vars rule.
      const { confirmPassword: _confirmPassword, ...payload } = data;
      await api.post('/auth/customer-register', payload);
      navigate('/login?registered=true');
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      setServerError(message);
      setStep(message.toLowerCase().includes('vehicle') ? 2 : 1);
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

        <StepIndicator step={step} />

        <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-[0_20px_30px_-10px_rgba(19,27,46,0.1)]">

          {/* Server error banner */}
          {serverError && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>error</span>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            {/* ── Step 1: Personal Info ─────────────────────────────────── */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-5">
                  <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>badge</span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Personal Information</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Field label="Full Name" error={errors.fullName?.message}>
                      <InputField
                        {...register('fullName')}
                        icon="person"
                        placeholder="Ram Bahadur"
                        error={errors.fullName}
                      />
                    </Field>
                  </div>

                  <Field label="Email Address" error={errors.email?.message}>
                    <InputField
                      {...register('email')}
                      type="email"
                      icon="mail"
                      placeholder="ram@example.com"
                      error={errors.email}
                    />
                  </Field>

                  <Field label="Phone Number" error={errors.phone?.message}>
                    <InputField
                      {...register('phone')}
                      icon="phone"
                      placeholder="98XXXXXXXX"
                      error={errors.phone}
                      inputMode="numeric"
                      maxLength={10}
                      onKeyDown={(e) => {
                        const allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
                        if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) {
                          e.preventDefault();
                        }
                      }}
                    />
                  </Field>

                  <Field label="Password" error={errors.password?.message}>
                    <InputField
                      {...register('password')}
                      type="password"
                      icon="lock"
                      placeholder="Enter password"
                      error={errors.password}
                    />
                    {!errors.password && (
                      <p className="mt-1 text-xs text-slate-400">
                        6–32 characters · at least one uppercase letter · at least one number
                      </p>
                    )}
                  </Field>

                  <Field label="Confirm Password" error={errors.confirmPassword?.message}>
                    <InputField
                      {...register('confirmPassword')}
                      type="password"
                      icon="lock_reset"
                      placeholder="Repeat password"
                      error={errors.confirmPassword}
                    />
                  </Field>

                  <div className="col-span-2">
                    <Field label="Address" error={errors.address?.message}>
                      <InputField
                        {...register('address')}
                        icon="location_on"
                        placeholder="Kathmandu, Nepal"
                        error={errors.address}
                      />
                    </Field>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full mt-2 bg-indigo-600 text-white py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-md shadow-indigo-600/20"
                >
                  Continue to Vehicle Details →
                </button>
              </div>
            )}

            {/* ── Step 2: Vehicle Details ───────────────────────────────── */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-5">
                  <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>directions_car</span>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Vehicle Details</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Field label="Vehicle Number Plate" error={errors.vehicleNumber?.message}>
                      <InputField
                        {...register('vehicleNumber')}
                        icon="pin"
                        placeholder="Ba 1 Cha 1234"
                        error={errors.vehicleNumber}
                      />
                    </Field>
                  </div>

                  <Field label="Make (Brand)" error={errors.vehicleMake?.message}>
                    <InputField
                      {...register('vehicleMake')}
                      icon="garage"
                      placeholder="Toyota"
                      error={errors.vehicleMake}
                    />
                  </Field>

                  <Field label="Model" error={errors.vehicleModel?.message}>
                    <InputField
                      {...register('vehicleModel')}
                      icon="directions_car"
                      placeholder="Hilux"
                      error={errors.vehicleModel}
                    />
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
                    className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-lg text-sm font-bold hover:bg-slate-200 active:bg-slate-300 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-[2] bg-indigo-600 text-white py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 active:bg-indigo-800 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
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
