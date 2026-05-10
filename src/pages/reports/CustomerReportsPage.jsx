import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, AlertCircle, FileDown } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import ReportTab from '../../components/customer/ReportTab';
import TopSpendersTab from '../../components/customer/TopSpendersTab';
import RegularsTab from '../../components/customer/RegularsTab';
import OverdueCreditsTab from '../../components/customer/OverdueCreditsTab';
import { exportAllReportsPDF } from '../../components/customer/exportCustomerPDF';
import api from '../../api/axios';

const CustomerReportsPage = () => {
  const [tab, setTab] = useState('top-spenders');

  // Background queries — feed the "Export All" button.
  // These use the same query keys as the individual tabs so React Query
  // serves them from cache when those tabs have already been visited.
  const { data: topSpendersData } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', 10],
    queryFn: () => api.get('/reports/customers/top-spenders?top=10').then(r => r.data),
  });
  const { data: regularsData } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });
  const { data: overdueData } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });

  // Show the button only once all three datasets are ready
  const allLoaded = !!topSpendersData && !!regularsData && !!overdueData;

  return (
    <div>
      <PageHeader
        title="Customer Reports"
        subtitle="Top spenders, regular customers, and overdue credit balances"
        action={
          allLoaded && (
            <button
              onClick={() => exportAllReportsPDF(topSpendersData, regularsData, overdueData)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
            >
              <FileDown size={15} /> Export All Reports
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <ReportTab icon={Trophy}      label="Top Spenders"     active={tab === 'top-spenders'} onClick={() => setTab('top-spenders')} />
        <ReportTab icon={Users}       label="Regular Customers" active={tab === 'regulars'}     onClick={() => setTab('regulars')} />
        <ReportTab icon={AlertCircle} label="Overdue Credits"   active={tab === 'overdue'}      onClick={() => setTab('overdue')} />
      </div>

      {tab === 'top-spenders' && <TopSpendersTab />}
      {tab === 'regulars'     && <RegularsTab />}
      {tab === 'overdue'      && <OverdueCreditsTab />}
    </div>
  );
};

export default CustomerReportsPage;