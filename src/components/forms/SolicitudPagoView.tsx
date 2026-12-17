import React, { useState, useRef, useEffect } from 'react';
import {
  ActivityFormRecord,
  OrganizationName,
  PaymentItem,
  RouteView,
} from '../../types/forms';
import {
  ORGANIZATIONS,
  computePaymentTotals,
  formatVES,
  parseVESInput,
  round2,
  safeNumber,
} from '../../utils/formatters';

interface SolicitudPagoViewProps {
  record: ActivityFormRecord;
  onChange: (updated: ActivityFormRecord) => void;
  onSaveDraft: () => void;
  onNavigate: (route: RouteView) => void;
  onPrint: () => void;
}

export const SolicitudPagoView: React.FC<SolicitudPagoViewProps> = ({
  record,
  onChange,
  onSaveDraft,
  onNavigate,
  onPrint,
}) => {
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [editingAdvance, setEditingAdvance] = useState(false);
  const [editingAdvanceRaw, setEditingAdvanceRaw] = useState('');

  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [editingUnitRaw, setEditingUnitRaw] = useState('');

  const [editingRealId, setEditingRealId] = useState<string | null>(null);
  const [editingRealRaw, setEditingRealRaw] = useState('');

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOrgDropdownOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOrgDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const updateField = <K extends keyof ActivityFormRecord>(
    key: K,
    value: ActivityFormRecord[K]
  ) => {
    onChange({
      ...record,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleBishopDateChange = (newDate: string) => {
    onChange({
      ...record,
      bishopSignatureDate: newDate,
      collectorDate: record.collectorDateSynced ? newDate : record.collectorDate,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCollectorDateChange = (newDate: string) => {
    onChange({
      ...record,
      collectorDate: newDate,
      collectorDateSynced: newDate === record.bishopSignatureDate,
      updatedAt: new Date().toISOString(),
    });
  };

  const addPaymentRow = () => {
    const newRow: PaymentItem = {
      id: `pay-${Date.now()}`,
      provider: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      realPrice: 0,
      realPriceOverridden: false,
    };
    updateField('paymentItems', [...record.paymentItems, newRow]);
  };

  const updatePaymentRow = (id: string, patch: Partial<PaymentItem>) => {
    updateField(
      'paymentItems',
      record.paymentItems.map((row) => {
        if (row.id !== id) return row;
        const merged = { ...row, ...patch };
        if (!merged.realPriceOverridden) {
          merged.realPrice = round2(
            safeNumber(merged.quantity) * safeNumber(merged.unitPrice)
          );
        }
        return merged;
      })
    );
  };

  const removePaymentRow = (id: string) => {
    updateField(
      'paymentItems',
      record.paymentItems.filter((row) => row.id !== id)
    );
  };

  const { totalEstimated, totalReal, advanceAmount, balanceDue } =
    computePaymentTotals(record);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-20 lg:pb-0">
      {/* Breadcrumb + Encabezado */}
      <div className="flex flex-col gap-2">
        <nav
          aria-label="Ruta de navegación"
          className="flex items-center gap-1.5 font-label text-[12px] text-on-surface-variant"
        >
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="hover:text-primary hover:underline"
          >
            Panel de control
          </button>
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            chevron_right
          </span>
          <span className="text-on-surface font-medium">Solicitud de Pago</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-headline text-[22px] lg:text-[28px] font-semibold text-primary tracking-tight">
              Solicitud de Pago
            </h1>
            <p className="font-body text-[14px] text-on-surface-variant mt-1">
              Formulario de Solicitud / Aprobación de Pago en Bolívares (VES). Adjuntar recibos y facturas de respaldo.
            </p>
          </div>

          <div className="hidden lg:flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface text-primary border border-outline hover:bg-surface-variant font-label text-[14px] font-medium transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                save
              </span>
              <span>Guardar borrador</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface text-primary border border-outline hover:bg-surface-variant font-label text-[14px] font-medium transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                visibility
              </span>
              <span>Vista previa</span>
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-[14px] font-medium transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                print
              </span>
              <span>Imprimir / Exportar PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sección 1: Datos de la organización */}
      <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
        <header className="border-b border-outline-variant pb-3">
          <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
            1. Datos de la organización
          </h2>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Combobox personalizado de organización */}
          <div ref={dropdownRef} className="relative flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                id="org-select-label"
                className="font-label text-[13px] font-medium text-on-surface"
              >
                Nombre de la organización
              </span>
              <span
                title="Sincronizado con Plan de Actividad"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-[12px]"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  link
                </span>
                <span>Sincronizado</span>
              </span>
            </div>

            <button
              type="button"
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={orgDropdownOpen}
              aria-labelledby="org-select-label"
              aria-controls="org-select-listbox"
              onClick={() => setOrgDropdownOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 font-body text-[14px] text-on-surface bg-surface transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                orgDropdownOpen
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-outline hover:border-primary/60'
              }`}
            >
              <span>{record.organization}</span>
              <span
                className={`material-symbols-outlined text-[18px] ${
                  orgDropdownOpen ? 'text-primary' : 'text-on-surface-variant'
                }`}
                aria-hidden="true"
              >
                {orgDropdownOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {orgDropdownOpen && (
              <ul
                id="org-select-listbox"
                role="listbox"
                aria-labelledby="org-select-label"
                className="w-full rounded-xl border border-outline bg-surface shadow-md py-1 divide-y divide-outline-variant/40 z-20"
              >
                {ORGANIZATIONS.map((org) => {
                  const selected = org === record.organization;
                  return (
                    <li
                      key={org}
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        updateField('organization', org as OrganizationName);
                        setOrgDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2 text-[14px] cursor-pointer transition-colors ${
                        selected
                          ? 'bg-primary-container text-on-primary-container font-semibold'
                          : 'text-on-surface hover:bg-surface-variant'
                      }`}
                    >
                      <span>{org}</span>
                      {selected && (
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          check
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="font-label text-[12px] text-on-surface-variant mt-1">
              Al seleccionar una organización aquí, se actualiza automáticamente en el Plan de Actividad.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Nombre y Apellido del Líder
              </span>
              <input
                type="text"
                value={record.leaderFullName}
                onChange={(e) => updateField('leaderFullName', e.target.value)}
                placeholder="Ej. Elena Rodríguez de Pérez"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Monto de adelanto (VES)
              </span>
              <input
                type="text"
                value={editingAdvance ? editingAdvanceRaw : formatVES(record.advanceAmount)}
                onFocus={() => {
                  setEditingAdvance(true);
                  setEditingAdvanceRaw(
                    record.advanceAmount ? record.advanceAmount.toFixed(2).replace('.', ',') : ''
                  );
                }}
                onChange={(e) => {
                  setEditingAdvanceRaw(e.target.value);
                  updateField('advanceAmount', parseVESInput(e.target.value));
                }}
                onBlur={() => setEditingAdvance(false)}
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between gap-2">
                <span className="font-label text-[13px] font-medium text-on-surface">
                  Propósito del gasto
                </span>
                <span
                  title="Sincronizado con Plan de Actividad"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-[12px]"
                >
                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                    link
                  </span>
                  <span>Sincronizado</span>
                </span>
              </span>
              <textarea
                rows={3}
                value={record.sacredPurpose}
                onChange={(e) => updateField('sacredPurpose', e.target.value)}
                placeholder="Propósito del gasto (sincronizado con Propósito Sagrado)..."
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Sección 2: Detalle de gastos (Tabla editable en VES) */}
      <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              2. Detalle de gastos (VES)
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
              El precio estimado se calcula automáticamente en Bolívares según cantidad y precio unitario.
            </p>
          </div>
          <button
            type="button"
            onClick={addPaymentRow}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface text-primary hover:bg-surface-variant font-label text-[13px] font-medium whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Agregar fila</span>
          </button>
        </header>

        <div className="overflow-x-auto border border-outline-variant rounded-lg">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead className="bg-surface-variant border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-36">
                  Proveedor
                </th>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant">
                  Producto o servicio
                </th>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-20 text-right">
                  Cant.
                </th>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-36 text-right">
                  Precio unit. (VES)
                </th>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-36 text-right">
                  Precio Estimado
                </th>
                <th scope="col" className="px-3 py-2.5 font-label text-[12px] font-medium text-on-surface-variant w-36 text-right">
                  Precio Real
                </th>
                <th scope="col" className="px-3 py-2.5 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {record.paymentItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-[13px] text-on-surface-variant">
                    No hay ítems registrados. Haz clic en «Agregar fila» para añadir productos o servicios.
                  </td>
                </tr>
              ) : (
                record.paymentItems.map((item) => {
                  const estimated = round2(safeNumber(item.quantity) * safeNumber(item.unitPrice));
                  const realVal = item.realPriceOverridden ? safeNumber(item.realPrice) : estimated;
                  const isEditingUnit = editingUnitId === item.id;
                  const isEditingReal = editingRealId === item.id;

                  return (
                    <tr key={item.id}>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.provider}
                          onChange={(e) =>
                            updatePaymentRow(item.id, { provider: e.target.value })
                          }
                          placeholder="Proveedor..."
                          className="w-full rounded border border-outline px-2.5 py-1.5 font-body text-[13px] focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            updatePaymentRow(item.id, { description: e.target.value })
                          }
                          placeholder="Nombre del producto o servicio..."
                          className="w-full rounded border border-outline px-2.5 py-1.5 font-body text-[13px] focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          value={item.quantity}
                          onChange={(e) =>
                            updatePaymentRow(item.id, {
                              quantity: Math.max(0, parseInt(e.target.value, 10) || 0),
                            })
                          }
                          className="w-full rounded border border-outline px-2 py-1.5 font-mono text-[13px] tabular-nums text-right focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={isEditingUnit ? editingUnitRaw : formatVES(item.unitPrice)}
                          onFocus={() => {
                            setEditingUnitId(item.id);
                            setEditingUnitRaw(
                              item.unitPrice ? item.unitPrice.toFixed(2).replace('.', ',') : ''
                            );
                          }}
                          onChange={(e) => {
                            setEditingUnitRaw(e.target.value);
                            updatePaymentRow(item.id, {
                              unitPrice: parseVESInput(e.target.value),
                            });
                          }}
                          onBlur={() => setEditingUnitId(null)}
                          className="w-full rounded border border-outline px-2.5 py-1.5 font-mono text-[13px] tabular-nums text-right focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          readOnly
                          value={formatVES(estimated)}
                          className="w-full rounded border border-dashed border-outline bg-surface-readonly px-2.5 py-1.5 font-mono text-[13px] tabular-nums text-on-surface-readonly text-right focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={isEditingReal ? editingRealRaw : formatVES(realVal)}
                          onFocus={() => {
                            setEditingRealId(item.id);
                            setEditingRealRaw(
                              realVal ? realVal.toFixed(2).replace('.', ',') : ''
                            );
                          }}
                          onChange={(e) => {
                            setEditingRealRaw(e.target.value);
                            updatePaymentRow(item.id, {
                              realPrice: parseVESInput(e.target.value),
                              realPriceOverridden: true,
                            });
                          }}
                          onBlur={() => setEditingRealId(null)}
                          className="w-full rounded border border-outline px-2.5 py-1.5 font-mono text-[13px] tabular-nums text-right focus:border-primary focus:outline-none"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removePaymentRow(item.id)}
                          aria-label="Eliminar fila"
                          className="p-1 rounded text-on-surface-variant hover:text-error hover:bg-error-container"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot className="bg-primary-container/50 border-t border-outline">
              <tr>
                <td
                  colSpan={4}
                  className="px-3 py-3 font-label text-[14px] font-bold text-on-surface text-right"
                >
                  Totales:
                </td>
                <td className="px-3 py-3 font-mono text-[14px] font-bold tabular-nums text-primary text-right">
                  {formatVES(totalEstimated)}
                </td>
                <td className="px-3 py-3 font-mono text-[15px] font-bold tabular-nums text-primary text-right">
                  {formatVES(totalReal)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Sección 3: Firmas, Fechas y Reconciliación */}
      <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-5">
        <header className="border-b border-outline-variant pb-3">
          <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
            3. Firmas, fechas y reconciliación
          </h2>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Fecha de firma del obispo
              </span>
              <input
                type="date"
                value={record.bishopSignatureDate}
                onChange={(e) => handleBishopDateChange(e.target.value)}
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="collector-date-input"
                  className="font-label text-[13px] font-medium text-on-surface"
                >
                  Fecha del cobrador
                </label>
                {!record.collectorDateSynced && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...record,
                        collectorDate: record.bishopSignatureDate,
                        collectorDateSynced: true,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      sync
                    </span>
                    <span>Volver a copiar del obispo</span>
                  </button>
                )}
              </div>
              <input
                id="collector-date-input"
                type="date"
                value={record.collectorDate}
                onChange={(e) => handleCollectorDateChange(e.target.value)}
                className={`w-full rounded-lg px-3 py-2 font-mono text-[14px] tabular-nums focus:border-primary focus:bg-surface focus:border-solid focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  record.collectorDateSynced
                    ? 'border border-dashed border-outline bg-surface-readonly text-on-surface-readonly'
                    : 'border border-outline bg-surface text-on-surface'
                }`}
              />
              <span className="font-label text-[12px] text-on-surface-variant">
                Se copia automáticamente de la fecha del obispo; puedes modificarla.
              </span>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Nombre del Cobrador
              </span>
              <input
                type="text"
                value={record.collectorName}
                onChange={(e) => updateField('collectorName', e.target.value)}
                placeholder="Nombre completo del cobrador"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          {/* Reconciliación del Adelanto */}
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-surface-variant/60 border border-outline-variant flex flex-col gap-3">
              <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                Reconciliación del adelanto después de la compra
              </h3>
              <div className="flex items-center justify-between">
                <span className="font-body text-[14px] text-on-surface-variant">
                  Monto de adelanto:
                </span>
                <span className="font-mono text-[14px] tabular-nums text-on-surface">
                  {formatVES(advanceAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-[14px] text-on-surface-variant">
                  Total de gastos:
                </span>
                <span className="font-mono text-[14px] tabular-nums text-on-surface">
                  {formatVES(totalReal)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-outline">
                <span className="font-label text-[14px] font-semibold text-on-surface">
                  {balanceDue >= 0 ? 'Saldo debido (a devolver):' : 'Saldo debido (excedente):'}
                </span>
                <span
                  className={`font-mono text-[16px] font-bold tabular-nums ${
                    balanceDue >= 0 ? 'text-success' : 'text-error'
                  }`}
                >
                  {formatVES(balanceDue)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-on-surface-variant">
                  Fecha Secretario
                </span>
                <input
                  type="date"
                  value={record.secretaryDate}
                  onChange={(e) => updateField('secretaryDate', e.target.value)}
                  className="w-full rounded border border-outline bg-surface px-2 py-1.5 font-mono text-[12px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-on-surface-variant">
                  Fecha Cobrador (Rec.)
                </span>
                <input
                  type="date"
                  value={record.collectorReconciliationDate}
                  onChange={(e) =>
                    updateField('collectorReconciliationDate', e.target.value)
                  }
                  className="w-full rounded border border-outline bg-surface px-2 py-1.5 font-mono text-[12px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] text-on-surface-variant">
                  Fecha Auditor Estaca
                </span>
                <input
                  type="date"
                  value={record.auditorDate}
                  onChange={(e) => updateField('auditorDate', e.target.value)}
                  className="w-full rounded border border-outline bg-surface px-2 py-1.5 font-mono text-[12px]"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-outline-variant">
          <div className="flex flex-col gap-2">
            <div className="h-10 border-b border-on-surface-variant/60" />
            <span className="font-label text-[12px] text-on-surface-variant text-center">
              Firma del Obispo
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-10 border-b border-on-surface-variant/60" />
            <span className="font-label text-[12px] text-on-surface-variant text-center">
              Secretario del Barrio
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-10 border-b border-on-surface-variant/60" />
            <span className="font-label text-[12px] text-on-surface-variant text-center">
              Firma del Cobrador
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-10 border-b border-on-surface-variant/60" />
            <span className="font-label text-[12px] text-on-surface-variant text-center">
              Auditor de Estaca
            </span>
          </div>
        </div>
      </section>

      {/* Botones de acción fijos móvil */}
      <div className="no-print lg:hidden fixed bottom-16 inset-x-0 z-20 bg-surface border-t border-outline-variant px-4 py-2.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onSaveDraft}
          className="py-2 rounded-lg border border-outline bg-surface text-primary font-label text-[13px] font-medium"
        >
          Guardar borrador
        </button>
        <button
          type="button"
          onClick={() => onNavigate('preview')}
          className="py-2 rounded-lg bg-primary text-on-primary font-label text-[13px] font-medium"
        >
          Vista previa
        </button>
      </div>
    </div>
  );
};
