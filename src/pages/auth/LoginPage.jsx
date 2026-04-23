import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Wrench } from 'lucide-react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Button, Field, Input, ErrorMsg } from '../../components/ui';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const res = await api.post('/auth/login', data);
      const { token, role, fullName, staffId } = res.data;
      login(token, { role, fullName, staffId });
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600">
            <Wrench size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Vehora</h1>
          <p className="text-sm text-gray-400">Vehicle Parts Management</p>
        </div>

        <div className="rounded-2xl bg-gray-900 p-8 shadow-xl">
          <h2 className="mb-6 text-lg font-semibold text-white">Sign in</h2>
          {serverError && <div className="mb-4"><ErrorMsg message={serverError} /></div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label={<span className="text-gray-300">Email</span>} error={errors.email?.message}>
              <input {...register('email')} type="email" placeholder="admin@vehora.com"
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </Field>
            <Field label={<span className="text-gray-300">Password</span>} error={errors.password?.message}>
              <input {...register('password')} type="password" placeholder="••••••••"
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
            </Field>
            <Button type="submit" disabled={isSubmitting} className="w-full justify-center">
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>
          <p className="mt-4 text-center text-xs text-gray-500">Default: admin@vehora.com / Admin@123</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;