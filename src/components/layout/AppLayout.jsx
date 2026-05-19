import { Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import Sidebar from './Sidebar';

const getTokenEmail = (token) => {
  if (!token) return '';

  try {
    const [, payload] = token.split('.');
    const base64 = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const parsed = JSON.parse(window.atob(base64));

    return (
      parsed.email ||
      parsed.emailaddress ||
      parsed['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
      ''
    );
  } catch {
    return '';
  }
};

const AppLayout = () => {
  const { token, user, logout } = useAuthStore();

  useQuery({
    queryKey: ['customerSessionCheck'],
    queryFn: async () => {
      const response = await api.get('/profile/customer');
      const tokenEmail = getTokenEmail(token).trim().toLowerCase();
      const profileEmail = response.data?.email?.trim().toLowerCase();

      if (tokenEmail && profileEmail && tokenEmail !== profileEmail) {
        logout();
        window.location.replace('/login?reauth=email-changed');
      }

      return { ok: true };
    },
    enabled: user?.role === 'Customer',
    refetchInterval: 1000,
    refetchIntervalInBackground: true,
    retry: false,
  });

  return (
    <div className="flex min-h-screen bg-[#f8f9ff]">
      <Sidebar />
      <main className="ml-64 flex-1 p-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
