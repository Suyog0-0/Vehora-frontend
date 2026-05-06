import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, AlertCircle, Eye, X, ChevronDown, ChevronUp, FileDown } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, EmptyState, Button } from '../../components/ui';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ─── PDF Helpers ──────────────────────────────────────────────────────────────
const addPDFHeader = (doc, title, subtitle) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Vehora Logistics Pro', 14, 16);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Customer Reports', 14, 26);
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(pageWidth - 70, 8, 56, 14, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(title, pageWidth - 67, 17);
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 14, 48);
  doc.setTextColor(11, 28, 48);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(subtitle, 14, 60);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 65, pageWidth - 14, 65);
};

const addPDFFooter = (doc) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, finalY, pageWidth - 28, 12, 'F');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a system-generated report from Vehora Logistics Pro.', 17, finalY + 7);
};

const exportTopSpendersPDF = (data) => {
  const doc = new jsPDF();
  const fmt = (v) => `Rs. ${Number(v ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  addPDFHeader(doc, 'Top Spenders', 'Top Customers by Total Spending');
  autoTable(doc, {
    startY: 70,
    head: [['Rank', 'Customer Name', 'Phone', 'Email', 'Total Spent', 'Invoices']],
    body: data.map((c, i) => [i + 1, c.fullName, c.phone, c.email, fmt(c.totalSpent), c.totalInvoices]),
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 0: { halign: 'center', cellWidth: 15 }, 4: { halign: 'right', fontStyle: 'bold' }, 5: { halign: 'center' } },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addPDFFooter(doc);
  doc.save(`Vehora_Top_Spenders_${new Date().toISOString().split('T')[0]}.pdf`);
};

const exportRegularsPDF = (data) => {
  const doc = new jsPDF();
  addPDFHeader(doc, 'Regular Customers', 'Customers with 3 or More Purchases');
  autoTable(doc, {
    startY: 70,
    head: [['Customer Name', 'Phone', 'Email', 'Total Purchases', 'Last Purchase']],
    body: data.map(c => [
      c.fullName, c.phone, c.email,
      `${c.purchaseCount} purchases`,
      new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    ]),
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 3: { halign: 'center' }, 4: { halign: 'center' } },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addPDFFooter(doc);
  doc.save(`Vehora_Regular_Customers_${new Date().toISOString().split('T')[0]}.pdf`);
};

const exportOverduePDF = (data) => {
  const doc = new jsPDF();
  const fmt = (v) => `Rs. ${Number(v ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  addPDFHeader(doc, 'Overdue Credits', 'Customers with Unpaid Invoices Older Than 1 Month');
  autoTable(doc, {
    startY: 70,
    head: [['Customer Name', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since']],
    body: data.map(c => [c.fullName, c.phone, c.email, fmt(c.outstandingAmount), `${c.oldestOverdueDays} days ago`]),
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: { 3: { halign: 'right', fontStyle: 'bold', textColor: [220, 38, 38] }, 4: { halign: 'center' } },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addPDFFooter(doc);
  doc.save(`Vehora_Overdue_Credits_${new Date().toISOString().split('T')[0]}.pdf`);
};

// ─── Invoice Details Modal ────────────────────────────────────────────────────
const InvoiceDetailsModal = ({ customerId, customerName, onClose }) => {
  const [expandedId, setExpandedId] = useState(null);
  const { data: invoices, isLoading } = useQuery({
    queryKey: ['customer-invoices', customerId],
    queryFn: () => api.get('/salesinvoices').then(r => r.data.filter(inv => inv.customerId === customerId)),
  });

  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const ONE_MONTH_AGO = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const getStatus = (inv) => {
    if (inv.isPaid) return { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' };
    if (new Date(inv.invoiceDate) < ONE_MONTH_AGO) return { label: 'Overdue', cls: 'bg-red-100 text-red-700' };
    return { label: 'Unpaid', cls: 'bg-amber-100 text-amber-700' };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">
        <div className="px-8 py-6 border-b border-slate-100 flex items-start justify-between flex-shrink-0">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1">Invoice History</p>
            <h2 className="text-xl font-black text-[#0b1c30]">{customerName}</h2>
            {!isLoading && invoices && <p className="text-sm text-slate-400 mt-0.5">{invoices.length} invoice(s) found</p>}
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 px-8 py-6 space-y-3">
          {isLoading ? <Spinner /> : !invoices || invoices.length === 0 ? (
            <EmptyState message="No invoices found for this customer." />
          ) : invoices.map((inv) => {
            const status = getStatus(inv);
            const isOpen = expandedId === inv.id;
            return (
              <div key={inv.id} className="rounded-xl border border-slate-200 overflow-hidden">
                <button
                  onClick={() => setExpandedId(isOpen ? null : inv.id)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-[#0b1c30] text-sm">Invoice #{inv.id}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${status.cls}`}>{status.label}</span>
                    <span className="text-xs text-slate-400">
                      {new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-black text-indigo-600">{fmt(inv.totalAmount)}</span>
                    {isOpen ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-5 py-5 border-t border-slate-100 space-y-4 bg-white">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 rounded-l-lg">Part</th>
                          <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Qty</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Unit Price</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400 rounded-r-lg">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {inv.items?.map((item) => (
                          <tr key={item.id}>
                            <td className="px-4 py-3 font-medium text-[#0b1c30]">{item.partName}</td>
                            <td className="px-4 py-3 text-center text-slate-500">{item.quantity}</td>
                            <td className="px-4 py-3 text-right text-slate-500">{fmt(item.unitPrice)}</td>
                            <td className="px-4 py-3 text-right font-semibold text-[#0b1c30]">{fmt(item.totalPrice)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between text-sm text-slate-500">
                        <span>Subtotal</span><span>{fmt(inv.subTotal)}</span>
                      </div>
                      {Number(inv.discountAmount) > 0 && (
                        <div className="flex justify-between text-sm text-emerald-600 font-medium">
                          <span>Loyalty Discount (10%)</span><span>- {fmt(inv.discountAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                        <span className="text-sm font-bold text-[#0b1c30]">Total</span>
                        <span className="text-lg font-black text-indigo-600">{fmt(inv.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end flex-shrink-0">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
};

// ─── Tab Button ───────────────────────────────────────────────────────────────
const Tab = ({ icon: Icon, label, active, onClick }) => (
  <button onClick={onClick}
    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}>
    <Icon size={15} />{label}
  </button>
);

// ─── Mini Stat ────────────────────────────────────────────────────────────────
const MiniStat = ({ label, value, color }) => {
  const colors = { indigo: 'bg-indigo-50 text-indigo-600', green: 'bg-emerald-50 text-emerald-600', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600' };
  return (
    <div className={`rounded-xl px-5 py-4 ${colors[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">{label}</p>
      <p className="text-xl font-black">{value}</p>
    </div>
  );
};

// ─── Top Spenders Tab ─────────────────────────────────────────────────────────
const TopSpendersTab = () => {
  const [top, setTop] = useState(10);
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'top-spenders', top],
    queryFn: () => api.get(`/reports/customers/top-spenders?top=${top}`).then(r => r.data),
  });
  const totalRevenue = data?.reduce((sum, c) => sum + c.totalSpent, 0) ?? 0;

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <MiniStat label="Customers Shown" value={data.length} color="indigo" />
          <MiniStat label="Total Revenue" value={fmt(totalRevenue)} color="green" />
          <MiniStat label="Top Spender" value={fmt(data[0]?.totalSpent)} color="amber" />
        </div>
      )}
      <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 flex items-end gap-4">
        <span className="material-symbols-outlined text-indigo-400">filter_list</span>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Show Top</label>
          <select value={top} onChange={e => setTop(Number(e.target.value))}
            className="rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all">
            {[5, 10, 20, 50].map(n => <option key={n} value={n}>Top {n}</option>)}
          </select>
        </div>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Top {top} Customers by Spending</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button onClick={() => exportTopSpendersPDF(data)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-600/20">
                  <FileDown size={13} /> Export PDF
                </button>
              )}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>{['Rank', 'Customer', 'Phone', 'Total Spent', 'Invoices', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No data found." /></td></tr>
                : data?.map((c, i) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                        i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
                      }`}>{i + 1}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0b1c30]">{c.fullName}</p>
                      <p className="text-xs text-slate-400">{c.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">{fmt(c.totalSpent)}</td>
                    <td className="px-6 py-4"><Badge color="violet">{c.totalInvoices} invoices</Badge></td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Regular Customers Tab ────────────────────────────────────────────────────
const RegularsTab = () => {
  const [selected, setSelected] = useState(null);
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'regulars'],
    queryFn: () => api.get('/reports/customers/regulars').then(r => r.data),
  });

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Regular Customers" value={data.length} color="indigo" />
          <MiniStat label="Most Purchases" value={`${data[0]?.purchaseCount} visits`} color="green" />
        </div>
      )}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-indigo-500" style={{ fontSize: '18px' }}>info</span>
        <p className="text-sm text-indigo-700 font-medium">Customers with <span className="font-black">3 or more purchases</span> are considered regular customers.</p>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Regular Customers</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button onClick={() => exportRegularsPDF(data)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-600/20">
                  <FileDown size={13} /> Export PDF
                </button>
              )}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>{['Customer', 'Phone', 'Email', 'Total Purchases', 'Last Purchase', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No regular customers found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4"><Badge color="green">{c.purchaseCount} purchases</Badge></td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Overdue Credits Tab ──────────────────────────────────────────────────────
const OverdueCreditsTab = () => {
  const [selected, setSelected] = useState(null);
  const fmt = (val) => `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'customers', 'overdue-credits'],
    queryFn: () => api.get('/reports/customers/overdue-credits').then(r => r.data),
  });
  const totalOutstanding = data?.reduce((sum, c) => sum + c.outstandingAmount, 0) ?? 0;

  return (
    <div className="space-y-4">
      {data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Overdue Customers" value={data.length} color="red" />
          <MiniStat label="Total Outstanding" value={fmt(totalOutstanding)} color="amber" />
        </div>
      )}
      <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-red-500" style={{ fontSize: '18px' }}>warning</span>
        <p className="text-sm text-red-700 font-medium">Customers with <span className="font-black">unpaid invoices older than 1 month</span>.</p>
      </div>
      {isLoading ? <Spinner /> : (
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0b1c30]">Overdue Credit Customers</h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{data?.length ?? 0} records</span>
              {data && data.length > 0 && (
                <button onClick={() => exportOverduePDF(data)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-600/20">
                  <FileDown size={13} /> Export PDF
                </button>
              )}
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left border-b border-slate-100">
              <tr>{['Customer', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since', 'Actions'].map(h => (
                <th key={h} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No overdue credits found." /></td></tr>
                : data?.map((c) => (
                  <tr key={c.customerId} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#0b1c30]">{c.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4 font-bold text-red-600">{fmt(c.outstandingAmount)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-xs font-bold">{c.oldestOverdueDays} days ago</span>
                    </td>
                    <td className="px-6 py-4">
                      <Button size="sm" variant="secondary" onClick={() => setSelected({ customerId: c.customerId, customerName: c.fullName })}>
                        <Eye size={13} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && <InvoiceDetailsModal customerId={selected.customerId} customerName={selected.customerName} onClose={() => setSelected(null)} />}
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const CustomerReportsPage = () => {
  const [tab, setTab] = useState('top-spenders');
  return (
    <div>
      <PageHeader title="Customer Reports" subtitle="Top spenders, regular customers, and overdue credit balances" />
      <div className="flex items-center gap-2 mb-6">
        <Tab icon={Trophy} label="Top Spenders" active={tab === 'top-spenders'} onClick={() => setTab('top-spenders')} />
        <Tab icon={Users} label="Regular Customers" active={tab === 'regulars'} onClick={() => setTab('regulars')} />
        <Tab icon={AlertCircle} label="Overdue Credits" active={tab === 'overdue'} onClick={() => setTab('overdue')} />
      </div>
      {tab === 'top-spenders' && <TopSpendersTab />}
      {tab === 'regulars' && <RegularsTab />}
      {tab === 'overdue' && <OverdueCreditsTab />}
    </div>
  );
};

export default CustomerReportsPage;
