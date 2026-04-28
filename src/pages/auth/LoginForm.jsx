// src/pages/auth/LoginForm.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const LoginForm = () => {
  console.log('API baseURL:', api.defaults.baseURL);
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState('staff'); // 'staff' | 'customer'
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const endpoint = loginType === 'customer' ? '/auth/customer-login' : '/auth/login';
      
      console.log('=== LOGIN DEBUG ===');
      console.log('Endpoint:', endpoint);
      console.log('Base URL:', api.defaults.baseURL);
      console.log('Full URL:', `${api.defaults.baseURL}${endpoint}`);
      console.log('Payload:', data);
      
      const res = await api.post(endpoint, data);
      
      console.log('Response status:', res.status);
      console.log('Response data:', res.data);
      
      const { token, role, fullName, staffId } = res.data;
      login(token, { role, fullName, staffId });
      navigate('/dashboard');
    } catch (err) {
      console.log('=== LOGIN ERROR ===');
      console.log('Error object:', err);
      console.log('Error message:', err.message);
      console.log('Error code:', err.code);
      console.log('Response:', err.response);
      console.log('Response status:', err.response?.status);
      console.log('Response data:', err.response?.data);
      console.log('Request config:', err.config);
      console.log('Request URL:', err.config?.url);
      console.log('Request baseURL:', err.config?.baseURL);
      
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setServerError(`Network error — cannot reach server. Is it running on ${api.defaults.baseURL}?`);
      } else {
        setServerError(
          `[${err.response?.status}] ${err.response?.data?.message || err.message}`
        );
      }
    }
  };

  return (
    <div className="bg-white rounded-xl p-10 border border-slate-100 shadow-[0_20px_30px_-10px_rgba(19,27,46,0.15)]">
      <h2 className="text-2xl font-bold text-[#0b1c30] mb-1">Welcome back</h2>
      <p className="text-sm text-slate-400 mb-6">Enter your credentials to access the dashboard.</p>

      {/* Login type toggle */}
      <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setLoginType('staff')}
          className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
            loginType === 'staff'
              ? 'bg-white text-indigo-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Staff / Admin
        </button>
        <button
          type="button"
          onClick={() => setLoginType('customer')}
          className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
            loginType === 'customer'
              ? 'bg-white text-indigo-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Customer
        </button>
      </div>

      {serverError && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>error</span>
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Email Address
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>mail</span>
            <input
              {...register('email')}
              type="email"
              placeholder={loginType === 'customer' ? 'customer@gmail.com' : 'name@vehora.com'}
              className="w-full bg-slate-50 rounded-lg py-3 pl-11 pr-4 text-sm border border-transparent focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Password
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: '18px' }}>lock</span>
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className="w-full bg-slate-50 rounded-lg py-3 pl-11 pr-4 text-sm border border-transparent focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50 mt-2">
          {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-400">
          {loginType === 'customer'
            ? 'Not registered? Contact your service center.'
            : "Don't have an account? "
          }
          {loginType === 'staff' && (
            <span className="text-indigo-600 font-semibold">Contact Administrator</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default LoginForm;