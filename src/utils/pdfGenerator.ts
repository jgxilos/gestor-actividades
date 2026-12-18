import { jsPDF } from 'jspdf';
import { ActivityFormRecord, PrintOptions } from '../types/forms';
import {
  PRINT_GOAL_LABELS,
  computePaymentTotals,
  formatDateES,
  formatVES,
  round2,
  safeNumber,
} from './formatters';

export type PreviewTab = 'ambos' | 'plan' | 'pago';

const GRAY_FILL: [number, number, number] = [217, 217, 217]; // #D9D9D9
const RED_TEXT: [number, number, number] = [204, 0, 0]; // #CC0000
const PRIMARY_BLUE: [number, number, number] = [26, 77, 143]; // #1A4D8F
const BLACK: [number, number, number] = [0, 0, 0];
const WHITE: [number, number, number] = [255, 255, 255];

function mmToPt(mm: number): number {
  return (mm * 72) / 25.4;
}

function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return cleaned || 'Formulario';
}

function truncateTextToWidth(doc: jsPDF, text: string, maxWidth: number): string {
  const value = (text || '').trim();
  if (!value) return '';
  if (doc.getTextWidth(value) <= maxWidth) return value;
  let out = value;
  while (out.length > 1 && doc.getTextWidth(`${out}…`) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function drawUnderlineField(
  doc: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
  options?: { fontSize?: number; labelBold?: boolean; valueColor?: [number, number, number] }
) {
  const fontSize = options?.fontSize ?? 9.5;
  doc.setFont('helvetica', options?.labelBold === false ? 'normal' : 'bold');
  doc.setFontSize(fontSize);
  doc.setTextColor(...BLACK);
  doc.text(label, x, y);
  const labelW = doc.getTextWidth(label) + 4;
  const lineStart = x + labelW;
  const lineEnd = x + width;
  if (value) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...(options?.valueColor ?? BLACK));
    const display = truncateTextToWidth(doc, value, Math.max(10, lineEnd - lineStart - 2));
    doc.text(display, lineStart + 2, y);
  }
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.75);
  doc.line(lineStart, y + 2.2, lineEnd, y + 2.2);
}

function drawCheckmark(doc: jsPDF, x: number, y: number, size: number, color: [number, number, number]) {
  doc.setDrawColor(...color);
  doc.setLineWidth(1.0);
  doc.line(x + size * 0.18, y + size * 0.54, x + size * 0.42, y + size * 0.78);
  doc.line(x + size * 0.42, y + size * 0.78, x + size * 0.84, y + size * 0.24);
}

function drawMixedNote(doc: jsPDF, x: number, y: number, maxWidth: number, fontSize: number, lineHeight: number) {
  type Segment = { text: string; bold?: boolean; italic?: boolean; underline?: boolean };
  const segments: Segment[] = [
    { text: 'NOTA:', bold: true, underline: true },
    { text: ' La persona quien firma será responsable de presentar los comprobantes de gastos adquiridos ' },
    {
      text: 'dentro de un tiempo de 7 días MÁXIMOS después de concluida la actividad.',
      bold: true,
      italic: true,
      underline: true,
    },
    { text: ' (Se advierte que ' },
    { text: 'no se aprobará', underline: true },
    { text: ' ningún presupuesto sin haber presentado comprobantes de la actividad anterior.)' },
  ];

  // Tokenize preserving spaces
  const tokens: Array<{ text: string; bold: boolean; italic: boolean; underline: boolean }> = [];
  for (const seg of segments) {
    const parts = seg.text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      tokens.push({
        text: part,
        bold: Boolean(seg.bold),
        italic: Boolean(seg.italic),
        underline: Boolean(seg.underline),
      });
    }
  }

  let curX = x;
  let curY = y;
  doc.setFontSize(fontSize);
  doc.setTextColor(...BLACK);

  for (const tok of tokens) {
    const style =
      tok.bold && tok.italic ? 'bolditalic' : tok.bold ? 'bold' : tok.italic ? 'italic' : 'normal';
    doc.setFont('helvetica', style);
    const w = doc.getTextWidth(tok.text);
    if (curX + w > x + maxWidth && tok.text.trim() !== '') {
      curX = x;
      curY += lineHeight;
    }
    if (curX === x && tok.text.trim() === '') continue;
    doc.text(tok.text, curX, curY);
    if (tok.underline && tok.text.trim() !== '') {
      doc.setDrawColor(...BLACK);
      doc.setLineWidth(0.5);
      doc.line(curX, curY + 1.3, curX + w, curY + 1.3);
    }
    curX += w;
  }

  return curY + lineHeight;
}

