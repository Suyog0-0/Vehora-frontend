import { useState } from 'react';
import { Trophy, Users, AlertCircle } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import ReportTab from '../../components/customer/ReportTab';
import TopSpendersTab from '../../components/customer/TopSpendersTab';
import RegularsTab from '../../components/customer/RegularsTab';
import OverdueCreditsTab from '../../components/customer/OverdueCreditsTab';

const CustomerReportsPage = () => {
  const [tab, setTab] = useState('top-spenders');

  return (
    <div>
      <PageHeader
        title="Customer Reports"
        subtitle="Top spenders, regular customers, and overdue credit balances"
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <ReportTab icon={Trophy}       label="Top Spenders"      active={tab === 'top-spenders'} onClick={() => setTab('top-spenders')} />
        <ReportTab icon={Users}        label="Regular Customers"  active={tab === 'regulars'}     onClick={() => setTab('regulars')} />
        <ReportTab icon={AlertCircle}  label="Overdue Credits"    active={tab === 'overdue'}      onClick={() => setTab('overdue')} />
      </div>

      {tab === 'top-spenders' && <TopSpendersTab />}
      {tab === 'regulars'     && <RegularsTab />}
      {tab === 'overdue'      && <OverdueCreditsTab />}
    </div>
  );
};

export default CustomerReportsPage;
