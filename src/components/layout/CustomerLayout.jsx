import { Outlet } from 'react-router-dom';
import CustomerSidebar from './CustomerSidebar';

const CustomerLayout = () => (
  <div className="flex min-h-screen bg-[#f8f9ff]">
    <CustomerSidebar />
    <main className="ml-64 flex-1 p-10">
      <Outlet />
    </main>
  </div>
);

export default CustomerLayout;
