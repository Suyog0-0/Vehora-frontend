import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const exportFinancialPDF = (data) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const fmt = (v) => `Rs. ${Number(v ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  // ── Header ─────────────────────────────────────────────────────────────────
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Vehora Logistics Pro', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Financial Report', 14, 26);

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
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    14, 48
  );

  // ── Stat Boxes (no emojis, just clean labels) ──────────────────────────────
  const stats = [
    { label: 'Total Revenue',   value: fmt(data.totalRevenue),   color: [16, 185, 129] },
    { label: 'Total Expenses',  value: fmt(data.totalExpenses),  color: [239, 68, 68] },
    { label: 'Net Profit',      value: fmt(data.netProfit),      color: data.netProfit >= 0 ? [79, 70, 229] : [245, 158, 11] },
    { label: 'Sales Invoices',  value: String(data.totalSalesInvoices), color: [79, 70, 229] },
  ];

  const boxW = (pageWidth - 28 - 9) / 4;
  stats.forEach((s, i) => {
    const x = 14 + i * (boxW + 3);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, 54, boxW, 28, 3, 3, 'F');
    doc.setDrawColor(...s.color);
    doc.setLineWidth(0.8);
    doc.roundedRect(x, 54, boxW, 28, 3, 3, 'S');

    // colored indicator dot instead of emoji
    doc.setFillColor(...s.color);
    doc.circle(x + 5, 60, 2, 'F');

    doc.setTextColor(...s.color);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(s.label.toUpperCase(), x + 10, 62);
    doc.setFontSize(9);
    doc.setTextColor(11, 28, 48);
    doc.text(s.value, x + 4, 74);
  });

  // ── Divider + Section Title ────────────────────────────────────────────────
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 90, pageWidth - 14, 90);

  doc.setTextColor(11, 28, 48);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Summary', 14, 100);

  // ── Table ──────────────────────────────────────────────────────────────────
  autoTable(doc, {
    startY: 105,
    head: [['Metric', 'Value']],
    body: [
      ['Total Revenue',            fmt(data.totalRevenue)],
      ['Total Expenses',           fmt(data.totalExpenses)],
      ['Net Profit',               fmt(data.netProfit)],
      ['Sales Invoices Count',     String(data.totalSalesInvoices)],
      ['Purchase Invoices Count',  String(data.totalPurchaseInvoices)],
    ],
    headStyles:          { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles:          { fontSize: 9, textColor: [51, 65, 85] },
    alternateRowStyles:  { fillColor: [248, 250, 252] },
    columnStyles:        { 1: { halign: 'right', fontStyle: 'bold' } },
    margin:              { left: 14, right: 14 },
    styles:              { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });

  // ── Footer ─────────────────────────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, finalY, pageWidth - 28, 12, 'F');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a system-generated report from Vehora Logistics Pro.', 17, finalY + 7);

  doc.save(`Vehora_Financial_Report_${data.period}.pdf`);
};

export default exportFinancialPDF;