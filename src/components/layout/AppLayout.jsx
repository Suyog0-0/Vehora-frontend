import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const AppLayout = () => (
  <div className="flex min-h-screen bg-[#f8f9ff]">
    <Sidebar />
    <main className="ml-64 flex-1 p-10">
      <Outlet />
    </main>
  </div>
);

export default AppLayout;