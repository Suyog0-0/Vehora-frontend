import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, RefreshCw, FileDown } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Spinner, EmptyState } from '../../components/ui';
import StatCard from '../../components/financial/StatCard';
import PeriodTab from '../../components/financial/PeriodTab';
import PeriodFilter from '../../components/financial/PeriodFilter';
import FinancialSummaryTable from '../../components/financial/FinancialSummaryTable';
import exportFinancialPDF from '../../components/financial/exportFinancialPDF';

const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const FinancialReportsPage = () => {
  const [period, setPeriod] = useState('monthly');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [yearOnly, setYearOnly] = useState(new Date().getFullYear());

  const queryKey =
    period === 'daily'   ? ['reports', 'financial', 'daily', date] :
    period === 'monthly' ? ['reports', 'financial', 'monthly', year, month] :
                           ['reports', 'financial', 'yearly', yearOnly];

  const queryFn = () => {
    if (period === 'daily')   return api.get(`/reports/financial/daily?date=${date}`).then(r => r.data);
    if (period === 'monthly') return api.get(`/reports/financial/monthly?year=${year}&month=${month}`).then(r => r.data);
    return api.get(`/reports/financial/yearly?year=${yearOnly}`).then(r => r.data);
  };

  const { data, isLoading, refetch } = useQuery({ queryKey, queryFn });

  return (
    <div>
      <PageHeader
        title="Financial Reports"
        subtitle="Daily, monthly, and yearly revenue, expenses and profit summary"
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-all"
            >
              <RefreshCw size={15} /> Refresh
            </button>
            {data && (
              <button
                onClick={() => exportFinancialPDF(data)}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all"
              >
                <FileDown size={15} /> Export PDF
              </button>
            )}
          </div>
        }
      />

      {/* Period Selector */}
      <div className="flex items-center gap-2 mb-6">
        <PeriodTab label="Daily"   active={period === 'daily'}   onClick={() => setPeriod('daily')} />
        <PeriodTab label="Monthly" active={period === 'monthly'} onClick={() => setPeriod('monthly')} />
        <PeriodTab label="Yearly"  active={period === 'yearly'}  onClick={() => setPeriod('yearly')} />
      </div>

      {/* Filters */}
      <PeriodFilter
        period={period}
        date={date}       setDate={setDate}
        year={year}       setYear={setYear}
        month={month}     setMonth={setMonth}
        yearOnly={yearOnly} setYearOnly={setYearOnly}
      />

      {/* Results */}
      {isLoading ? (
        <Spinner />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
            <StatCard icon={TrendingUp}   label="Total Revenue"   value={fmt(data.totalRevenue)}  color="green" />
            <StatCard icon={TrendingDown} label="Total Expenses"  value={fmt(data.totalExpenses)} color="red" />
            <StatCard
              icon={DollarSign}
              label="Net Profit"
              value={fmt(data.netProfit)}
              color={data.netProfit >= 0 ? 'indigo' : 'amber'}
            />
            <StatCard icon={BarChart3} label="Sales Invoices" value={data.totalSalesInvoices} color="indigo" />
          </div>
          <FinancialSummaryTable data={data} fmt={fmt} />
        </>
      ) : (
        <EmptyState message="No data available for the selected period." />
      )}
    </div>
  );
};

export default FinancialReportsPage;