function drawPlanPage1(
  doc: jsPDF,
  record: ActivityFormRecord,
  marginX: number,
  marginY: number,
  contentW: number,
  contentH: number
) {
  const topY = marginY + 10;
  let y = topY;

  // Title
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(14);
  doc.setTextColor(...BLACK);
  doc.text('PLAN DE ACTIVIDAD', marginX + contentW / 2, y, { align: 'center' });
  y += 22;

  // Metadata 2x2 grid
  const colGap = 24;
  const halfW = (contentW - colGap) / 2;
  drawUnderlineField(doc, 'Estaca:', record.stake, marginX, y, halfW, { fontSize: 9.2 });
  drawUnderlineField(doc, 'Organización:', record.organization, marginX + halfW + colGap, y, halfW, {
    fontSize: 9.2,
  });
  y += 17;
  drawUnderlineField(doc, 'Barrio:', record.ward, marginX, y, halfW, { fontSize: 9.2 });
  drawUnderlineField(
    doc,
    'Fecha de actividad:',
    formatDateES(record.activityDate),
    marginX + halfW + colGap,
    y,
    halfW,
    { fontSize: 9.2 }
  );
  y += 20;

  // Propósito sagrado
  doc.setFontSize(9);
  doc.setTextColor(...BLACK);
  const p1 = 'PROPÓSITO ';
  const p2 = 'SAGRADO';
  const p3 = ' de la actividad ';
  const p4 = '(para satisfacer las necesidades espirituales y temporales de los participantes):';
  doc.setFont('helvetica', 'bold');
  doc.text(p1, marginX, y);
  let px = marginX + doc.getTextWidth(p1);
  doc.text(p2, px, y);
  const p2w = doc.getTextWidth(p2);
  doc.setLineWidth(0.55);
  doc.line(px, y + 1.2, px + p2w, y + 1.2);
  px += p2w;
  doc.text(p3, px, y);
  px += doc.getTextWidth(p3);
  doc.setFont('helvetica', 'normal');
  const remW = Math.max(40, marginX + contentW - px);
  const p4Lines = doc.splitTextToSize(p4, remW) as string[];
  doc.text(p4Lines[0] || '', px, y);
  if (p4Lines.length > 1) {
    y += 11;
    doc.text(p4Lines.slice(1).join(' '), marginX, y);
  }
  y += 13;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const purposeLines = doc.splitTextToSize(record.sacredPurpose || '', contentW - 4) as string[];
  doc.text(purposeLines[0] || '', marginX, y);
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.7);
  doc.line(marginX, y + 2.5, marginX + contentW, y + 2.5);
  y += 15;
  if (purposeLines.length > 1) {
    doc.text(purposeLines.slice(1).join(' '), marginX, y);
  }
  doc.line(marginX, y + 2.5, marginX + contentW, y + 2.5);
  y += 16;

  // META(S)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...BLACK);
  doc.text('META(S):', marginX, y);
  y += 11;

  const isCompact = contentH < 520;
  const goalStep = isCompact ? 10 : 12.2;
  const boxSize = isCompact ? 7.2 : 8.2;

  PRINT_GOAL_LABELS.forEach((label, idx) => {
    const isChecked = record.selectedGoals.includes(idx);
    const isBlue = idx === 2 || idx === 7 || idx === 9;
    const color = isBlue ? PRIMARY_BLUE : BLACK;
    const bx = marginX + 10;
    const by = y - boxSize + 1.2;

    doc.setDrawColor(...color);
    doc.setLineWidth(0.75);
    doc.rect(bx, by, boxSize, boxSize);
    if (isChecked) {
      drawCheckmark(doc, bx, by, boxSize, color);
    }

    doc.setFont('helvetica', isBlue ? 'bold' : 'normal');
    doc.setFontSize(isCompact ? 7.5 : 8.5);
    doc.setTextColor(...color);
    const textLines = doc.splitTextToSize(label, contentW - 28) as string[];
    doc.text(textLines, bx + boxSize + 6, y);
    y += Math.max(goalStep, textLines.length * (isCompact ? 8.8 : 10.2) + 1.8);
  });

  y += 4;
  // Asistentes y Responsables
  doc.setTextColor(...BLACK);
  drawUnderlineField(
    doc,
    'Total estimado de asistentes (investigadores, conversos, menos activos):',
    record.estimatedAttendees === '' ? '' : String(record.estimatedAttendees),
    marginX,
    y,
    contentW,
    { fontSize: 8.8 }
  );
  y += 16;
  drawUnderlineField(
    doc,
    'Responsables de la actividad:',
    record.activityLeaders.trim() ? record.activityLeaders : 'Pendiente por completar',
    marginX,
    y,
    contentW,
    {
      fontSize: 8.8,
      valueColor: record.activityLeaders.trim() ? BLACK : RED_TEXT,
    }
  );
  y += 16;
  drawUnderlineField(
    doc,
    'Responsables limpieza capilla:',
    record.chapelCleaningLeaders,
    marginX,
    y,
    contentW,
    { fontSize: 8.8 }
  );
  y += 20;

  // Plan de Presupuesto Title
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(11);
  doc.setTextColor(...BLACK);
  const bTitle1 = 'PLAN DE PRESUPUESTO ';
  const bTitle2 = '(Antes de la actividad)';
  const w1 = doc.getTextWidth(bTitle1);
  doc.setFont('helvetica', 'italic');
  const w2 = doc.getTextWidth(bTitle2);
  const startTx = marginX + (contentW - (w1 + w2)) / 2;
  doc.setFont('helvetica', 'bolditalic');
  doc.text(bTitle1, startTx, y);
  doc.setFont('helvetica', 'italic');
  doc.text(bTitle2, startTx + w1, y);
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.55);
  doc.line(startTx + w1, y + 1.4, startTx + w1 + w2, y + 1.4);
  y += 8;

  // Table: GASTOS ANTICIPADOS
  const c1 = contentW * 0.14;
  const c2 = contentW * 0.65;
  const c3 = contentW - c1 - c2; // 21% -> wide enough for single-line "Bs. 10.500,00"
  const rowH = isCompact ? 13 : 17;
  const headerH = isCompact ? 13.5 : 16;

  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.8);

  // Header row 1
  doc.rect(marginX, y, contentW, headerH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text('GASTOS ANTICIPADOS', marginX + contentW / 2, y + headerH * 0.68, { align: 'center' });
  y += headerH;

  // Header row 2
  doc.rect(marginX, y, c1, headerH);
  doc.rect(marginX + c1, y, c2, headerH);
  doc.rect(marginX + c1 + c2, y, c3, headerH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.text('Cantidad', marginX + c1 / 2, y + headerH * 0.66, { align: 'center' });
  doc.text(
    'Descripción (invitaciones, equipos, incentivos, servicios, refrigerio)',
    marginX + c1 + c2 / 2,
    y + headerH * 0.66,
    { align: 'center' }
  );
  doc.text('Importe', marginX + c1 + c2 + c3 / 2, y + headerH * 0.66, { align: 'center' });
  y += headerH;

  // Rows (min 7)
  const totalAnticipatedRows = Math.max(7, record.anticipatedExpenses.length);
  const maxFitRows = Math.max(
    1,
    Math.floor((marginY + contentH - 76 - y - (rowH + 3)) / rowH)
  );
  const drawRows = Math.min(totalAnticipatedRows, maxFitRows);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  for (let i = 0; i < drawRows; i++) {
    const item = record.anticipatedExpenses[i];
    doc.rect(marginX, y, c1, rowH);
    doc.rect(marginX + c1, y, c2, rowH);
    doc.rect(marginX + c1 + c2, y, c3, rowH);
    if (item) {
      doc.text(String(item.quantity), marginX + c1 / 2, y + rowH * 0.66, { align: 'center' });
      doc.text(
        truncateTextToWidth(doc, item.description, c2 - 8),
        marginX + c1 + 4,
        y + rowH * 0.66
      );
      doc.text(formatVES(item.amount), marginX + contentW - 4, y + rowH * 0.66, {
        align: 'right',
      });
    }
    y += rowH;
  }

  // Total row
  const totalH = isCompact ? 15 : 18.5;
  const totalAnticipated = round2(
    record.anticipatedExpenses.reduce((sum, r) => sum + safeNumber(r.amount), 0)
  );
  doc.rect(marginX, y, c1 + c2, totalH);
  doc.rect(marginX + c1 + c2, y, c3, totalH);
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(8.6);
  const antW = doc.getTextWidth('ANTICIPADOS');
  doc.text('ANTICIPADOS', marginX + c1 + c2 - 5, y + totalH * 0.66, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL de gastos ', marginX + c1 + c2 - 5 - antW, y + totalH * 0.66, {
    align: 'right',
  });
  doc.text(formatVES(totalAnticipated), marginX + contentW - 4, y + totalH * 0.66, {
    align: 'right',
  });

  // Signatures anchored near bottom with comfortable breathing room
  const sigBlockBottom = marginY + contentH - 12;
  const pageNumY = sigBlockBottom;
  const sigLabelY = pageNumY - 22;
  const sigLineY = sigLabelY - 12;
  const sigTitleY = sigLineY - 24;

  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(9.5);
  doc.setTextColor(...BLACK);
  doc.text('FIRMAS', marginX + contentW / 2, sigTitleY, { align: 'center' });

  const sigGap = 24;
  const sigW = (contentW - sigGap * 2) / 3;
  const sigLabels = ['Comprador', 'Líder de la organización auxiliar', 'Obispo / Presidente'];
  doc.setLineWidth(0.8);
  sigLabels.forEach((lbl, idx) => {
    const sx = marginX + idx * (sigW + sigGap);
    doc.line(sx, sigLineY, sx + sigW, sigLineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.text(lbl, sx + sigW / 2, sigLabelY, { align: 'center' });
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('1', marginX + contentW - 2, pageNumY, { align: 'right' });
}

function drawPlanPage2(
  doc: jsPDF,
  record: ActivityFormRecord,
  marginX: number,
  marginY: number,
  contentW: number,
  contentH: number
) {
  let y = marginY + 10;

  // Title
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(14);
  doc.setTextColor(...BLACK);
  doc.text('PLAN DE ACTIVIDAD', marginX + contentW / 2, y, { align: 'center' });
  y += 22;

  // Metadata 2x2 grid
  const colGap = 24;
  const halfW = (contentW - colGap) / 2;
  drawUnderlineField(doc, 'Estaca:', record.stake, marginX, y, halfW, { fontSize: 9.2 });
  drawUnderlineField(doc, 'Organización:', record.organization, marginX + halfW + colGap, y, halfW, {
    fontSize: 9.2,
  });
  y += 17;
  drawUnderlineField(doc, 'Barrio:', record.ward, marginX, y, halfW, { fontSize: 9.2 });
  drawUnderlineField(
    doc,
    'Fecha de actividad:',
    formatDateES(record.activityDate),
    marginX + halfW + colGap,
    y,
    halfW,
    { fontSize: 9.2 }
  );

  // Lowered Rendición de Cuentas title
  const isCompact = contentH < 520;
  y += isCompact ? 20 : 38;
  doc.setFontSize(11);
  const t1 = 'RENDICIÓN DE CUENTAS ';
  const t2 = '(concluida la actividad)';
  doc.setFont('helvetica', 'bolditalic');
  const tw1 = doc.getTextWidth(t1);
  doc.setFont('helvetica', 'italic');
  const tw2 = doc.getTextWidth(t2);
  const tx = marginX + (contentW - (tw1 + tw2)) / 2;
  doc.setFont('helvetica', 'bolditalic');
  doc.text(t1, tx, y);
  doc.setFont('helvetica', 'italic');
  doc.text(t2, tx + tw1, y);
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.55);
  doc.line(tx + tw1, y + 1.4, tx + tw1 + tw2, y + 1.4);
  y += 16;

  // Mixed NOTA paragraph
  y = drawMixedNote(doc, marginX, y, contentW, isCompact ? 7.8 : 8.7, isCompact ? 10.5 : 12);
  y += 8;

  // Fields
  drawUnderlineField(
    doc,
    'Total que asistieron:',
    record.actualAttendees === '' ? '' : String(record.actualAttendees),
    marginX,
    y,
    Math.min(contentW * 0.45, 220),
    { fontSize: 8.9 }
  );
  y += 16;
  drawUnderlineField(doc, 'Pagado a', record.paidTo, marginX, y, Math.min(contentW * 0.72, 360), {
    fontSize: 8.9,
  });
  y += 16;
  const rowW = Math.min(contentW * 0.72, 360);
  const subHalf = (rowW - 20) / 2;
  drawUnderlineField(doc, 'Cheque Nº', record.checkNumber, marginX, y, subHalf, { fontSize: 8.9 });
  drawUnderlineField(
    doc,
    'Monto:',
    record.accountedAmount === '' ? '' : formatVES(record.accountedAmount),
    marginX + subHalf + 20,
    y,
    subHalf,
    { fontSize: 8.9 }
  );
  y += 14;

  // Table: GASTOS ACTUALES
  const cols = [0.18, 0.27, 0.14, 0.21, 0.20]; // Monto = 20% wide for single-line "Bs. 10.500,00"
  const cW = cols.map((p) => contentW * p);
  const headerH = isCompact ? 13.5 : 16;
  const rowH = isCompact ? 12.8 : 17.5;

  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.8);

  // Header row 1
  doc.rect(marginX, y, contentW, headerH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text('GASTOS ACTUALES', marginX + contentW / 2, y + headerH * 0.68, { align: 'center' });
  y += headerH;

  // Header row 2
  const headers = ['Comprobante', 'Concepto', 'Fecha de pago', 'Proveedor', 'Monto'];
  let cx = marginX;
  headers.forEach((h, i) => {
    doc.rect(cx, y, cW[i], headerH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(h, cx + cW[i] / 2, y + headerH * 0.66, { align: 'center' });
    cx += cW[i];
  });
  y += headerH;

  const totalActualRows = Math.max(12, record.actualExpenses.length);
  const maxFitRows = Math.max(
    1,
    Math.floor((marginY + contentH - 76 - y - (rowH + 3)) / rowH)
  );
  const drawRows = Math.min(totalActualRows, maxFitRows);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  for (let i = 0; i < drawRows; i++) {
    const item = record.actualExpenses[i];
    cx = marginX;
    for (let j = 0; j < 5; j++) {
      doc.rect(cx, y, cW[j], rowH);
      cx += cW[j];
    }
    if (item) {
      let rx = marginX;
      doc.text(truncateTextToWidth(doc, item.receipt, cW[0] - 6), rx + 3, y + rowH * 0.66);
      rx += cW[0];
      doc.text(truncateTextToWidth(doc, item.concept, cW[1] - 6), rx + 3, y + rowH * 0.66);
      rx += cW[1];
      doc.text(formatDateES(item.paymentDate), rx + cW[2] / 2, y + rowH * 0.66, {
        align: 'center',
      });
      rx += cW[2];
      doc.text(truncateTextToWidth(doc, item.provider, cW[3] - 6), rx + 3, y + rowH * 0.66);
      rx += cW[3];
      doc.text(formatVES(item.amount), rx + cW[4] - 3, y + rowH * 0.66, { align: 'right' });
    }
    y += rowH;
  }

  // Total row
  const totalH = isCompact ? 15 : 18.5;
  const totalActual = round2(
    record.actualExpenses.reduce((sum, r) => sum + safeNumber(r.amount), 0)
  );
  const spanW = cW[0] + cW[1] + cW[2] + cW[3];
  doc.rect(marginX, y, spanW, totalH);
  doc.rect(marginX + spanW, y, cW[4], totalH);
  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(8.5);
  const actW = doc.getTextWidth('ACTUALES');
  doc.text('ACTUALES', marginX + spanW - 5, y + totalH * 0.66, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL de gastos ', marginX + spanW - 5 - actW, y + totalH * 0.66, {
    align: 'right',
  });
  doc.text(formatVES(totalActual), marginX + contentW - 3, y + totalH * 0.66, {
    align: 'right',
  });

  // Signatures anchored near bottom
  const pageNumY = marginY + contentH - 12;
  const sigLabelY = pageNumY - 22;
  const sigLineY = sigLabelY - 12;
  const sigTitleY = sigLineY - 24;

  doc.setFont('helvetica', 'bolditalic');
  doc.setFontSize(9.5);
  doc.setTextColor(...BLACK);
  doc.text('FIRMAS', marginX + contentW / 2, sigTitleY, { align: 'center' });

  const sigGap = 24;
  const sigW = (contentW - sigGap * 2) / 3;
  const sigLabels = ['Comprador', 'Líder de la organización auxiliar', 'Obispo / Presidente'];
  doc.setLineWidth(0.8);
  sigLabels.forEach((lbl, idx) => {
    const sx = marginX + idx * (sigW + sigGap);
    doc.line(sx, sigLineY, sx + sigW, sigLineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.text(lbl, sx + sigW / 2, sigLabelY, { align: 'center' });
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('2', marginX + contentW - 2, pageNumY, { align: 'right' });
}

function drawHalfPaymentSheet(
  doc: jsPDF,
  record: ActivityFormRecord,
  x: number,
  topY: number,
  w: number,
  maxH: number
) {
  const { totalEstimated, totalReal, advanceAmount, balanceDue } = computePaymentTotals(record);

  const itemCount = Math.max(8, record.paymentItems.length);
  // Base heights that scale cleanly to fit portrait or landscape half-sheet
  const baseHeaderH = 22;
  const baseMetaH = 22;
  const baseTblHeadH = 21;
  const baseItemRowH = 14.5;
  const baseTotalRowH = 17;
  const baseReconBannerH = 16;
  const baseReconRowH = 15;
  const naturalTotalH =
    baseHeaderH +
    baseMetaH * 3 +
    baseTblHeadH +
    baseItemRowH * itemCount +
    baseTotalRowH +
    baseReconBannerH +
    baseReconRowH * 3;

  const scale = Math.min(1.08, maxH / naturalTotalH);
  const headerH = baseHeaderH * scale;
  const metaH = baseMetaH * scale;
  const tblHeadH = baseTblHeadH * scale;
  const itemRowH = baseItemRowH * scale;
  const totalRowH = baseTotalRowH * scale;
  const reconBannerH = baseReconBannerH * scale;
  const reconRowH = baseReconRowH * scale;
  const actualTotalH =
    headerH +
    metaH * 3 +
    tblHeadH +
    itemRowH * itemCount +
    totalRowH +
    reconBannerH +
    reconRowH * 3;

  // Vertically center inside allocated half
  let y = topY + Math.max(0, (maxH - actualTotalH) / 2);

  // 1) Split Header (50% gray / 50% white red text) with thick border
  doc.setFillColor(...GRAY_FILL);
  doc.rect(x, y, w / 2, headerH, 'F');
  doc.setFillColor(...WHITE);
  doc.rect(x + w / 2, y, w / 2, headerH, 'F');
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(1.2);
  doc.rect(x, y, w, headerH);
  doc.line(x + w / 2, y, x + w / 2, y + headerH);

  const titleFontSize = Math.max(8, Math.min(10.5, 10.2 * scale));
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(titleFontSize);
  doc.setTextColor(...BLACK);
  doc.text('Formulario de Solicitud/Aprobación de Pago', x + 5, y + headerH * 0.64);
  doc.setTextColor(...RED_TEXT);
  doc.text('Adjuntar los recibos y facturas de respaldo', x + w - 5, y + headerH * 0.64, {
    align: 'right',
  });
  y += headerH;

  doc.setLineWidth(0.75);
  doc.setTextColor(...BLACK);
  const labelFs = Math.max(5.8, Math.min(7.2, 6.8 * scale));
  const dataFs = Math.max(6.2, Math.min(7.8, 7.3 * scale));

  // Helper to draw filled & bordered cell
  const cell = (
    cx: number,
    cy: number,
    cw: number,
    ch: number,
    fill?: [number, number, number]
  ) => {
    if (fill) {
      doc.setFillColor(...fill);
      doc.rect(cx, cy, cw, ch, 'FD');
    } else {
      doc.setFillColor(...WHITE);
      doc.rect(cx, cy, cw, ch, 'FD');
    }
  };

  // 2) Metadata Row 1: 15% | 35% | 16.5% | 33.5%
  const r1 = [w * 0.15, w * 0.35, w * 0.165, w * 0.335];
  let cx = x;
  cell(cx, y, r1[0], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Nombre de la', 'organización:'], cx + 4, y + metaH * 0.38);
  cx += r1[0];

  cell(cx, y, r1[1], metaH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  doc.text(truncateTextToWidth(doc, record.organization, r1[1] - 8), cx + 4, y + metaH * 0.6);
  cx += r1[1];

  cell(cx, y, r1[2], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Nombre y', 'Apellido del Líder:'], cx + 4, y + metaH * 0.38);
  cx += r1[2];

  cell(cx, y, r1[3], metaH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  doc.text(truncateTextToWidth(doc, record.leaderFullName, r1[3] - 8), cx + 4, y + metaH * 0.6);
  y += metaH;

  // 3) Metadata Row 2: 15% | 52% | 9.5% | 23.5%
  const r2 = [w * 0.15, w * 0.52, w * 0.105, w * 0.225];
  cx = x;
  cell(cx, y, r2[0], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Propósito del', 'gasto:'], cx + 4, y + metaH * 0.38);
  cx += r2[0];

  cell(cx, y, r2[1], metaH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  doc.text(truncateTextToWidth(doc, record.sacredPurpose, r2[1] - 8), cx + 4, y + metaH * 0.6);
  cx += r2[1];

  cell(cx, y, r2[2], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Monto de', 'adelanto:'], cx + 3, y + metaH * 0.38);
  cx += r2[2];

  cell(cx, y, r2[3], metaH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  doc.text(formatVES(advanceAmount), cx + r2[3] - 4, y + metaH * 0.6, { align: 'right' });
  y += metaH;

  // 4) Metadata Row 3: 9.5% | 31% | 9.5% | 10% | 26% | 14%
  const r3 = [w * 0.095, w * 0.305, w * 0.10, w * 0.10, w * 0.26, w * 0.14];
  cx = x;
  cell(cx, y, r3[0], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Firma del', 'Obispo:'], cx + 3, y + metaH * 0.38);
  cx += r3[0];

  cell(cx, y, r3[1], metaH);
  cx += r3[1];

  cell(cx, y, r3[2], metaH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs * 0.92);
  doc.text('Fecha:', cx + 3, y + metaH * 0.35);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDateES(record.bishopSignatureDate), cx + r3[2] / 2, y + metaH * 0.78, {
    align: 'center',
  });
  cx += r3[2];

  cell(cx, y, r3[3], metaH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  doc.text(['Nombre del', 'Cobrador:'], cx + 3, y + metaH * 0.38);
  cx += r3[3];

  cell(cx, y, r3[4], metaH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  doc.text(truncateTextToWidth(doc, record.collectorName, r3[4] - 8), cx + 4, y + metaH * 0.6);
  cx += r3[4];

  cell(cx, y, r3[5], metaH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs * 0.92);
  doc.text('Fecha:', cx + 3, y + metaH * 0.35);
  doc.setFont('helvetica', 'normal');
  doc.text(formatDateES(record.collectorDate), cx + r3[5] / 2, y + metaH * 0.78, {
    align: 'center',
  });
  y += metaH;

  // 5) Items Table: 17% | 44% | 9% | 15% | 15% (15% ensures single-line "Bs. 10.500,00")
  const it = [w * 0.17, w * 0.44, w * 0.09, w * 0.15, w * 0.15];
  cx = x;
  const itHeaders: Array<string | string[]> = [
    'Proveedor',
    'Nombre del producto o servicio',
    'Cantidad',
    ['Precio', 'Estimado'],
    ['Precio', 'Real'],
  ];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(labelFs);
  itHeaders.forEach((h, i) => {
    cell(cx, y, it[i], tblHeadH, GRAY_FILL);
    if (Array.isArray(h)) {
      doc.text(h, cx + it[i] / 2, y + tblHeadH * 0.42, { align: 'center' });
    } else {
      doc.text(h, cx + it[i] / 2, y + tblHeadH * 0.6, { align: 'center' });
    }
    cx += it[i];
  });
  y += tblHeadH;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(dataFs);
  for (let i = 0; i < itemCount; i++) {
    const item = record.paymentItems[i];
    cx = x;
    for (let j = 0; j < 5; j++) {
      cell(cx, y, it[j], itemRowH);
      cx += it[j];
    }
    if (item) {
      const est = round2(safeNumber(item.quantity) * safeNumber(item.unitPrice));
      const real = item.realPriceOverridden ? safeNumber(item.realPrice) : est;
      let rx = x;
      doc.text(truncateTextToWidth(doc, item.provider, it[0] - 6), rx + 3, y + itemRowH * 0.68);
      rx += it[0];
      doc.text(truncateTextToWidth(doc, item.description, it[1] - 6), rx + 3, y + itemRowH * 0.68);
      rx += it[1];
      doc.text(String(item.quantity), rx + it[2] / 2, y + itemRowH * 0.68, { align: 'center' });
      rx += it[2];
      doc.text(formatVES(est), rx + it[3] - 3, y + itemRowH * 0.68, { align: 'right' });
      rx += it[3];
      doc.text(formatVES(real), rx + it[4] - 3, y + itemRowH * 0.68, { align: 'right' });
    }
    y += itemRowH;
  }

  // Totales row
  const spanTot = it[0] + it[1];
  cell(x, y, spanTot, totalRowH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(Math.max(7.2, Math.min(9.5, 9 * scale)));
  doc.text('Totales:', x + spanTot - 5, y + totalRowH * 0.68, { align: 'right' });
  cell(x + spanTot, y, it[2], totalRowH, GRAY_FILL);
  cell(x + spanTot + it[2], y, it[3], totalRowH);
  cell(x + spanTot + it[2] + it[3], y, it[4], totalRowH);
  doc.setFontSize(dataFs);
  doc.text(formatVES(totalEstimated), x + spanTot + it[2] + it[3] - 3, y + totalRowH * 0.68, {
    align: 'right',
  });
  doc.text(formatVES(totalReal), x + w - 3, y + totalRowH * 0.68, { align: 'right' });
  y += totalRowH;

  // 6) Reconciliation Banner
  cell(x, y, w, reconBannerH, GRAY_FILL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(Math.max(7.4, Math.min(9.5, 9 * scale)));
  doc.text('Reconciliación del Adelanto Después de la Compra', x + w / 2, y + reconBannerH * 0.67, {
    align: 'center',
  });
  y += reconBannerH;

  // 7) Reconciliation Table: 17.5% | 16% | 23% | 21.5% | 22%
  const rc = [w * 0.175, w * 0.16, w * 0.23, w * 0.215, w * 0.22];
  const reconRows = [
    {
      leftLabel: 'Monto de adelanto:',
      leftValue: formatVES(advanceAmount),
      sigLabel: 'Firma del secretario del Barrio:',
      date: formatDateES(record.secretaryDate),
      boldValue: false,
    },
    {
      leftLabel: 'Total de gastos:',
      leftValue: formatVES(totalReal),
      sigLabel: 'Firma del cobrador:',
      date: formatDateES(record.collectorReconciliationDate),
      boldValue: false,
    },
    {
      leftLabel: 'Saldo debido:',
      leftValue: formatVES(balanceDue),
      sigLabel: 'Revisión del auditor de Estaca:',
      date: formatDateES(record.auditorDate),
      boldValue: true,
    },
  ];

  reconRows.forEach((row) => {
    cx = x;
    cell(cx, y, rc[0], reconRowH, GRAY_FILL);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(labelFs);
    doc.text(row.leftLabel, cx + 4, y + reconRowH * 0.67);
    cx += rc[0];

    cell(cx, y, rc[1], reconRowH);
    doc.setFont('helvetica', row.boldValue ? 'bold' : 'normal');
    doc.setFontSize(labelFs);
    doc.text(row.leftValue, cx + rc[1] - 3, y + reconRowH * 0.67, { align: 'right' });
    cx += rc[1];

    cell(cx, y, rc[2], reconRowH, GRAY_FILL);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(labelFs * 0.96);
    doc.text(row.sigLabel, cx + 4, y + reconRowH * 0.67);
    cx += rc[2];

    cell(cx, y, rc[3], reconRowH);
    cx += rc[3];

    cell(cx, y, rc[4], reconRowH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(labelFs);
    doc.text('Fecha:', cx + 4, y + reconRowH * 0.67);
    const fW = doc.getTextWidth('Fecha:') + 4;
    doc.setFont('helvetica', 'normal');
    doc.text(row.date, cx + 4 + fW, y + reconRowH * 0.67);

    y += reconRowH;
  });
}

function drawPaymentPage(
  doc: jsPDF,
  record: ActivityFormRecord,
  marginX: number,
  marginY: number,
  contentW: number,
  contentH: number
) {
  const cutGap = 22;
  const halfH = (contentH - cutGap) / 2;

  drawHalfPaymentSheet(doc, record, marginX, marginY, contentW, halfH);

  // Dashed cut line
  const midY = marginY + halfH + cutGap / 2;
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.75);
  doc.setLineDashPattern([5, 4], 0);
  doc.line(marginX, midY, marginX + contentW, midY);
  doc.setLineDashPattern([], 0);

  drawHalfPaymentSheet(doc, record, marginX, midY + cutGap / 2, contentW, halfH);
}

export function generateFormsPdf(
  record: ActivityFormRecord,
  printOptions: PrintOptions,
  tab: PreviewTab
): { filename: string; pageCount: number } {
  const format = printOptions.pageSize === 'a4' ? 'a4' : 'letter';
  const orientation = printOptions.orientation === 'landscape' ? 'landscape' : 'portrait';
  const doc = new jsPDF({ orientation, unit: 'pt', format });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginMm = printOptions.margins === 'narrow' ? 10 : 12;
  const marginX = mmToPt(marginMm);
  const marginY = mmToPt(marginMm);
  const contentW = pageW - marginX * 2;
  const contentH = pageH - marginY * 2;

  let pageCount = 0;

  if (tab === 'ambos' || tab === 'plan') {
    drawPlanPage1(doc, record, marginX, marginY, contentW, contentH);
    pageCount += 1;

    doc.addPage(format, orientation);
    drawPlanPage2(doc, record, marginX, marginY, contentW, contentH);
    pageCount += 1;
  }

  if (tab === 'ambos' || tab === 'pago') {
    if (pageCount > 0) {
      doc.addPage(format, orientation);
    }
    drawPaymentPage(doc, record, marginX, marginY, contentW, contentH);
    pageCount += 1;
  }

  const label =
    tab === 'plan'
      ? 'Plan_de_Actividad'
      : tab === 'pago'
        ? 'Solicitud_de_Pago'
        : 'Formularios_Actividad_y_Pago';
  const baseName = sanitizeFilename(record.title || record.organization);
  const datePart = record.activityDate ? `_${record.activityDate}` : '';
  const filename = `${label}_${baseName}${datePart}.pdf`;

  doc.save(filename);
  return { filename, pageCount };
}
