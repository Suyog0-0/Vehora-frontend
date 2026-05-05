import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, RefreshCw, FileDown } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Spinner, EmptyState } from '../../components/ui';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── PDF Generator ────────────────────────────────────────────────────────────
const exportFinancialPDF = (data, period) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header background
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');

  // Brand name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Vehora Logistics Pro', 14, 16);

  // Report title
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Financial Report', 14, 26);

  // Period badge
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(pageWidth - 60, 8, 46, 14, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Period: ${data.period}`, pageWidth - 57, 17);

  // Generated date
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 48);

  // Summary stat boxes
  const fmt = (v) => `Rs. ${Number(v ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const stats = [
    { label: 'Total Revenue', value: fmt(data.totalRevenue), color: [16, 185, 129] },
    { label: 'Total Expenses', value: fmt(data.totalExpenses), color: [239, 68, 68] },
    { label: 'Net Profit', value: fmt(data.netProfit), color: data.netProfit >= 0 ? [79, 70, 229] : [245, 158, 11] },
    { label: 'Sales Invoices', value: String(data.totalSalesInvoices), color: [79, 70, 229] },
  ];

  const boxW = (pageWidth - 28 - 9) / 4;
  stats.forEach((s, i) => {
    const x = 14 + i * (boxW + 3);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, 54, boxW, 28, 3, 3, 'F');
    doc.setDrawColor(...s.color);
    doc.setLineWidth(0.8);
    doc.roundedRect(x, 54, boxW, 28, 3, 3, 'S');
    doc.setTextColor(...s.color);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(s.label.toUpperCase(), x + 4, 62);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 28, 48);
    doc.text(s.value, x + 4, 74);
  });

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 90, pageWidth - 14, 90);

  // Section title
  doc.setTextColor(11, 28, 48);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Summary', 14, 100);

  // Table
  autoTable(doc, {
    startY: 105,
    head: [['Metric', 'Value']],
    body: [
      ['Total Revenue', fmt(data.totalRevenue)],
      ['Total Expenses', fmt(data.totalExpenses)],
      ['Net Profit', fmt(data.netProfit)],
      ['Sales Invoices Count', String(data.totalSalesInvoices)],
      ['Purchase Invoices Count', String(data.totalPurchaseInvoices)],
    ],
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });

  // Footer
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, finalY, pageWidth - 28, 12, 'F');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a system-generated report from Vehora Logistics Pro.', 14 + 3, finalY + 7);

  doc.save(`Vehora_Financial_Report_${data.period}.pdf`);
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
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

// ─── Period Tab ───────────────────────────────────────────────────────────────
const PeriodTab = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    {label}
  </button>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const FinancialReportsPage = () => {
  const [period, setPeriod] = useState('monthly');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [yearOnly, setYearOnly] = useState(new Date().getFullYear());

  const queryKey = period === 'daily'
    ? ['reports', 'financial', 'daily', date]
    : period === 'monthly'
    ? ['reports', 'financial', 'monthly', year, month]
    : ['reports', 'financial', 'yearly', yearOnly];

  const queryFn = () => {
    if (period === 'daily') return api.get(`/reports/financial/daily?date=${date}`).then(r => r.data);
    if (period === 'monthly') return api.get(`/reports/financial/monthly?year=${year}&month=${month}`).then(r => r.data);
    return api.get(`/reports/financial/yearly?year=${yearOnly}`).then(r => r.data);
  };

  const { data, isLoading, refetch } = useQuery({ queryKey, queryFn });
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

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
                onClick={() => exportFinancialPDF(data, period)}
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
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all" />
          </div>
        )}
        {period === 'monthly' && (
          <>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
              <select value={year} onChange={e => setYear(Number(e.target.value))}
                className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Month</label>
              <select value={month} onChange={e => setMonth(Number(e.target.value))}
                className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
                {months.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
              </select>
            </div>
          </>
        )}
        {period === 'yearly' && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
            <select value={yearOnly} onChange={e => setYearOnly(Number(e.target.value))}
              className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Results */}
      {isLoading ? <Spinner /> : data ? (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
            <StatCard icon={TrendingUp} label="Total Revenue" value={fmt(data.totalRevenue)} color="green" />
            <StatCard icon={TrendingDown} label="Total Expenses" value={fmt(data.totalExpenses)} color="red" />
            <StatCard icon={DollarSign} label="Net Profit" value={fmt(data.netProfit)} color={data.netProfit >= 0 ? 'indigo' : 'amber'} />
            <StatCard icon={BarChart3} label="Sales Invoices" value={data.totalSalesInvoices} color="indigo" />
          </div>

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
                  <td className={`px-6 py-4 font-black text-base ${data.netProfit >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>{fmt(data.netProfit)}</td>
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
