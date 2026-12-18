import React, { useState } from 'react';
import { ActivityFormRecord, PrintOptions, RouteView } from '../../types/forms';
import {
  PRINT_GOAL_LABELS,
  calculatePaymentMissingFields,
  calculatePlanMissingFields,
  computePaymentTotals,
  formatDateES,
  formatVES,
  round2,
  safeNumber,
} from '../../utils/formatters';
import { generateFormsPdf } from '../../utils/pdfGenerator';

interface PrintPreviewViewProps {
  record: ActivityFormRecord;
  printOptions: PrintOptions;
  onChangePrintOptions: (opts: PrintOptions) => void;
  onNavigate: (route: RouteView, options?: { focusMissing?: boolean }) => void;
  onMarkPrinted: () => void;
  onNotifyPdfTip: () => void;
  onNotifyPrintUnavailable?: () => void;
  onNotifyPdfExported?: (pageCount: number) => void;
  onNotifyPdfError?: () => void;
}

const HalfPaymentSheet: React.FC<{ record: ActivityFormRecord }> = ({ record }) => {
  const { totalEstimated, totalReal, advanceAmount, balanceDue } =
    computePaymentTotals(record);

  const paddedRows = Math.max(8, record.paymentItems.length);
  const emptyRowCount = paddedRows - record.paymentItems.length;

  return (
    <div className="w-full flex flex-col text-[9.5px] leading-[1.15] text-black font-body select-text">
      {/* Encabezado principal (50% gris #D9D9D9, 50% blanco con divisor vertical grueso) */}
      <div className="grid grid-cols-2 border-[1.5px] border-black">
        <div className="bg-[#D9D9D9] border-r-[1.5px] border-black px-2 py-1 font-bold text-[14px] tracking-[-0.015em] leading-tight text-black flex items-center">
          Formulario de Solicitud/Aprobación de Pago
        </div>
        <div className="bg-white px-2 py-1 font-bold text-[14px] tracking-[-0.015em] leading-tight text-[#CC0000] text-right flex items-center justify-end">
          Adjuntar los recibos y facturas de respaldo
        </div>
      </div>

      {/* Fila 1 de metadatos: 15% + 35% = 50% exacto | 16.5% + 33.5% = 50% exacto */}
      <table className="w-full border-x border-b border-black border-collapse table-fixed">
        <colgroup>
          <col className="w-[15%]" />
          <col className="w-[35%]" />
          <col className="w-[16.5%]" />
          <col className="w-[33.5%]" />
        </colgroup>
        <tbody>
          <tr className="h-[26px]">
            <td className="px-1.5 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight whitespace-nowrap">
              Nombre de la
              <br />
              organización:
            </td>
            <td className="px-2 py-0.5 border-r border-black bg-white align-middle text-black text-[10px] font-medium">
              {record.organization}
            </td>
            <td className="px-1.5 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight whitespace-nowrap">
              Nombre y
              <br />
              Apellido del Líder:
            </td>
            <td className="px-1.5 py-0.5 bg-white align-middle text-[10px] font-medium">
              {record.leaderFullName}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Fila 2 de metadatos: Etiqueta Propósito del gasto (15%) | Contenido (52%) | Monto de adelanto (9.5%) | Valor (23.5%) */}
      <table className="w-full border-x border-b border-black border-collapse table-fixed">
        <colgroup>
          <col className="w-[15%]" />
          <col className="w-[52%]" />
          <col className="w-[9.5%]" />
          <col className="w-[23.5%]" />
        </colgroup>
        <tbody>
          <tr className="h-[26px]">
            <td className="px-1.5 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight">
              Propósito del
              <br />
              gasto:
            </td>
            <td className="px-2 py-0.5 border-r border-black bg-white align-middle text-black text-[10px]">
              {record.sacredPurpose}
            </td>
            <td className="px-1 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight">
              Monto de
              <br />
              adelanto:
            </td>
            <td className="px-1.5 py-0.5 bg-white align-middle font-mono text-[10px] text-right tabular-nums">
              {formatVES(advanceAmount)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Fila 3 de metadatos: 9.5% + 32% + 8.5% = 50% exacto | 10% + 26% + 14% = 50% exacto */}
      <table className="w-full border-x border-b border-black border-collapse table-fixed">
        <colgroup>
          <col className="w-[9.5%]" />
          <col className="w-[32%]" />
          <col className="w-[8.5%]" />
          <col className="w-[10%]" />
          <col className="w-[26%]" />
          <col className="w-[14%]" />
        </colgroup>
        <tbody>
          <tr className="h-[26px]">
            <td className="px-1.5 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight">
              Firma del
              <br />
              Obispo:
            </td>
            <td className="px-1.5 py-0.5 border-r border-black bg-white" />
            <td className="px-1 py-0.5 border-r border-black bg-white align-top">
              <div className="flex flex-col justify-between h-full">
                <span className="text-[8.5px] font-bold">Fecha:</span>
                <span className="font-mono text-[8.5px] tabular-nums text-center">
                  {formatDateES(record.bishopSignatureDate)}
                </span>
              </div>
            </td>
            <td className="px-1.5 py-0.5 border-r border-black bg-[#D9D9D9] font-bold align-top text-[9px] leading-tight">
              Nombre del
              <br />
              Cobrador:
            </td>
            <td className="px-1.5 py-0.5 border-r border-black bg-white align-middle text-[10px] truncate">
              {record.collectorName}
            </td>
            <td className="px-1 py-0.5 bg-white align-top">
              <div className="flex flex-col justify-between h-full">
                <span className="text-[8.5px] font-bold">Fecha:</span>
                <span className="font-mono text-[8.5px] tabular-nums text-center">
                  {formatDateES(record.collectorDate)}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Tabla de productos o servicios */}
      <table className="w-full border-x border-b border-black border-collapse table-fixed">
        <colgroup>
          <col className="w-[17%]" />
          <col className="w-[45.5%]" />
          <col className="w-[8.5%]" />
          <col className="w-[14.5%]" />
          <col className="w-[14.5%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-black text-center font-bold bg-[#D9D9D9]">
            <th className="px-1 py-0.5 border-r border-black font-bold">Proveedor</th>
            <th className="px-1 py-0.5 border-r border-black font-bold">
              Nombre del producto o servicio
            </th>
            <th className="px-1 py-0.5 border-r border-black font-bold">Cantidad</th>
            <th className="px-1 py-0.5 border-r border-black font-bold leading-tight">
              Precio
              <br />
              Estimado
            </th>
            <th className="px-1 py-0.5 font-bold leading-tight">
              Precio
              <br />
              Real
            </th>
          </tr>
        </thead>
        <tbody>
          {record.paymentItems.map((item) => {
            const est = round2(safeNumber(item.quantity) * safeNumber(item.unitPrice));
            const real = item.realPriceOverridden ? safeNumber(item.realPrice) : est;
            return (
              <tr key={item.id} className="border-b border-black h-[16.5px] bg-white">
                <td className="px-1.5 py-0 border-r border-black truncate">{item.provider}</td>
                <td className="px-1.5 py-0 border-r border-black truncate">
                  {item.description}
                </td>
                <td className="px-1 py-0 border-r border-black font-mono text-center tabular-nums">
                  {item.quantity}
                </td>
                <td className="px-1 py-0 border-r border-black font-mono text-right tabular-nums whitespace-nowrap">
                  {formatVES(est)}
                </td>
                <td className="px-1 py-0 font-mono text-right tabular-nums whitespace-nowrap">
                  {formatVES(real)}
                </td>
              </tr>
            );
          })}
          {Array.from({ length: emptyRowCount }).map((_, idx) => (
            <tr key={`empty-pay-${idx}`} className="border-b border-black h-[16.5px] bg-white">
              <td className="border-r border-black" />
              <td className="border-r border-black" />
              <td className="border-r border-black" />
              <td className="border-r border-black" />
              <td />
            </tr>
          ))}
          <tr className="border-b border-black font-bold h-[19px] bg-white">
            <td
              colSpan={2}
              className="px-1.5 py-0 border-r border-black text-right font-bold text-[12px]"
            >
              Totales:
            </td>
            <td className="px-1 py-0 border-r border-black bg-[#D9D9D9]" />
            <td className="px-1 py-0 border-r border-black font-mono text-right tabular-nums whitespace-nowrap">
              {formatVES(totalEstimated)}
            </td>
            <td className="px-1 py-0 font-mono text-right tabular-nums whitespace-nowrap">
              {formatVES(totalReal)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Reconciliación del Adelanto Después de la Compra */}
      <div className="bg-[#D9D9D9] border-x border-b border-black px-2 py-0.5 text-center font-bold text-[12px]">
        Reconciliación del Adelanto Después de la Compra
      </div>

      <table className="w-full border-x border-b border-black border-collapse table-fixed">
        <colgroup>
          <col className="w-[17.5%]" />
          <col className="w-[16%]" />
          <col className="w-[23%]" />
          <col className="w-[21.5%]" />
          <col className="w-[22%]" />
        </colgroup>
        <tbody>
          <tr className="border-b border-black h-[17px]">
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[9px]">
              Monto de adelanto:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white font-mono text-right tabular-nums text-[9px]">
              {formatVES(advanceAmount)}
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[8.5px] leading-tight">
              Firma del secretario del Barrio:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white" />
            <td className="px-1.5 py-0 bg-white text-[9px]">
              <span className="font-bold">Fecha:</span>{' '}
              <span className="font-mono tabular-nums">
                {formatDateES(record.secretaryDate)}
              </span>
            </td>
          </tr>
          <tr className="border-b border-black h-[17px]">
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[9px]">
              Total de gastos:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white font-mono text-right tabular-nums text-[9px]">
              {formatVES(totalReal)}
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[8.5px] leading-tight">
              Firma del cobrador:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white" />
            <td className="px-1.5 py-0 bg-white text-[9px]">
              <span className="font-bold">Fecha:</span>{' '}
              <span className="font-mono tabular-nums">
                {formatDateES(record.collectorReconciliationDate)}
              </span>
            </td>
          </tr>
          <tr className="h-[17px]">
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[9px]">
              Saldo debido:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white font-mono text-right font-bold tabular-nums text-[9px]">
              {formatVES(balanceDue)}
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-[#D9D9D9] font-bold text-[8.5px] leading-tight">
              Revisión del auditor de Estaca:
            </td>
            <td className="px-1.5 py-0 border-r border-black bg-white" />
            <td className="px-1.5 py-0 bg-white text-[9px]">
              <span className="font-bold">Fecha:</span>{' '}
              <span className="font-mono tabular-nums">
                {formatDateES(record.auditorDate)}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export const PrintPreviewView: React.FC<PrintPreviewViewProps> = ({
  record,
  printOptions,
  onChangePrintOptions,
  onNavigate,
  onMarkPrinted,
  onNotifyPdfTip,
  onNotifyPrintUnavailable,
  onNotifyPdfExported,
  onNotifyPdfError,
}) => {
  const [previewTab, setPreviewTab] = useState<'ambos' | 'plan' | 'pago'>(
    printOptions.includeBoth ? 'ambos' : 'plan'
  );
  const [validationModalOpen, setValidationModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'print' | 'pdf'>('print');

  const planMissing = calculatePlanMissingFields(record);
  const paymentMissing = calculatePaymentMissingFields(record);
  const allMissing = [...planMissing, ...paymentMissing];

  const totalAnticipated = round2(
    record.anticipatedExpenses.reduce((sum, r) => sum + safeNumber(r.amount), 0)
  );
  const totalActual = round2(
    record.actualExpenses.reduce((sum, r) => sum + safeNumber(r.amount), 0)
  );

  const handleTabChange = (tab: 'ambos' | 'plan' | 'pago') => {
    setPreviewTab(tab);
    onChangePrintOptions({
      ...printOptions,
      includeBoth: tab === 'ambos',
    });
  };

  const executePdfDownload = (notifyAsFallback: boolean) => {
    try {
      const { pageCount } = generateFormsPdf(record, printOptions, previewTab);
      onMarkPrinted();
      if (notifyAsFallback) {
        onNotifyPrintUnavailable?.();
      } else if (onNotifyPdfExported) {
        onNotifyPdfExported(pageCount);
      } else {
        onNotifyPdfTip();
      }
    } catch {
      onNotifyPdfError?.();
    }
  };

  const executePrint = (mode: 'print' | 'pdf') => {
    if (mode === 'pdf') {
      executePdfDownload(false);
      return;
    }

    let triggered = false;
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      try {
        window.print();
        triggered = true;
      } catch {
        triggered = false;
      }
    }

    if (!triggered) {
      executePdfDownload(true);
      return;
    }

    onMarkPrinted();
  };

  const handleRequestPrint = (mode: 'print' | 'pdf') => {
    const relevantMissing =
      previewTab === 'plan'
        ? planMissing
        : previewTab === 'pago'
          ? paymentMissing
          : allMissing;

    if (relevantMissing.length > 0) {
      setPendingAction(mode);
      setValidationModalOpen(true);
      return;
    }
    executePrint(mode);
  };

  const visiblePagesCount = previewTab === 'ambos' ? 3 : previewTab === 'plan' ? 2 : 1;
  const pageSizeLabel =
    printOptions.pageSize === 'letter' ? 'Formato Carta (8.5 × 11 in)' : 'Formato A4 (210 × 297 mm)';

  const anticipatedEmptyRows = Math.max(0, 7 - record.anticipatedExpenses.length);
  const actualEmptyRows = Math.max(0, 12 - record.actualExpenses.length);

  const pageMarginCss = printOptions.margins === 'narrow' ? '10mm' : '15mm';
  const pageSizeCss = `${printOptions.pageSize === 'letter' ? 'letter' : 'A4'} ${printOptions.orientation}`;
  const printSheetHeight =
    printOptions.pageSize === 'letter'
      ? printOptions.orientation === 'landscape'
        ? printOptions.margins === 'narrow'
          ? '7.4in'
          : '7.0in'
        : printOptions.margins === 'narrow'
          ? '9.9in'
          : '9.45in'
      : printOptions.orientation === 'landscape'
        ? printOptions.margins === 'narrow'
          ? '182mm'
          : '172mm'
        : printOptions.margins === 'narrow'
          ? '269mm'
          : '259mm';

  return (
    <div className="print-wrapper max-w-[1380px] mx-auto flex flex-col gap-4">
      <style>{`@page { size: ${pageSizeCss}; margin: ${pageMarginCss}; } @media print { :root { --print-sheet-height: ${printSheetHeight}; } }`}</style>

      {/* Encabezado y acciones */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[22px] lg:text-[28px] font-semibold text-primary tracking-tight">
            Vista previa e impresión
          </h1>
          <p className="font-body text-[14px] text-on-surface-variant">
            Revisa el formato oficial antes de imprimir o guardar como PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('plan')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent text-on-surface-variant hover:bg-surface-variant hover:text-on-surface font-label text-[14px] font-medium"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Volver a editar</span>
          </button>
          <button
            type="button"
            onClick={() => handleRequestPrint('pdf')}
            className="touch-manipulation inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface text-primary border border-outline hover:bg-surface-variant font-label text-[14px] font-medium"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              picture_as_pdf
            </span>
            <span>Exportar PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleRequestPrint('print')}
            className="touch-manipulation inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-[14px] font-medium"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Banner de advertencia por campo obligatorio vacío */}
      {planMissing.length > 0 && (
        <div
          role="alert"
          className="no-print flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-warning-container border border-warning/30 text-on-warning-container"
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
              warning
            </span>
            <p className="font-body text-[14px]">
              <strong>Atención:</strong> Falta completar{' '}
              <em>{planMissing.join(', ')}</em> en Plan de Actividad antes de la impresión final.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('plan', { focusMissing: true })}
            className="font-label text-[13px] font-semibold underline hover:opacity-80"
          >
            Ir a completar
          </button>
        </div>
      )}

      {/* Selector segmentado */}
      <div className="no-print flex items-center justify-between flex-wrap gap-3">
        <div
          className="inline-flex rounded-xl bg-surface-variant p-1 border border-outline-variant"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'ambos'}
            onClick={() => handleTabChange('ambos')}
            className={`px-4 py-1.5 rounded-lg font-label text-[13px] transition-colors ${
              previewTab === 'ambos'
                ? 'bg-surface text-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface font-medium'
            }`}
          >
            Ambos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'plan'}
            onClick={() => handleTabChange('plan')}
            className={`px-4 py-1.5 rounded-lg font-label text-[13px] transition-colors ${
              previewTab === 'plan'
                ? 'bg-surface text-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface font-medium'
            }`}
          >
            Plan de Actividad
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'pago'}
            onClick={() => handleTabChange('pago')}
            className={`px-4 py-1.5 rounded-lg font-label text-[13px] transition-colors ${
              previewTab === 'pago'
                ? 'bg-surface text-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface font-medium'
            }`}
          >
            Solicitud de Pago
          </button>
        </div>
        <span className="font-label text-[12px] text-on-surface-variant">
          Mostrando {visiblePagesCount} {visiblePagesCount === 1 ? 'página' : 'páginas'} ·{' '}
          {pageSizeLabel}
        </span>
      </div>

      {/* Layout de Previsualización + Panel de Opciones */}
      <div className="print-grid grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Área central tipo hoja de papel tamaño Carta completa sin scrollbars */}
        <div className="print-container lg:col-span-9 bg-surface-variant p-3 sm:p-5 lg:p-6 rounded-xl border border-outline-variant flex flex-col items-center gap-6 overflow-visible">
          {(previewTab === 'ambos' || previewTab === 'plan') && (
            <>
              {/* Hoja 1: Plan de Actividad (Página 1 - Carta 8.5 x 11 in) */}
              <article
                className={`print-sheet letter-sheet w-full ${
                  printOptions.orientation === 'landscape'
                    ? 'max-w-[920px] lg:aspect-[11/8.5]'
                    : 'max-w-[760px] lg:aspect-[8.5/11]'
                } bg-white border border-outline-variant shadow-md px-6 pt-8 pb-8 sm:px-10 sm:pt-10 sm:pb-10 text-black flex flex-col justify-between gap-2 text-[11px] leading-[1.28]`}
              >
                <div className="flex flex-col gap-2">
                  <header className="text-center pt-1 print:pt-0">
                    <h2 className="font-headline text-[16px] font-bold italic uppercase tracking-wide text-black">
                      PLAN DE ACTIVIDAD
                    </h2>
                  </header>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Estaca:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.stake}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Organización:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.organization}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Barrio:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.ward}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Fecha de actividad:</span>
                      <span className="flex-1 border-b border-black pb-0.5 font-mono tabular-nums min-h-[16px]">
                        {formatDateES(record.activityDate)}
                      </span>
                    </div>
                  </div>

                  {/* Propósito Sagrado */}
                  <div className="flex flex-col gap-0.5 pt-0.5">
                    <p>
                      <span className="font-bold">
                        PROPÓSITO <span className="underline">SAGRADO</span> de la actividad
                      </span>{' '}
                      (para satisfacer las necesidades espirituales y temporales de los participantes):
                    </p>
                    <p className="border-b border-black pb-0.5 min-h-[18px]">
                      {record.sacredPurpose}
                    </p>
                    <div className="border-b border-black h-3.5" />
                  </div>

                  {/* Meta(s): Lista vertical de 10 casillas */}
                  <div className="flex flex-col gap-0.5 pt-0.5">
                    <p className="font-bold">META(S):</p>
                    <div className="flex flex-col gap-[2px] pl-3">
                      {PRINT_GOAL_LABELS.map((goalLabel, idx) => {
                        const isChecked = record.selectedGoals.includes(idx);
                        const isBlueAccent = idx === 2 || idx === 7 || idx === 9;
                        return (
                          <div key={goalLabel} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className={`mt-[2px] inline-flex items-center justify-center w-[10px] h-[10px] border text-[8px] leading-none font-bold shrink-0 ${
                                isBlueAccent ? 'border-primary text-primary' : 'border-black text-black'
                              }`}
                            >
                              {isChecked ? '✓' : ''}
                            </span>
                            <span className={isBlueAccent ? 'text-primary font-semibold' : ''}>
                              {goalLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Asistentes y Responsables */}
                  <div className="flex flex-col gap-1 pt-0.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">
                        Total estimado de asistentes (investigadores, conversos, menos activos):
                      </span>
                      <span className="flex-1 border-b border-black pb-0.5 font-mono tabular-nums min-h-[16px]">
                        {record.estimatedAttendees}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Responsables de la actividad:</span>
                      {record.activityLeaders.trim() ? (
                        <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                          {record.activityLeaders}
                        </span>
                      ) : (
                        <span className="flex-1 border-b border-black pb-0.5 text-error italic min-h-[16px]">
                          Pendiente por completar
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Responsables limpieza capilla:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.chapelCleaningLeaders}
                      </span>
                    </div>
                  </div>

                  {/* Plan de Presupuesto */}
                  <div className="pt-0.5 flex flex-col gap-1">
                    <h3 className="text-center font-headline text-[13px] font-bold italic">
                      PLAN DE PRESUPUESTO{' '}
                      <span className="font-normal underline">(Antes de la actividad)</span>
                    </h3>
                    <table className="w-full text-left border border-black border-collapse table-fixed">
                      <colgroup>
                        <col className="w-[14%]" />
                        <col className="w-[68%]" />
                        <col className="w-[18%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-black">
                          <th colSpan={3} className="px-2 py-0.5 text-center font-bold uppercase">
                            GASTOS ANTICIPADOS
                          </th>
                        </tr>
                        <tr className="border-b border-black bg-white">
                          <th className="px-1.5 py-0.5 border-r border-black text-center font-semibold">
                            Cantidad
                          </th>
                          <th className="px-2 py-0.5 border-r border-black text-center font-semibold">
                            Descripción (invitaciones, equipos, incentivos, servicios, refrigerio)
                          </th>
                          <th className="px-1.5 py-0.5 text-center font-semibold">Importe</th>
                        </tr>
                      </thead>
                      <tbody>
                        {record.anticipatedExpenses.map((row) => (
                          <tr key={row.id} className="border-b border-black h-[20px]">
                            <td className="px-1.5 py-0 border-r border-black font-mono text-center tabular-nums">
                              {row.quantity}
                            </td>
                            <td className="px-2 py-0 border-r border-black truncate">
                              {row.description}
                            </td>
                            <td className="px-1.5 py-0 font-mono text-right tabular-nums whitespace-nowrap">
                              {formatVES(row.amount)}
                            </td>
                          </tr>
                        ))}
                        {Array.from({ length: anticipatedEmptyRows }).map((_, idx) => (
                          <tr key={`ant-empty-${idx}`} className="border-b border-black h-[20px]">
                            <td className="border-r border-black" />
                            <td className="border-r border-black" />
                            <td />
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="font-bold h-[22px]">
                          <td
                            colSpan={2}
                            className="px-2 py-0.5 border-r border-black text-right"
                          >
                            TOTAL de gastos <span className="italic">ANTICIPADOS</span>
                          </td>
                          <td className="px-1.5 py-0.5 font-mono text-right tabular-nums whitespace-nowrap">
                            {formatVES(totalAnticipated)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Firmas y pie de página */}
                <div className="pt-2 pb-4 print:pb-1 flex flex-col gap-2.5">
                  <p className="text-center font-bold italic">FIRMAS</p>
                  <div className="grid grid-cols-3 gap-6 text-center">
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Comprador</span>
                    </div>
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Líder de la organización auxiliar</span>
                    </div>
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Obispo / Presidente</span>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[10px] pt-2 print:pt-0.5">1</div>
                </div>
              </article>

              {/* Hoja 2: Plan de Actividad (Página 2 - Rendición de Cuentas - Carta 8.5 x 11 in) */}
              <article
                className={`print-sheet letter-sheet w-full ${
                  printOptions.orientation === 'landscape'
                    ? 'max-w-[920px] lg:aspect-[11/8.5]'
                    : 'max-w-[760px] lg:aspect-[8.5/11]'
                } bg-white border border-outline-variant shadow-md px-6 pt-8 pb-8 sm:px-10 sm:pt-10 sm:pb-10 text-black flex flex-col justify-between gap-2 text-[11px] leading-[1.28]`}
              >
                <div className="flex flex-col gap-2.5">
                  <header className="text-center pt-1 print:pt-0">
                    <h2 className="font-headline text-[16px] font-bold italic uppercase tracking-wide text-black">
                      PLAN DE ACTIVIDAD
                    </h2>
                  </header>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Estaca:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.stake}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Organización:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.organization}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Barrio:</span>
                      <span className="flex-1 border-b border-black pb-0.5 min-h-[16px]">
                        {record.ward}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-semibold shrink-0">Fecha de actividad:</span>
                      <span className="flex-1 border-b border-black pb-0.5 font-mono tabular-nums min-h-[16px]">
                        {formatDateES(record.activityDate)}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-center font-headline text-[13px] font-bold italic pt-6">
                    RENDICIÓN DE CUENTAS{' '}
                    <span className="font-normal underline">(concluida la actividad)</span>
                  </h3>

                  <p className="leading-snug">
                    <span className="font-bold underline">NOTA:</span> La persona quien firma será
                    responsable de presentar los comprobantes de gastos adquiridos{' '}
                    <span className="font-bold italic underline">
                      dentro de un tiempo de 7 días MÁXIMOS después de concluida la actividad.
                    </span>{' '}
                    (Se advierte que <span className="underline">no se aprobará</span> ningún
                    presupuesto sin haber presentado comprobantes de la actividad anterior.)
                  </p>

                  <div className="flex flex-col gap-1">
                    <div className="flex items-baseline gap-1.5 max-w-xs">
                      <span className="font-semibold shrink-0">Total que asistieron:</span>
                      <span className="flex-1 border-b border-black min-h-[16px] font-mono tabular-nums">
                        {record.actualAttendees}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5 max-w-lg">
                      <span className="font-semibold shrink-0">Pagado a</span>
                      <span className="flex-1 border-b border-black min-h-[16px]">
                        {record.paidTo}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-6 max-w-lg">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-semibold shrink-0">Cheque Nº</span>
                        <span className="flex-1 border-b border-black min-h-[16px] font-mono">
                          {record.checkNumber}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-semibold shrink-0">Monto:</span>
                        <span className="flex-1 border-b border-black min-h-[16px] font-mono tabular-nums">
                          {record.accountedAmount === '' ? '' : formatVES(record.accountedAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <table className="w-full text-left border border-black border-collapse table-fixed">
                      <colgroup>
                        <col className="w-[20%]" />
                        <col className="w-[28%]" />
                        <col className="w-[13%]" />
                        <col className="w-[22%]" />
                        <col className="w-[17%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-black">
                          <th colSpan={5} className="px-2 py-0.5 text-center font-bold uppercase">
                            GASTOS ACTUALES
                          </th>
                        </tr>
                        <tr className="border-b border-black bg-white text-center">
                          <th className="px-1.5 py-0.5 border-r border-black font-semibold">
                            Comprobante
                          </th>
                          <th className="px-1.5 py-0.5 border-r border-black font-semibold">
                            Concepto
                          </th>
                          <th className="px-1 py-0.5 border-r border-black font-semibold leading-tight">
                            Fecha de pago
                          </th>
                          <th className="px-1.5 py-0.5 border-r border-black font-semibold">
                            Proveedor
                          </th>
                          <th className="px-1.5 py-0.5 font-semibold">Monto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {record.actualExpenses.map((row) => (
                          <tr key={row.id} className="border-b border-black h-[20px]">
                            <td className="px-1.5 py-0 border-r border-black font-mono truncate">
                              {row.receipt}
                            </td>
                            <td className="px-1.5 py-0 border-r border-black truncate">
                              {row.concept}
                            </td>
                            <td className="px-1 py-0 border-r border-black font-mono text-center tabular-nums">
                              {formatDateES(row.paymentDate)}
                            </td>
                            <td className="px-1.5 py-0 border-r border-black truncate">
                              {row.provider}
                            </td>
                            <td className="px-1.5 py-0 font-mono text-right tabular-nums whitespace-nowrap">
                              {formatVES(row.amount)}
                            </td>
                          </tr>
                        ))}
                        {Array.from({ length: actualEmptyRows }).map((_, idx) => (
                          <tr key={`act-empty-${idx}`} className="border-b border-black h-[20px]">
                            <td className="border-r border-black" />
                            <td className="border-r border-black" />
                            <td className="border-r border-black" />
                            <td className="border-r border-black" />
                            <td />
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="font-bold h-[22px]">
                          <td
                            colSpan={4}
                            className="px-2 py-0.5 border-r border-black text-right"
                          >
                            TOTAL de gastos <span className="italic">ACTUALES</span>
                          </td>
                          <td className="px-1.5 py-0.5 font-mono text-right tabular-nums whitespace-nowrap">
                            {formatVES(totalActual)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Firmas y pie de página */}
                <div className="pt-2 pb-5 print:pb-1 flex flex-col gap-2.5">
                  <p className="text-center font-bold italic">FIRMAS</p>
                  <div className="grid grid-cols-3 gap-6 text-center">
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Comprador</span>
                    </div>
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Líder de la organización auxiliar</span>
                    </div>
                    <div>
                      <div className="border-b border-black h-5 mb-1" />
                      <span className="font-semibold">Obispo / Presidente</span>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[10px] pt-2 print:pt-0.5">2</div>
                </div>
              </article>
            </>
          )}

          {(previewTab === 'ambos' || previewTab === 'pago') && (
            /* Hoja 3: Formulario de Solicitud/Aprobación de Pago (Tamaño Carta 8.5 x 11 in con 2 copias de media página) */
            <article
              className={`print-sheet letter-sheet letter-payment-sheet w-full ${
                printOptions.orientation === 'landscape'
                  ? 'max-w-[920px] lg:aspect-[11/8.5]'
                  : 'max-w-[760px] lg:aspect-[8.5/11]'
              } bg-white border border-outline-variant shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-between gap-2`}
            >
              <div className="w-full flex-1 flex flex-col justify-center">
                <HalfPaymentSheet record={record} />
              </div>
              <div className="w-full border-t border-dashed border-black my-1" />
              <div className="w-full flex-1 flex flex-col justify-center">
                <HalfPaymentSheet record={record} />
              </div>
            </article>
          )}
        </div>

        {/* Panel lateral de opciones de impresión */}
        <aside className="no-print lg:col-span-3 bg-surface rounded-xl border border-outline-variant p-5 shadow-sm flex flex-col gap-4 sticky top-20">
          <h2 className="font-headline text-[18px] font-semibold text-on-surface border-b border-outline-variant pb-2">
            Opciones de impresión
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[13px] font-medium text-on-surface">
              Tamaño de página
            </span>
            <select
              value={printOptions.pageSize}
              onChange={(e) =>
                onChangePrintOptions({
                  ...printOptions,
                  pageSize: e.target.value as 'letter' | 'a4',
                })
              }
              className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
            >
              <option value="letter">Carta (Letter · 8.5 × 11 in)</option>
              <option value="a4">A4 (210 × 297 mm)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[13px] font-medium text-on-surface">
              Orientación
            </span>
            <select
              value={printOptions.orientation}
              onChange={(e) =>
                onChangePrintOptions({
                  ...printOptions,
                  orientation: e.target.value as 'portrait' | 'landscape',
                })
              }
              className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
            >
              <option value="portrait">Vertical (Retrato)</option>
              <option value="landscape">Horizontal</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[13px] font-medium text-on-surface">Márgenes</span>
            <select
              value={printOptions.margins}
              onChange={(e) =>
                onChangePrintOptions({
                  ...printOptions,
                  margins: e.target.value as 'standard' | 'narrow',
                })
              }
              className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
            >
              <option value="standard">Estándar (15 mm)</option>
              <option value="narrow">Estrechos (10 mm)</option>
            </select>
          </label>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={previewTab === 'ambos'}
              onChange={(e) => handleTabChange(e.target.checked ? 'ambos' : 'plan')}
              className="rounded border-outline text-primary focus:ring-primary"
            />
            <span className="font-body text-[14px] text-on-surface">
              Incluir ambos formularios en el mismo PDF
            </span>
          </label>

          <button
            type="button"
            onClick={() => handleRequestPrint('print')}
            className="touch-manipulation mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-[14px] font-semibold shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              print
            </span>
            <span>Imprimir / Guardar como PDF</span>
          </button>
        </aside>
      </div>

      {/* Modal de validación antes de imprimir */}
      {validationModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-validation-title"
          className="no-print fixed inset-0 z-50 bg-on-background/40 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-surface border border-outline-variant shadow-xl p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  warning
                </span>
              </span>
              <div>
                <h2
                  id="print-validation-title"
                  className="font-headline text-[16px] font-semibold text-on-surface"
                >
                  Campos pendientes antes de imprimir
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-1">
                  Los siguientes campos obligatorios aún están vacíos:
                </p>
                <ul className="mt-2 list-disc list-inside text-[13px] text-on-surface">
                  {(previewTab === 'plan'
                    ? planMissing
                    : previewTab === 'pago'
                      ? paymentMissing
                      : allMissing
                  ).map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => {
                  setValidationModalOpen(false);
                  if (planMissing.length > 0) {
                    onNavigate('plan', { focusMissing: true });
                  } else {
                    onNavigate('pago');
                  }
                }}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-[13px] font-medium"
              >
                Ir a completar
              </button>
              <button
                type="button"
                onClick={() => {
                  executePrint(pendingAction);
                  setValidationModalOpen(false);
                }}
                className="touch-manipulation px-4 py-2 rounded-lg border border-outline text-on-surface hover:bg-surface-variant text-[13px] font-medium"
              >
                Imprimir de todos modos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
