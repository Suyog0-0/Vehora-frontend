import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const fmt = (v) => `Rs. ${Number(v ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
const today = () =>
  new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const todayISO = () => new Date().toISOString().split('T')[0];

// ── Shared header helper ──────────────────────────────────────────────────────
const addHeader = (doc, badgeLabel, sectionTitle) => {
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
  doc.text(badgeLabel, pageWidth - 67, 17);

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${today()}`, 14, 48);

  doc.setTextColor(11, 28, 48);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(sectionTitle, 14, 60);

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(14, 65, pageWidth - 14, 65);
};

// ── Shared footer helper ──────────────────────────────────────────────────────
const addFooter = (doc) => {
  // FIX: Check if lastAutoTable exists before accessing finalY
  if (!doc.lastAutoTable || typeof doc.lastAutoTable.finalY !== 'number') {
    return; // Don't add footer if table hasn't been rendered
  }
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const finalY = doc.lastAutoTable.finalY + 10;
  
  doc.setFillColor(248, 250, 252);
  doc.rect(14, finalY, pageWidth - 28, 12, 'F');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a system-generated report from Vehora Logistics Pro.', 17, finalY + 7);
};

// ── Export: Top Spenders ──────────────────────────────────────────────────────
export const exportTopSpendersPDF = (data) => {
  const doc = new jsPDF();
  addHeader(doc, 'Top Spenders', 'Top Customers by Total Spending');
  autoTable(doc, {
    startY: 70,
    head: [['Rank', 'Customer Name', 'Phone', 'Email', 'Total Spent', 'Invoices']],
    body: data.map((c, i) => [i + 1, c.fullName, c.phone, c.email, fmt(c.totalSpent), c.totalInvoices]),
    headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 15 },
      4: { halign: 'right', fontStyle: 'bold' },
      5: { halign: 'center' },
    },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addFooter(doc);
  doc.save(`Vehora_Top_Spenders_${todayISO()}.pdf`);
};

// ── Export: Regular Customers ─────────────────────────────────────────────────
export const exportRegularsPDF = (data) => {
  const doc = new jsPDF();
  addHeader(doc, 'Regular Customers', 'Customers with 3 or More Purchases');
  autoTable(doc, {
    startY: 70,
    head: [['S.No', 'Customer Name', 'Phone', 'Email', 'Total Purchases', 'Last Purchase']],
    body: data.map((c, i) => [
      i + 1,
      c.fullName,
      c.phone,
      c.email,
      `${c.purchaseCount} purchases`,
      new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      }),
    ]),
    headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 14 },
      4: { halign: 'center' },
      5: { halign: 'center' },
    },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addFooter(doc);
  doc.save(`Vehora_Regular_Customers_${todayISO()}.pdf`);
};

// ── Export: Overdue Credits ───────────────────────────────────────────────────
export const exportOverduePDF = (data) => {
  const doc = new jsPDF();
  addHeader(doc, 'Overdue Credits', 'Customers with Unpaid Invoices Older Than 1 Month');
  autoTable(doc, {
    startY: 70,
    head: [['S.No', 'Customer Name', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since']],
    body: data.map((c, i) => [
      i + 1, c.fullName, c.phone, c.email, fmt(c.outstandingAmount), `${c.oldestOverdueDays} days ago`,
    ]),
    headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 14 },
      4: { halign: 'right', fontStyle: 'bold', textColor: [220, 38, 38] },
      5: { halign: 'center' },
    },
    margin: { left: 14, right: 14 },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
  });
  addFooter(doc);
  doc.save(`Vehora_Overdue_Credits_${todayISO()}.pdf`);
};

// ── Export: All Reports (combined multi-page) ─────────────────────────────────
export const exportAllReportsPDF = (topSpenders, regulars, overdue) => {
  const doc = new jsPDF();

  // ── Page 1: Top Spenders ───────────────────────────────────────────────────
  if (topSpenders && topSpenders.length > 0) {
    addHeader(doc, 'Top Spenders', 'Top Customers by Total Spending');
    autoTable(doc, {
      startY: 70,
      head: [['Rank', 'Customer Name', 'Phone', 'Email', 'Total Spent', 'Invoices']],
      body: topSpenders.map((c, i) => [
        i + 1, c.fullName, c.phone, c.email, fmt(c.totalSpent), c.totalInvoices,
      ]),
      headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        4: { halign: 'right', fontStyle: 'bold' },
        5: { halign: 'center' },
      },
      margin: { left: 14, right: 14 },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
    addFooter(doc);
  }

  // ── Page 2: Regular Customers ──────────────────────────────────────────────
  if (regulars && regulars.length > 0) {
    doc.addPage();
    addHeader(doc, 'Regular Customers', 'Customers with 3 or More Purchases');
    autoTable(doc, {
      startY: 70,
      head: [['S.No', 'Customer Name', 'Phone', 'Email', 'Total Purchases', 'Last Purchase']],
      body: regulars.map((c, i) => [
        i + 1,
        c.fullName,
        c.phone,
        c.email,
        `${c.purchaseCount} purchases`,
        new Date(c.lastPurchaseDate).toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric',
        }),
      ]),
      headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 14 },
        4: { halign: 'center' },
        5: { halign: 'center' },
      },
      margin: { left: 14, right: 14 },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
    addFooter(doc);
  }

  // ── Page 3: Overdue Credits ────────────────────────────────────────────────
  if (overdue && overdue.length > 0) {
    doc.addPage();
    addHeader(doc, 'Overdue Credits', 'Customers with Unpaid Invoices Older Than 1 Month');
    autoTable(doc, {
      startY: 70,
      head: [['S.No', 'Customer Name', 'Phone', 'Email', 'Outstanding Amount', 'Overdue Since']],
      body: overdue.map((c, i) => [
        i + 1, c.fullName, c.phone, c.email, fmt(c.outstandingAmount), `${c.oldestOverdueDays} days ago`,
      ]),
      headStyles:         { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles:         { fontSize: 8, textColor: [51, 65, 85] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { halign: 'center', cellWidth: 14 },
        4: { halign: 'right', fontStyle: 'bold', textColor: [220, 38, 38] },
        5: { halign: 'center' },
      },
      margin: { left: 14, right: 14 },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
    addFooter(doc);
  }

  doc.save(`Vehora_Complete_Customer_Reports_${todayISO()}.pdf`);
};