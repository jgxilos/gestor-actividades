import React, { useState } from 'react';
import { ActivityFormRecord, OrganizationName, RecordStatus, RouteView } from '../../types/forms';
import {
  ORGANIZATIONS,
  calculateCompletion,
  formatDateES,
  formatRelativeTime,
} from '../../utils/formatters';

interface DashboardViewProps {
  records: ActivityFormRecord[];
  activeRecordId: string;
  wardName: string;
  onSelectRecord: (id: string, route?: RouteView) => void;
  onCreateRecord: (initial?: {
    title: string;
    organization: OrganizationName;
    activityDate: string;
    sacredPurpose: string;
  }) => void;
  onDuplicateRecord: (id: string) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateStatus: (id: string, status: RecordStatus) => void;
  onPrintRecord: (id: string) => void;
}

function getOrgPillStyle(org: OrganizationName): string {
  switch (org) {
    case 'Sociedad de Socorro':
      return 'bg-primary-container text-on-primary-container';
    case 'Hombres Jóvenes':
    case 'Mujeres Jóvenes':
      return 'bg-accent-container text-on-accent-container';
    case 'Primaria':
      return 'bg-success-container text-on-success-container';
    default:
      return 'bg-surface-variant text-on-surface-variant';
  }
}

function getStatusBadge(status: RecordStatus) {
  switch (status) {
    case 'Borrador':
      return {
        bg: 'bg-warning-container text-on-warning-container',
        icon: 'edit_note',
        barColor: 'bg-primary',
      };
    case 'Completo':
      return {
        bg: 'bg-info-container text-on-info-container',
        icon: 'task_alt',
        barColor: 'bg-info',
      };
    case 'Validado':
      return {
        bg: 'bg-success-container text-on-success-container',
        icon: 'verified',
        barColor: 'bg-success',
      };
    case 'Impreso':
      return {
        bg: 'bg-primary-container text-on-primary-container',
        icon: 'print',
        barColor: 'bg-primary',
      };
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  activeRecordId,
  wardName,
  onSelectRecord,
  onCreateRecord,
  onDuplicateRecord,
  onDeleteRecord,
  onUpdateStatus,
  onPrintRecord,
}) => {
  const [viewMode, setViewMode] = useState<'data' | 'empty'>('data');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RecordStatus | 'Todos'>('Todos');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);

  // Quick-create shared fields modal state (propagates once to both forms)
  const [draftTitle, setDraftTitle] = useState('');
  const [draftOrg, setDraftOrg] = useState<OrganizationName>('Sociedad de Socorro');
  const [draftDate, setDraftDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [draftPurpose, setDraftPurpose] = useState('');

  const draftsCount = records.filter((r) => r.status === 'Borrador').length;
  const completedCount = records.filter((r) => r.status !== 'Borrador').length;
  const readyToPrintCount = records.filter(
    (r) => r.status === 'Completo' || r.status === 'Validado'
  ).length;
  const latestRecord = [...records].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )[0];

  const filteredRecords = records.filter((rec) => {
    const matchesStatus = statusFilter === 'Todos' || rec.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      rec.title.toLowerCase().includes(q) ||
      rec.organization.toLowerCase().includes(q) ||
      rec.sacredPurpose.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const mostRecentDraft =
    records.find((r) => r.status === 'Borrador') ?? latestRecord ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateRecord({
      title: draftTitle.trim() || 'Nueva actividad auxiliar',
      organization: draftOrg,
      activityDate: draftDate,
      sacredPurpose: draftPurpose.trim(),
    });
    setDraftTitle('');
    setDraftPurpose('');
    setNewModalOpen(false);
  };

  const showEmpty = viewMode === 'empty' || records.length === 0;

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Encabezado de página */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-headline text-[22px] lg:text-[28px] font-semibold text-primary tracking-tight">
            Panel de control
          </h1>
          <p className="font-body text-[14px] lg:text-[15px] text-on-surface-variant mt-1">
            Gestiona, revisa e imprime los formularios de Plan de Actividad y Solicitud de Pago.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-150 font-label text-[14px] font-medium whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Nuevo registro</span>
          </button>
        </div>
      </div>

      {/* Fila de 4 tarjetas KPI */}
      <section aria-label="Indicadores principales" className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 items-stretch">
        <article className="h-full bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-[12px] lg:text-[13px] font-medium text-on-surface-variant">
              Borradores activos
            </h2>
            <span className="w-8 h-8 lg:w-9 lg:h-9 rounded-lg bg-warning-container text-on-warning-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                edit_document
              </span>
            </span>
          </header>
          <div>
            <p className="font-display text-[28px] lg:text-[36px] font-bold leading-tight tabular-nums text-on-surface">
              {draftsCount}
            </p>
            <p className="hidden lg:block font-label text-[12px] text-on-surface-variant mt-1">
              En edición actual
            </p>
          </div>
        </article>

        <article className="h-full bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-[12px] lg:text-[13px] font-medium text-on-surface-variant">
              Formularios completos
            </h2>
            <span className="w-8 h-8 lg:w-9 lg:h-9 rounded-lg bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                task_alt
              </span>
            </span>
          </header>
          <div>
            <p className="font-display text-[28px] lg:text-[36px] font-bold leading-tight tabular-nums text-on-surface">
              {completedCount}
            </p>
            <p className="hidden lg:block font-label text-[12px] text-on-surface-variant mt-1">
              Validados o completos
            </p>
          </div>
        </article>

        <article className="h-full bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-[12px] lg:text-[13px] font-medium text-on-surface-variant">
              Listos para imprimir
            </h2>
            <span className="w-8 h-8 lg:w-9 lg:h-9 rounded-lg bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                print
              </span>
            </span>
          </header>
          <div>
            <p className="font-display text-[28px] lg:text-[36px] font-bold leading-tight tabular-nums text-on-surface">
              {readyToPrintCount}
            </p>
            <p className="hidden lg:block font-label text-[12px] text-on-surface-variant mt-1">
              Con firmas pendientes
            </p>
          </div>
        </article>

        <article className="h-full bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-[12px] lg:text-[13px] font-medium text-on-surface-variant">
              Última edición
            </h2>
            <span className="w-8 h-8 lg:w-9 lg:h-9 rounded-lg bg-accent-container text-on-accent-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
                schedule
              </span>
            </span>
          </header>
          <div>
            <p className="font-headline text-[16px] lg:text-[22px] font-semibold text-on-surface leading-tight">
              {latestRecord ? formatRelativeTime(latestRecord.updatedAt) : 'Sin registros'}
            </p>
            <p className="font-label text-[12px] text-on-surface-variant mt-1 truncate">
              {latestRecord ? latestRecord.organization : 'Ninguna organización'}
            </p>
          </div>
        </article>
      </section>

      {/* Tarjeta principal Acciones rápidas */}
      <section aria-label="Acciones rápidas" className="bg-surface rounded-xl border border-outline-variant p-4 lg:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              Acciones rápidas
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant mt-0.5">
              Los datos de organización y propósito se sincronizan automáticamente entre ambos formularios.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-[14px] font-medium transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_circle
              </span>
              <span>Nuevo registro</span>
            </button>
            <button
              type="button"
              disabled={!mostRecentDraft}
              onClick={() => mostRecentDraft && onSelectRecord(mostRecentDraft.id, 'plan')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface text-primary border border-outline hover:bg-surface-variant disabled:opacity-50 font-label text-[14px] font-medium transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                edit_note
              </span>
              <span>Continuar borrador</span>
            </button>
            <button
              type="button"
              disabled={records.length === 0}
              onClick={() => onSelectRecord(activeRecordId || records[0]?.id, 'preview')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface text-primary border border-outline hover:bg-surface-variant disabled:opacity-50 font-label text-[14px] font-medium transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                print
              </span>
              <span>Vista previa e impresión</span>
            </button>
          </div>
        </div>
      </section>

      {/* Lista / Tabla de registros recientes */}
      <section aria-label="Registros recientes" className="bg-surface rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="px-4 lg:px-6 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[16px] lg:text-[18px] font-semibold text-on-surface">
              Registros recientes
            </h2>
            <p className="font-body text-[13px] lg:text-[14px] text-on-surface-variant">
              Actividades y solicitudes de pago del {wardName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {records.length > 0 && viewMode === 'data' && (
              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar actividad..."
                  aria-label="Buscar registros"
                  className="w-40 sm:w-48 rounded-lg border border-outline bg-surface px-3 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as RecordStatus | 'Todos')}
                  aria-label="Filtrar por estado"
                  className="rounded-lg border border-outline bg-surface px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Todos">Todos</option>
                  <option value="Borrador">Borrador</option>
                  <option value="Completo">Completo</option>
                  <option value="Validado">Validado</option>
                  <option value="Impreso">Impreso</option>
                </select>
              </div>
            )}

            {records.length > 0 && (
              <div
                className="inline-flex rounded-lg bg-surface-variant p-1 border border-outline-variant"
                role="tablist"
                aria-label="Vista de registros"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'data'}
                  onClick={() => setViewMode('data')}
                  className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'data'
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Con registros ({records.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={showEmpty}
                  onClick={() => setViewMode('empty')}
                  className={`px-3 py-1 rounded text-[12px] font-medium transition-colors whitespace-nowrap ${
                    showEmpty
                      ? 'bg-surface text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Estado vacío
                </button>
              </div>
            )}
          </div>
        </div>

        {showEmpty ? (
          <div className="p-8 lg:p-12 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                folder_open
              </span>
            </div>
            <div className="max-w-md">
              <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                Aún no hay formularios registrados
              </h3>
              <p className="font-body text-[14px] text-on-surface-variant mt-1">
                Crea tu primer registro para comenzar a llenar el Plan de Actividad y la Solicitud de Pago de tu organización.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setViewMode('data');
                setNewModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-[14px] font-medium"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Crear primer registro</span>
            </button>
          </div>
        ) : (
          <>
            {/* Tabla escritorio */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-variant border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-label text-[13px] font-medium text-on-surface-variant">
                      Organización
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-[13px] font-medium text-on-surface-variant">
                      Fecha de actividad
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-[13px] font-medium text-on-surface-variant">
                      Completitud
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-[13px] font-medium text-on-surface-variant">
                      Estado
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-[13px] font-medium text-on-surface-variant text-right">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[14px] text-on-surface-variant">
                        No se encontraron registros que coincidan con tu búsqueda.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => {
                      const pct = calculateCompletion(rec);
                      const badge = getStatusBadge(rec.status);
                      const isActive = rec.id === activeRecordId;

                      return (
                        <tr
                          key={rec.id}
                          className={`transition-colors duration-150 ${
                            isActive ? 'bg-primary-container/25' : 'hover:bg-surface-variant/60'
                          }`}
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col gap-1">
                              <span
                                className={`inline-flex w-fit items-center px-2.5 py-0.5 rounded-full font-label text-[12px] font-medium ${getOrgPillStyle(
                                  rec.organization
                                )}`}
                              >
                                {rec.organization}
                              </span>
                              <button
                                type="button"
                                onClick={() => onSelectRecord(rec.id, 'plan')}
                                className="text-left font-body text-[14px] font-medium text-on-surface hover:text-primary"
                              >
                                {rec.title}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[14px] tabular-nums text-on-surface-variant">
                            {formatDateES(rec.activityDate) || '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2 min-w-[120px]">
                              <div className="flex-1 h-2 rounded-full bg-surface-variant overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${badge.barColor}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-mono text-[12px] tabular-nums text-on-surface-variant">
                                {pct}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              role="status"
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${badge.bg}`}
                            >
                              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                {badge.icon}
                              </span>
                              <span className="font-label text-[12px] font-medium">{rec.status}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right relative">
                            <div className="inline-flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => onSelectRecord(rec.id, 'plan')}
                                aria-label={`Editar ${rec.title}`}
                                title="Editar Plan de Actividad"
                                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant hover:text-primary"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectRecord(rec.id, 'preview')}
                                aria-label={`Vista previa de ${rec.title}`}
                                title="Vista previa"
                                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant hover:text-primary"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  visibility
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onPrintRecord(rec.id)}
                                aria-label={`Imprimir ${rec.title}`}
                                title="Imprimir"
                                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant hover:text-primary"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  print
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rec.id)}
                                aria-label={`Eliminar ${rec.title}`}
                                title="Eliminar"
                                className="p-1.5 rounded text-on-surface-variant hover:bg-error-container hover:text-error"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  delete
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) => (prev === rec.id ? null : rec.id))
                                }
                                aria-label="Más opciones"
                                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant"
                              >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                  more_vert
                                </span>
                              </button>
                            </div>

                            {openMenuId === rec.id && (
                              <div className="absolute right-4 top-12 w-52 rounded-xl bg-surface border border-outline-variant shadow-lg py-1.5 z-30 text-left">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onSelectRecord(rec.id, 'plan');
                                  }}
                                  className="w-full px-3.5 py-2 text-[13px] text-on-surface hover:bg-surface-variant flex items-center gap-2"
                                >
                                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    event_note
                                  </span>
                                  <span>Editar Plan de Actividad</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onSelectRecord(rec.id, 'pago');
                                  }}
                                  className="w-full px-3.5 py-2 text-[13px] text-on-surface hover:bg-surface-variant flex items-center gap-2"
                                >
                                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    receipt_long
                                  </span>
                                  <span>Editar Solicitud de Pago</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onDuplicateRecord(rec.id);
                                  }}
                                  className="w-full px-3.5 py-2 text-[13px] text-on-surface hover:bg-surface-variant flex items-center gap-2"
                                >
                                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    content_copy
                                  </span>
                                  <span>Duplicar registro</span>
                                </button>
                                <div className="border-t border-outline-variant my-1" />
                                <p className="px-3.5 py-1 text-[11px] font-medium text-on-surface-variant">
                                  Cambiar estado
                                </p>
                                {(['Borrador', 'Completo', 'Validado', 'Impreso'] as RecordStatus[]).map(
                                  (st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => {
                                        onUpdateStatus(rec.id, st);
                                        setOpenMenuId(null);
                                      }}
                                      className={`w-full px-3.5 py-1.5 text-[12px] hover:bg-surface-variant flex items-center justify-between ${
                                        rec.status === st
                                          ? 'font-semibold text-primary'
                                          : 'text-on-surface'
                                      }`}
                                    >
                                      <span>{st}</span>
                                      {rec.status === st && (
                                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                          check
                                        </span>
                                      )}
                                    </button>
                                  )
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Tarjetas móvil */}
            <div className="md:hidden p-4 flex flex-col gap-3">
              {filteredRecords.map((rec) => {
                const pct = calculateCompletion(rec);
                const badge = getStatusBadge(rec.status);
                return (
                  <article
                    key={rec.id}
                    className="bg-surface rounded-xl border border-outline-variant p-4 shadow-sm flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full font-label text-[12px] font-medium ${getOrgPillStyle(
                            rec.organization
                          )}`}
                        >
                          {rec.organization}
                        </span>
                        <h3 className="font-body text-[14px] font-medium text-on-surface mt-1">
                          {rec.title}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[12px] font-medium shrink-0 ${badge.bg}`}
                      >
                        {rec.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
                      <span className="font-mono tabular-nums">
                        {formatDateES(rec.activityDate) || '—'}
                      </span>
                      <span className="font-mono tabular-nums">{pct}% completado</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-variant overflow-hidden">
                      <div
                        className={`h-full rounded-full ${badge.barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() => onSelectRecord(rec.id, 'plan')}
                        className="px-3 py-1.5 rounded-lg border border-outline text-primary font-label text-[12px] font-medium"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectRecord(rec.id, 'preview')}
                        className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container font-label text-[12px] font-medium"
                      >
                        Vista previa
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Modal de creación rápida sincronizada */}
      {newModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-record-title"
          className="fixed inset-0 z-50 bg-on-background/40 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-xl bg-surface border border-outline-variant shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
              <div>
                <h2 id="new-record-title" className="font-headline text-[18px] font-semibold text-primary">
                  Nuevo registro sincronizado
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Captura los datos base una sola vez; se propagan a ambos formularios.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                aria-label="Cerrar"
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] font-medium text-on-surface">
                  Título breve de la actividad
                </span>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Ej. Noche de talentos y servicio"
                  className="w-full rounded-lg border border-outline bg-surface px-3 py-2 text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[13px] font-medium text-on-surface">
                    Organización
                  </span>
                  <select
                    value={draftOrg}
                    onChange={(e) => setDraftOrg(e.target.value as OrganizationName)}
                    className="w-full rounded-lg border border-outline bg-surface px-3 py-2 text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    {ORGANIZATIONS.map((org) => (
                      <option key={org} value={org}>
                        {org}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[13px] font-medium text-on-surface">
                    Fecha de actividad
                  </span>
                  <input
                    type="date"
                    required
                    value={draftDate}
                    onChange={(e) => setDraftDate(e.target.value)}
                    className="w-full rounded-lg border border-outline bg-surface px-3 py-2 font-mono text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] font-medium text-on-surface">
                  Propósito sagrado / del gasto
                </span>
                <textarea
                  rows={3}
                  value={draftPurpose}
                  onChange={(e) => setDraftPurpose(e.target.value)}
                  placeholder="Describe el propósito espiritual y temporal de la actividad..."
                  className="w-full rounded-lg border border-outline bg-surface px-3 py-2 text-[14px] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-outline text-on-surface hover:bg-surface-variant text-[14px] font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-[14px] font-medium"
                >
                  Crear y abrir formulario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {confirmDeleteId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 bg-on-background/40 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-surface border border-outline-variant shadow-xl p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  delete
                </span>
              </span>
              <div>
                <h2 id="confirm-delete-title" className="font-headline text-[16px] font-semibold text-on-surface">
                  ¿Eliminar este registro?
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-1">
                  Se eliminarán los datos del Plan de Actividad y la Solicitud de Pago asociados a este registro.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-outline text-on-surface hover:bg-surface-variant text-[13px] font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteRecord(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 rounded-lg bg-error text-on-error hover:opacity-90 text-[13px] font-medium"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
