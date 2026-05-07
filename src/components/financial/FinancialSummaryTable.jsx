import { Calendar } from 'lucide-react';

const FinancialSummaryTable = ({ data, fmt }) => (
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
);

export default FinancialSummaryTable;
