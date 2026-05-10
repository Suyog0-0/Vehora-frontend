import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, ChevronDown, ChevronUp, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../../api/axios';
import { Button, Spinner, EmptyState } from '../ui';

// ── Constants ─────────────────────────────────────────────────────────────────
const ONE_MONTH_AGO = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

const fmt = (val) =>
  `Rs. ${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const getStatus = (inv) => {
  if (inv.isPaid) return { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' };
  if (new Date(inv.invoiceDate) < ONE_MONTH_AGO)
    return { label: 'Overdue', cls: 'bg-red-100 text-red-700' };
  return { label: 'Unpaid', cls: 'bg-amber-100 text-amber-700' };
};

// ── PDF Export ────────────────────────────────────────────────────────────────
const exportInvoicesPDF = (customerName, invoices) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Vehora Logistics Pro', 14, 16);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Customer Invoice History', 14, 26);
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(pageWidth - 50, 8, 36, 14, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoices', pageWidth - 45, 17);

  doc.setTextColor(11, 28, 48);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`Customer: ${customerName}`, 14, 52);
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    14, 60
  );
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 65, pageWidth - 14, 65);

  let currentY = 70;

  invoices.forEach((inv, index) => {
    const status = inv.isPaid ? 'PAID'
      : new Date(inv.invoiceDate) < ONE_MONTH_AGO ? 'OVERDUE' : 'UNPAID';
    const statusColor = inv.isPaid ? [16, 185, 129]
      : new Date(inv.invoiceDate) < ONE_MONTH_AGO ? [239, 68, 68] : [245, 158, 11];

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, currentY, pageWidth - 28, 14, 2, 2, 'F');
    doc.setTextColor(11, 28, 48);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Invoice #${inv.id}`, 18, currentY + 9);
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(
      new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      70, currentY + 9
    );
    doc.setFillColor(...statusColor);
    doc.roundedRect(pageWidth - 50, currentY + 3, 32, 8, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(status, pageWidth - 44, currentY + 8.5);
    currentY += 18;

    autoTable(doc, {
      startY: currentY,
      head: [['Part Name', 'Qty', 'Unit Price', 'Total']],
      body: inv.items?.map(item => [item.partName, item.quantity, fmt(item.unitPrice), fmt(item.totalPrice)]) ?? [],
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' }, 3: { halign: 'right', fontStyle: 'bold' } },
      margin: { left: 14, right: 14 },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
    currentY = doc.lastAutoTable.finalY + 2;

    const summaryRows = [['Subtotal', fmt(inv.subTotal)]];
    if (Number(inv.discountAmount) > 0) summaryRows.push(['Loyalty Discount (10%)', `- ${fmt(inv.discountAmount)}`]);
    summaryRows.push(['Total', fmt(inv.totalAmount)]);

    autoTable(doc, {
      startY: currentY,
      body: summaryRows,
      theme: 'plain',
      bodyStyles: { fontSize: 8, textColor: [51, 65, 85] },
      columnStyles: {
        0: { cellWidth: pageWidth - 80, halign: 'right', textColor: [100, 116, 139] },
        1: { cellWidth: 40, halign: 'right', fontStyle: 'bold' },
      },
      didParseCell: (data) => {
        if (data.row.index === summaryRows.length - 1) {
          data.cell.styles.textColor = [79, 70, 229];
          data.cell.styles.fontSize = 10;
          data.cell.styles.fontStyle = 'bold';
        }
        if (summaryRows[data.row.index]?.[0]?.includes('Discount'))
          data.cell.styles.textColor = [16, 185, 129];
      },
      margin: { left: 14, right: 14 },
    });
    currentY = doc.lastAutoTable.finalY + 8;

    if (index < invoices.length - 1) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.line(14, currentY, pageWidth - 14, currentY);
      currentY += 8;
      if (currentY > 260) { doc.addPage(); currentY = 20; }
    }
  });

  const finalY = currentY + 6;
  if (finalY < 275) {
    doc.setFillColor(248, 250, 252);
    doc.rect(14, finalY, pageWidth - 28, 12, 'F');
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('This is a system-generated report from Vehora Logistics Pro.', 17, finalY + 7);
  }

  doc.save(`Vehora_Invoices_${customerName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
};

// ── Modal Component ───────────────────────────────────────────────────────────
const InvoiceDetailsModal = ({ customerId, customerName, onClose }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['customer-invoices', customerId],
    queryFn: () =>
      api.get('/salesinvoices').then(r => r.data.filter(inv => inv.customerId === customerId)),
  });

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!invoices) return;
    if (selectedIds.size === invoices.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(invoices.map(inv => inv.id)));
    }
  };

  const handleExport = () => {
    if (!invoices) return;
    const toExport = selectedIds.size > 0
      ? invoices.filter(inv => selectedIds.has(inv.id))
      : invoices;
    exportInvoicesPDF(customerName, toExport);
  };

  const allSelected = invoices && selectedIds.size === invoices.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]">

        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-start justify-between flex-shrink-0">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1">Invoice History</p>
            <h2 className="text-xl font-black text-[#0b1c30]">{customerName}</h2>
            {!isLoading && invoices && (
              <p className="text-sm text-slate-400 mt-0.5">{invoices.length} invoice(s) found</p>
            )}
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Select All bar */}
        {!isLoading && invoices && invoices.length > 0 && (
          <div className="px-8 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-3 flex-shrink-0">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-500">
              {selectedIds.size > 0
                ? `${selectedIds.size} invoice(s) selected for export`
                : 'Select invoices to export (or export all)'}
            </span>
          </div>
        )}

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-8 py-6 space-y-3">
          {isLoading ? (
            <Spinner />
          ) : !invoices || invoices.length === 0 ? (
            <EmptyState message="No invoices found for this customer." />
          ) : (
            invoices.map((inv) => {
              const status = getStatus(inv);
              const isOpen = expandedId === inv.id;
              const isSelected = selectedIds.has(inv.id);

              return (
                <div
                  key={inv.id}
                  className={`rounded-xl border overflow-hidden transition-all ${
                    isSelected ? 'border-indigo-300 shadow-sm shadow-indigo-100' : 'border-slate-200'
                  }`}
                >
                  {/* Collapsible Row */}
                  <div className="flex items-center bg-slate-50 hover:bg-slate-100 transition-colors">
                    {/* Checkbox */}
                    <div className="pl-4 pr-2 flex-shrink-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(inv.id)}
                        className="w-4 h-4 accent-indigo-600 cursor-pointer"
                      />
                    </div>

                    {/* Expand button */}
                    <button
                      onClick={() => setExpandedId(isOpen ? null : inv.id)}
                      className="flex-1 flex items-center justify-between px-3 py-4 text-left"
                    >
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-bold text-[#0b1c30] text-sm">Invoice #{inv.id}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${status.cls}`}>
                          {status.label}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(inv.invoiceDate).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-sm font-black text-indigo-600">{fmt(inv.totalAmount)}</span>
                        {isOpen
                          ? <ChevronUp size={15} className="text-slate-400" />
                          : <ChevronDown size={15} className="text-slate-400" />}
                      </div>
                    </button>
                  </div>

                  {/* Expanded Detail */}
                  {isOpen && (
                    <div className="px-5 py-5 border-t border-slate-100 space-y-4 bg-white">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Part</th>
                            <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Qty</th>
                            <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Unit Price</th>
                            <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Total</th>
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
                            <span>Loyalty Discount (10%)</span>
                            <span>- {fmt(inv.discountAmount)}</span>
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
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {!isLoading && invoices && invoices.length > 0 && (
              <>
                <button
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
                >
                  <FileDown size={15} />
                  {selectedIds.size > 0
                    ? `Export ${selectedIds.size} Invoice(s)`
                    : 'Export All Invoices'}
                </button>
                {selectedIds.size > 0 && (
                  <button
                    onClick={() => setSelectedIds(new Set())}
                    className="text-xs text-slate-400 hover:text-slate-600 font-semibold transition-colors"
                  >
                    Clear selection
                  </button>
                )}
              </>
            )}
          </div>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>

      </div>
    </div>
  );
};

export default InvoiceDetailsModal;
