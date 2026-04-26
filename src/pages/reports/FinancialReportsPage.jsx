import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Spinner, EmptyState } from '../../components/ui';

// Stat Card 
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-6 flex flex-col gap-4">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${colors[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
        <p className="text-2xl font-black text-[#0b1c30]">{value}</p>
      </div>
    </div>
  );
};

// Period Tabs 
const PeriodTab = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    {label}
  </button>
);

// Main Page 
const FinancialReportsPage = () => {
  const [period, setPeriod] = useState('monthly');

  // Daily state
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Monthly state
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  // Yearly state
  const [yearOnly, setYearOnly] = useState(new Date().getFullYear());

  // Build query key and URL based on period
  const queryKey = period === 'daily'
    ? ['reports', 'financial', 'daily', date]
    : period === 'monthly'
    ? ['reports', 'financial', 'monthly', year, month]
    : ['reports', 'financial', 'yearly', yearOnly];

  const queryFn = () => {
    if (period === 'daily')
      return api.get(`/reports/financial/daily?date=${date}`).then(r => r.data);
    if (period === 'monthly')
      return api.get(`/reports/financial/monthly?year=${year}&month=${month}`).then(r => r.data);
    return api.get(`/reports/financial/yearly?year=${yearOnly}`).then(r => r.data);
  };

  const { data, isLoading, refetch } = useQuery({ queryKey, queryFn });

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const months = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div>
      <PageHeader
        title="Financial Reports"
        subtitle="Daily, monthly, and yearly revenue, expenses and profit summary"
        action={
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-all"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        }
      />

      {/* Period Selector */}
      <div className="flex items-center gap-2 mb-6">
        <PeriodTab label="Daily" active={period === 'daily'} onClick={() => setPeriod('daily')} />
        <PeriodTab label="Monthly" active={period === 'monthly'} onClick={() => setPeriod('monthly')} />
        <PeriodTab label="Yearly" active={period === 'yearly'} onClick={() => setPeriod('yearly')} />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 mb-6 flex flex-wrap gap-4 items-end">
        <span className="material-symbols-outlined text-indigo-400">filter_list</span>

        {period === 'daily' && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
        )}

        {period === 'monthly' && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
              <select
                value={year}
                onChange={e => setYear(Number(e.target.value))}
                className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Month</label>
              <select
                value={month}
                onChange={e => setMonth(Number(e.target.value))}
                className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              >
                {months.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
              </select>
            </div>
          </>
        )}

        {period === 'yearly' && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
            <select
              value={yearOnly}
              onChange={e => setYearOnly(Number(e.target.value))}
              className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Report Results */}
      {isLoading ? (
        <Spinner />
      ) : data ? (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
            <StatCard icon={TrendingUp} label="Total Revenue" value={fmt(data.totalRevenue)} color="green" />
            <StatCard icon={TrendingDown} label="Total Expenses" value={fmt(data.totalExpenses)} color="red" />
            <StatCard
              icon={DollarSign}
              label="Net Profit"
              value={fmt(data.netProfit)}
              color={data.netProfit >= 0 ? 'indigo' : 'amber'}
            />
            <StatCard icon={BarChart3} label="Sales Invoices" value={data.totalSalesInvoices} color="indigo" />
          </div>

          {/* Summary Table */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <Calendar size={16} className="text-indigo-400" />
              <h3 className="text-sm font-bold text-[#0b1c30]">Period: {data.period}</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Metric</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-600">Total Revenue</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">{fmt(data.totalRevenue)}</td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-600">Total Expenses</td>
                  <td className="px-6 py-4 font-bold text-red-500">{fmt(data.totalExpenses)}</td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-600">Net Profit</td>
                  <td className={`px-6 py-4 font-black text-base ${data.netProfit >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>
                    {fmt(data.netProfit)}
                  </td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-600">Sales Invoices Count</td>
                  <td className="px-6 py-4 font-semibold text-[#0b1c30]">{data.totalSalesInvoices}</td>
                </tr>
                <tr className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-600">Purchase Invoices Count</td>
                  <td className="px-6 py-4 font-semibold text-[#0b1c30]">{data.totalPurchaseInvoices}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <EmptyState message="No data available for the selected period." />
      )}
    </div>
  );
};

export default FinancialReportsPage;
