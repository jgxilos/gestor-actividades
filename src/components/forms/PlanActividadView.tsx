import React, { useState, useEffect, useRef } from 'react';
import {
  ActivityFormRecord,
  ActualExpenseItem,
  AnticipatedExpenseItem,
  OrganizationName,
  RouteView,
} from '../../types/forms';
import {
  ACTIVITY_GOALS,
  ORGANIZATIONS,
  calculateCompletion,
  calculatePlanMissingFields,
  formatVES,
  parseVESInput,
  round2,
  safeNumber,
} from '../../utils/formatters';

interface PlanActividadViewProps {
  record: ActivityFormRecord;
  onChange: (updated: ActivityFormRecord) => void;
  onSaveDraft: () => void;
  onNavigate: (route: RouteView) => void;
  onPrint: () => void;
  focusMissing?: boolean;
  onClearFocusMissing?: () => void;
}

export const PlanActividadView: React.FC<PlanActividadViewProps> = ({
  record,
  onChange,
  onSaveDraft,
  onNavigate,
  onPrint,
  focusMissing,
  onClearFocusMissing,
}) => {
  const [stakeEditable, setStakeEditable] = useState(false);
  const [editingAmountId, setEditingAmountId] = useState<string | null>(null);
  const [editingAmountRaw, setEditingAmountRaw] = useState<string>('');
  const [editingAccounted, setEditingAccounted] = useState(false);
  const [editingAccountedRaw, setEditingAccountedRaw] = useState('');
  const [editingActualId, setEditingActualId] = useState<string | null>(null);
  const [editingActualRaw, setEditingActualRaw] = useState('');
  const leadersInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusMissing && leadersInputRef.current) {
      leadersInputRef.current.focus();
      leadersInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocusMissing?.();
    }
  }, [focusMissing, onClearFocusMissing]);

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

  const toggleGoal = (index: number) => {
    const exists = record.selectedGoals.includes(index);
    const next = exists
      ? record.selectedGoals.filter((i) => i !== index)
      : [...record.selectedGoals, index].sort((a, b) => a - b);
    updateField('selectedGoals', next);
  };

  // Anticipated expenses handlers
  const addAnticipatedRow = () => {
    const newItem: AnticipatedExpenseItem = {
      id: `exp-${Date.now()}`,
      quantity: 1,
      description: '',
      amount: 0,
    };
    updateField('anticipatedExpenses', [...record.anticipatedExpenses, newItem]);
  };

  const updateAnticipatedRow = (
    id: string,
    patch: Partial<AnticipatedExpenseItem>
  ) => {
    updateField(
      'anticipatedExpenses',
      record.anticipatedExpenses.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeAnticipatedRow = (id: string) => {
    updateField(
      'anticipatedExpenses',
      record.anticipatedExpenses.filter((row) => row.id !== id)
    );
  };

  // Actual expenses handlers (Page 2)
  const addActualRow = () => {
    const newItem: ActualExpenseItem = {
      id: `act-${Date.now()}`,
      receipt: '',
      concept: '',
      paymentDate: record.activityDate || '',
      provider: '',
      amount: 0,
    };
    updateField('actualExpenses', [...record.actualExpenses, newItem]);
  };

  const updateActualRow = (id: string, patch: Partial<ActualExpenseItem>) => {
    updateField(
      'actualExpenses',
      record.actualExpenses.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeActualRow = (id: string) => {
    updateField(
      'actualExpenses',
      record.actualExpenses.filter((row) => row.id !== id)
    );
  };

  const totalAnticipated = round2(
    record.anticipatedExpenses.reduce((sum, item) => sum + safeNumber(item.amount), 0)
  );
  const totalActual = round2(
    record.actualExpenses.reduce((sum, item) => sum + safeNumber(item.amount), 0)
  );

  const missingFields = calculatePlanMissingFields(record);
  const completionPct = calculateCompletion(record);
  const leadersInvalid = !record.activityLeaders.trim();

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-16 lg:pb-0">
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
          <span className="text-on-surface font-medium">Plan de Actividad</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-headline text-[22px] lg:text-[28px] font-semibold text-primary tracking-tight">
              Plan de Actividad
            </h1>
            <p className="font-body text-[14px] text-on-surface-variant mt-1">
              Planificación previa y rendición de cuentas de la actividad auxiliar.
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

      {/* Formulario */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveDraft();
        }}
        className="flex flex-col gap-6"
      >
        {/* Sección 1: Datos generales */}
        <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
          <header className="border-b border-outline-variant pb-3">
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              1. Datos generales
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
              Información institucional de la unidad y fecha de realización.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Estaca solo lectura con opción de editar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="estaca-input"
                  className="font-label text-[13px] font-medium text-on-surface"
                >
                  Estaca
                </label>
                <button
                  type="button"
                  onClick={() => setStakeEditable((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {stakeEditable ? 'lock' : 'edit'}
                  </span>
                  <span>{stakeEditable ? 'Bloquear' : 'Editar'}</span>
                </button>
              </div>
              <input
                id="estaca-input"
                type="text"
                value={record.stake}
                readOnly={!stakeEditable}
                onChange={(e) => updateField('stake', e.target.value)}
                className={`w-full rounded-lg px-3 py-2 font-body text-[14px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  stakeEditable
                    ? 'border border-outline bg-surface text-on-surface focus:border-primary'
                    : 'border border-dashed border-outline bg-surface-readonly text-on-surface-readonly'
                }`}
              />
              <span className="font-label text-[12px] text-on-surface-variant">
                Campo prellenado (solo lectura por defecto).
              </span>
            </div>

            {/* Barrio */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">Barrio</span>
              <input
                type="text"
                value={record.ward}
                onChange={(e) => updateField('ward', e.target.value)}
                placeholder="Morón"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

            {/* Organización sincronizada */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between gap-2">
                <span className="font-label text-[13px] font-medium text-on-surface">
                  Organización
                </span>
                <span
                  title="Sincronizado con Solicitud de Pago"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-[12px]"
                >
                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                    link
                  </span>
                  <span>Sincronizado</span>
                </span>
              </span>
              <select
                value={record.organization}
                onChange={(e) => updateField('organization', e.target.value as OrganizationName)}
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                {ORGANIZATIONS.map((org) => (
                  <option key={org} value={org}>
                    {org}
                  </option>
                ))}
              </select>
            </label>

            {/* Fecha de actividad con calendario */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Fecha de actividad
              </span>
              <div className="relative flex items-center">
                <input
                  type="date"
                  value={record.activityDate}
                  onChange={(e) => updateField('activityDate', e.target.value)}
                  className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </label>
          </div>
        </section>

        {/* Sección 2: Propósito sagrado y Metas */}
        <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
          <header className="border-b border-outline-variant pb-3">
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              2. Propósito sagrado y Metas
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
              Para satisfacer las necesidades espirituales y temporales de los participantes.
            </p>
          </header>

          <label className="flex flex-col gap-1.5">
            <span className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Propósito sagrado de la actividad
              </span>
              <span
                title="Sincronizado con Solicitud de Pago"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-[12px]"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  link
                </span>
                <span>Sincronizado con Solicitud de Pago</span>
              </span>
            </span>
            <textarea
              rows={3}
              value={record.sacredPurpose}
              onChange={(e) => updateField('sacredPurpose', e.target.value)}
              placeholder="Describe el propósito sagrado y las necesidades espirituales y temporales a atender..."
              className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-[13px] font-medium text-on-surface">
              Meta(s) de la actividad
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
              {ACTIVITY_GOALS.map((goal, idx) => {
                const checked = record.selectedGoals.includes(idx);
                return (
                  <label
                    key={goal}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'border-primary/40 bg-primary-container/25'
                        : 'border-outline-variant hover:bg-surface-variant/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleGoal(idx)}
                      className="mt-0.5 rounded border-outline text-primary focus:ring-primary"
                    />
                    <span className="font-body text-[13px] lg:text-[14px] text-on-surface">
                      {goal}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sección 3: Participantes y Responsables */}
        <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
          <header className="border-b border-outline-variant pb-3">
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              3. Participantes y Responsables
            </h2>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Total estimado de asistentes
              </span>
              <input
                type="number"
                min={0}
                value={record.estimatedAttendees}
                onChange={(e) => {
                  const val = e.target.value;
                  updateField('estimatedAttendees', val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                }}
                placeholder="0"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <span className="font-label text-[12px] text-on-surface-variant">
                Investigadores, conversos, menos activos.
              </span>
            </label>

            {/* Campo con validación inline de error */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Responsables de la actividad
              </span>
              <input
                ref={leadersInputRef}
                type="text"
                value={record.activityLeaders}
                onChange={(e) => updateField('activityLeaders', e.target.value)}
                placeholder="Ej. Hna. María González"
                aria-invalid={leadersInvalid}
                aria-describedby={leadersInvalid ? 'resp-error' : undefined}
                className={`w-full rounded-lg border bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:outline-none focus:ring-2 ${
                  leadersInvalid
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-outline focus:border-primary focus:ring-primary/20'
                }`}
              />
              {leadersInvalid && (
                <span
                  id="resp-error"
                  role="alert"
                  className="inline-flex items-center gap-1 font-label text-[12px] text-error"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    error
                  </span>
                  <span>Indica al menos un responsable.</span>
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Responsables limpieza capilla
              </span>
              <input
                type="text"
                value={record.chapelCleaningLeaders}
                onChange={(e) => updateField('chapelCleaningLeaders', e.target.value)}
                placeholder="Ej. Grupo de limpieza B"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Sección 4: Plan de Presupuesto (Gastos Anticipados) */}
        <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
            <div>
              <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
                4. Plan de presupuesto (Antes de la actividad)
              </h2>
              <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
                Gastos anticipados: invitaciones, equipos, incentivos, servicios, refrigerio.
              </p>
            </div>
            <button
              type="button"
              onClick={addAnticipatedRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface text-primary hover:bg-surface-variant font-label text-[13px] font-medium whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Agregar fila</span>
            </button>
          </header>

          <div className="overflow-x-auto border border-outline-variant rounded-lg">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead className="bg-surface-variant border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-3 py-2.5 font-label text-[13px] font-medium text-on-surface-variant w-24">
                    Cantidad
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-label text-[13px] font-medium text-on-surface-variant">
                    Descripción
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-label text-[13px] font-medium text-on-surface-variant w-44 text-right">
                    Importe (VES)
                  </th>
                  <th scope="col" className="px-3 py-2.5 w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {record.anticipatedExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-[13px] text-on-surface-variant">
                      No hay gastos anticipados cargados. Haz clic en «Agregar fila» para añadir uno.
                    </td>
                  </tr>
                ) : (
                  record.anticipatedExpenses.map((item) => {
                    const isEditing = editingAmountId === item.id;
                    return (
                      <tr key={item.id}>
                        <td className="p-2.5">
                          <input
                            type="number"
                            min={0}
                            value={item.quantity}
                            onChange={(e) =>
                              updateAnticipatedRow(item.id, {
                                quantity: Math.max(0, parseInt(e.target.value, 10) || 0),
                              })
                            }
                            className="w-full rounded border border-outline px-2.5 py-1.5 font-mono text-[14px] tabular-nums focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              updateAnticipatedRow(item.id, { description: e.target.value })
                            }
                            placeholder="Descripción del gasto..."
                            className="w-full rounded border border-outline px-2.5 py-1.5 font-body text-[14px] focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="text"
                            value={isEditing ? editingAmountRaw : formatVES(item.amount)}
                            onFocus={() => {
                              setEditingAmountId(item.id);
                              setEditingAmountRaw(
                                item.amount ? item.amount.toFixed(2).replace('.', ',') : ''
                              );
                            }}
                            onChange={(e) => {
                              setEditingAmountRaw(e.target.value);
                              updateAnticipatedRow(item.id, {
                                amount: parseVESInput(e.target.value),
                              });
                            }}
                            onBlur={() => setEditingAmountId(null)}
                            className="w-full rounded border border-outline px-2.5 py-1.5 font-mono text-[14px] tabular-nums text-right focus:border-primary focus:outline-none"
                          />
                        </td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => removeAnticipatedRow(item.id)}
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
              <tfoot className="bg-surface-variant/60 border-t border-outline-variant">
                <tr>
                  <td
                    colSpan={2}
                    className="px-3 py-3 font-label text-[14px] font-semibold text-on-surface text-right"
                  >
                    TOTAL de gastos ANTICIPADOS:
                  </td>
                  <td className="px-3 py-3 font-mono text-[15px] font-semibold tabular-nums text-primary text-right">
                    {formatVES(totalAnticipated)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Sección 5: Rendición de Cuentas y Firmas */}
        <section className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col gap-4">
          <header className="border-b border-outline-variant pb-3">
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              5. Rendición de cuentas (Concluida la actividad)
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
              Nota: La persona que firma será responsable de presentar los comprobantes dentro de un tiempo máximo de 7 días después de concluida la actividad.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Total que asistieron
              </span>
              <input
                type="number"
                min={0}
                value={record.actualAttendees}
                onChange={(e) => {
                  const val = e.target.value;
                  updateField('actualAttendees', val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                }}
                placeholder="0"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">Pagado a</span>
              <input
                type="text"
                value={record.paidTo}
                onChange={(e) => updateField('paidTo', e.target.value)}
                placeholder="Nombre del beneficiario"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-body text-[14px] focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Cheque / Ref. Nº
              </span>
              <input
                type="text"
                value={record.checkNumber}
                onChange={(e) => updateField('checkNumber', e.target.value)}
                placeholder="Ej. 004182"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[13px] font-medium text-on-surface">Monto</span>
              <input
                type="text"
                value={
                  editingAccounted
                    ? editingAccountedRaw
                    : record.accountedAmount === ''
                      ? ''
                      : formatVES(record.accountedAmount)
                }
                onFocus={() => {
                  setEditingAccounted(true);
                  setEditingAccountedRaw(
                    typeof record.accountedAmount === 'number'
                      ? record.accountedAmount.toFixed(2).replace('.', ',')
                      : ''
                  );
                }}
                onChange={(e) => {
                  setEditingAccountedRaw(e.target.value);
                  updateField(
                    'accountedAmount',
                    e.target.value.trim() === '' ? '' : parseVESInput(e.target.value)
                  );
                }}
                onBlur={() => setEditingAccounted(false)}
                placeholder="Bs. 0,00"
                className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          {/* Gastos Actuales (Página 2 del PDF) */}
          <div className="flex flex-col gap-2 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-[13px] font-medium text-on-surface">
                Detalle de gastos actuales (Comprobantes)
              </span>
              <button
                type="button"
                onClick={addActualRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline bg-surface text-primary hover:bg-surface-variant font-label text-[12px] font-medium"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  add
                </span>
                <span>Agregar comprobante</span>
              </button>
            </div>

            {record.actualExpenses.length > 0 && (
              <div className="overflow-x-auto border border-outline-variant rounded-lg">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead className="bg-surface-variant border-b border-outline-variant">
                    <tr>
                      <th className="px-2.5 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                        Comprobante
                      </th>
                      <th className="px-2.5 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                        Concepto
                      </th>
                      <th className="px-2.5 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                        Fecha de pago
                      </th>
                      <th className="px-2.5 py-2 font-label text-[12px] font-medium text-on-surface-variant">
                        Proveedor
                      </th>
                      <th className="px-2.5 py-2 font-label text-[12px] font-medium text-on-surface-variant text-right">
                        Monto (VES)
                      </th>
                      <th className="px-2.5 py-2 w-10" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {record.actualExpenses.map((row) => {
                      const isEd = editingActualId === row.id;
                      return (
                        <tr key={row.id}>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.receipt}
                              onChange={(e) =>
                                updateActualRow(row.id, { receipt: e.target.value })
                              }
                              placeholder="FAC-001"
                              className="w-full rounded border border-outline px-2 py-1 text-[13px] font-mono"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.concept}
                              onChange={(e) =>
                                updateActualRow(row.id, { concept: e.target.value })
                              }
                              placeholder="Concepto..."
                              className="w-full rounded border border-outline px-2 py-1 text-[13px]"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="date"
                              value={row.paymentDate}
                              onChange={(e) =>
                                updateActualRow(row.id, { paymentDate: e.target.value })
                              }
                              className="w-full rounded border border-outline px-2 py-1 text-[13px] font-mono"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={row.provider}
                              onChange={(e) =>
                                updateActualRow(row.id, { provider: e.target.value })
                              }
                              placeholder="Proveedor..."
                              className="w-full rounded border border-outline px-2 py-1 text-[13px]"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              type="text"
                              value={isEd ? editingActualRaw : formatVES(row.amount)}
                              onFocus={() => {
                                setEditingActualId(row.id);
                                setEditingActualRaw(
                                  row.amount ? row.amount.toFixed(2).replace('.', ',') : ''
                                );
                              }}
                              onChange={(e) => {
                                setEditingActualRaw(e.target.value);
                                updateActualRow(row.id, {
                                  amount: parseVESInput(e.target.value),
                                });
                              }}
                              onBlur={() => setEditingActualId(null)}
                              className="w-full rounded border border-outline px-2 py-1 text-[13px] font-mono tabular-nums text-right"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => removeActualRow(row.id)}
                              aria-label="Eliminar comprobante"
                              className="p-1 rounded text-on-surface-variant hover:text-error hover:bg-error-container"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-surface-variant/60 border-t border-outline-variant">
                    <tr>
                      <td colSpan={4} className="px-3 py-2 font-label text-[13px] font-semibold text-right">
                        TOTAL de gastos ACTUALES:
                      </td>
                      <td className="px-3 py-2 font-mono text-[14px] font-semibold tabular-nums text-primary text-right">
                        {formatVES(totalActual)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-outline-variant">
            <div className="flex flex-col gap-2">
              <div className="h-10 border-b border-on-surface-variant/60" />
              <span className="font-label text-[12px] text-on-surface-variant text-center">
                Comprador
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-10 border-b border-on-surface-variant/60" />
              <span className="font-label text-[12px] text-on-surface-variant text-center">
                Líder de la organización auxiliar
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-10 border-b border-on-surface-variant/60" />
              <span className="font-label text-[12px] text-on-surface-variant text-center">
                Obispo / Presidente
              </span>
            </div>
          </div>
        </section>

        {/* Barra de progreso de completitud */}
        <div className="bg-surface rounded-xl border border-outline-variant p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-[240px]">
            <span className="font-label text-[13px] font-medium text-on-surface">
              Completitud del formulario:
            </span>
            <div className="flex-1 max-w-xs h-2.5 rounded-full bg-surface-variant overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  completionPct === 100 ? 'bg-success' : 'bg-primary'
                }`}
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="font-mono text-[14px] font-semibold tabular-nums text-primary">
              {completionPct}%
            </span>
          </div>

          {missingFields.length > 0 ? (
            <span className="font-label text-[12px] text-warning font-medium">
              {missingFields.length === 1
                ? '1 campo obligatorio pendiente antes de imprimir'
                : `${missingFields.length} campos obligatorios pendientes antes de imprimir`}
            </span>
          ) : (
            <span className="font-label text-[12px] text-success font-medium">
              Plan de Actividad completo y validado
            </span>
          )}
        </div>
      </form>

      {/* Botones de acción fijos móvil arriba de la nav inferior */}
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
