import { useState, useEffect, useCallback } from 'react';
import {
  ActivityFormRecord,
  OrganizationName,
  PrintOptions,
  RecordStatus,
  RouteView,
  UserContextState,
} from './types/forms';
import { createBlankRecord } from './data/seedRecords';
import { calculateCompletion } from './utils/formatters';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './components/dashboard/DashboardView';
import { PlanActividadView } from './components/forms/PlanActividadView';
import { SolicitudPagoView } from './components/forms/SolicitudPagoView';
import { PrintPreviewView } from './components/pdf/PrintPreviewView';
import { Toast, ToastMessage } from './components/ui/Toast';

const STORAGE_KEY_RECORDS = 'los_sauces_forms_records_v2';
const STORAGE_KEY_ACTIVE = 'los_sauces_forms_active_id_v2';
const STORAGE_KEY_USER = 'los_sauces_forms_user_v2';

const DEFAULT_USER_CONTEXT: UserContextState = {
  userName: 'Obispado',
  initials: 'OB',
  ward: 'Barrio Morón',
  stake: 'Estaca Valencia Los Sauces',
};

const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  pageSize: 'letter',
  orientation: 'portrait',
  margins: 'standard',
  includeBoth: true,
};

function loadInitialRecords(): ActivityFormRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // fallback to empty initial state
  }
  return [];
}

function loadInitialUser(): UserContextState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.ward) {
        if (parsed.userName === 'Carlos Mendoza') {
          return { ...parsed, userName: 'Obispado', initials: 'OB' };
        }
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_USER_CONTEXT;
}

export default function App() {
  const [records, setRecords] = useState<ActivityFormRecord[]>(loadInitialRecords);
  const [activeRecordId, setActiveRecordId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return '';
  });
  const [activeRoute, setActiveRoute] = useState<RouteView>('dashboard');
  const [userContext, setUserContext] = useState<UserContextState>(loadInitialUser);
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => new Date().toISOString());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [focusMissingPlan, setFocusMissingPlan] = useState(false);
  const [printOptions, setPrintOptions] = useState<PrintOptions>(DEFAULT_PRINT_OPTIONS);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      const id = String(Date.now());
      setToast({ id, message, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Auto-persist records to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
      localStorage.setItem(STORAGE_KEY_ACTIVE, activeRecordId);
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userContext));
    } catch {
      // ignore storage quota errors
    }
  }, [records, activeRecordId, userContext]);

  const activeRecord =
    records.find((r) => r.id === activeRecordId) ?? records[0] ?? null;

  const handleNavigate = (route: RouteView, options?: { focusMissing?: boolean }) => {
    setActiveRoute(route);
    if (options?.focusMissing) {
      setFocusMissingPlan(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecord = (id: string, route?: RouteView) => {
    setActiveRecordId(id);
    if (route) {
      handleNavigate(route);
    }
  };

  const handleCreateRecord = (initial?: {
    title: string;
    organization: OrganizationName;
    activityDate: string;
    sacredPurpose: string;
  }) => {
    const blank = createBlankRecord(userContext.ward, 'Valencia, Venezuela - Los Sauces');
    const created: ActivityFormRecord = initial
      ? {
          ...blank,
          title: initial.title || blank.title,
          organization: initial.organization,
          activityDate: initial.activityDate || blank.activityDate,
          sacredPurpose: initial.sacredPurpose,
        }
      : blank;

    setRecords((prev) => [created, ...prev]);
    setActiveRecordId(created.id);
    setLastSavedAt(new Date().toISOString());
    setHasUnsavedChanges(false);
    handleNavigate('plan');
    showToast('Nuevo registro creado y sincronizado');
  };

  const handleUpdateRecord = (updated: ActivityFormRecord) => {
    const pct = calculateCompletion(updated);
    const nextStatus: RecordStatus =
      updated.status === 'Impreso' || updated.status === 'Validado'
        ? updated.status
        : pct === 100
          ? 'Completo'
          : 'Borrador';

    const finalized: ActivityFormRecord = {
      ...updated,
      status: nextStatus,
    };

    setRecords((prev) => prev.map((r) => (r.id === finalized.id ? finalized : r)));
    setHasUnsavedChanges(true);
  };

  const handleSaveDraft = () => {
    const now = new Date().toISOString();
    setLastSavedAt(now);
    setHasUnsavedChanges(false);
    showToast('Borrador guardado');
  };

  const handleDuplicateRecord = (id: string) => {
    const source = records.find((r) => r.id === id);
    if (!source) return;
    const copy: ActivityFormRecord = {
      ...structuredClone(source),
      id: `rec-${Date.now()}`,
      title: `${source.title} (Copia)`,
      status: 'Borrador',
      updatedAt: new Date().toISOString(),
    };
    setRecords((prev) => [copy, ...prev]);
    setActiveRecordId(copy.id);
    showToast('Registro duplicado');
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => {
      const filtered = prev.filter((r) => r.id !== id);
      if (activeRecordId === id && filtered.length > 0) {
        setActiveRecordId(filtered[0].id);
      }
      return filtered;
    });
    showToast('Registro eliminado', 'info');
  };

  const handleUpdateStatus = (id: string, status: RecordStatus) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r
      )
    );
    showToast(`Estado actualizado a ${status}`);
  };

  const handleMarkPrinted = () => {
    if (!activeRecord) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === activeRecord.id
          ? { ...r, status: 'Impreso', updatedAt: new Date().toISOString() }
          : r
      )
    );
    setLastSavedAt(new Date().toISOString());
    setHasUnsavedChanges(false);
  };

  const handleChangeWard = (ward: string) => {
    setUserContext((prev) => ({ ...prev, ward }));
    showToast(`Unidad activa cambiada a ${ward}`, 'info');
  };

  const handleChangeUserName = (rawName: string) => {
    const cleaned = rawName.trim().replace(/\s+/g, ' ');
    if (!cleaned) return;
    const parts = cleaned.split(' ').filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleaned.slice(0, 2).toUpperCase();
    setUserContext((prev) => ({
      ...prev,
      userName: cleaned,
      initials,
    }));
    showToast(`Usuario actualizado a ${cleaned}`);
  };

  const handleResetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_RECORDS);
      localStorage.removeItem(STORAGE_KEY_ACTIVE);
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem('los_sauces_forms_records_v1');
      localStorage.removeItem('los_sauces_forms_active_id_v1');
      localStorage.removeItem('los_sauces_forms_user_v1');
    } catch {
      // ignore storage errors
    }
    setRecords([]);
    setActiveRecordId('');
    setUserContext(DEFAULT_USER_CONTEXT);
    setPrintOptions(DEFAULT_PRINT_OPTIONS);
    setLastSavedAt(new Date().toISOString());
    setHasUnsavedChanges(false);
    handleNavigate('dashboard');
    showToast('Aplicación restablecida a su configuración inicial predeterminada', 'info');
  };

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={(route) => handleNavigate(route)}
      userContext={userContext}
      onChangeWard={handleChangeWard}
      onChangeUserName={handleChangeUserName}
      onResetDemoData={handleResetDemoData}
      activeRecord={activeRecord}
      lastSavedAt={lastSavedAt}
      hasUnsavedChanges={hasUnsavedChanges}
    >
      {activeRoute === 'dashboard' && (
        <DashboardView
          records={records}
          activeRecordId={activeRecord?.id ?? ''}
          wardName={userContext.ward}
          onSelectRecord={handleSelectRecord}
          onCreateRecord={handleCreateRecord}
          onDuplicateRecord={handleDuplicateRecord}
          onDeleteRecord={handleDeleteRecord}
          onUpdateStatus={handleUpdateStatus}
          onPrintRecord={(id) => {
            setActiveRecordId(id);
            handleNavigate('preview');
          }}
        />
      )}

      {activeRoute === 'plan' && activeRecord && (
        <PlanActividadView
          record={activeRecord}
          onChange={handleUpdateRecord}
          onSaveDraft={handleSaveDraft}
          onNavigate={(route) => handleNavigate(route)}
          onPrint={() => handleNavigate('preview')}
          focusMissing={focusMissingPlan}
          onClearFocusMissing={() => setFocusMissingPlan(false)}
        />
      )}

      {activeRoute === 'pago' && activeRecord && (
        <SolicitudPagoView
          record={activeRecord}
          onChange={handleUpdateRecord}
          onSaveDraft={handleSaveDraft}
          onNavigate={(route) => handleNavigate(route)}
          onPrint={() => handleNavigate('preview')}
        />
      )}

      {activeRoute === 'preview' && activeRecord && (
        <PrintPreviewView
          record={activeRecord}
          printOptions={printOptions}
          onChangePrintOptions={setPrintOptions}
          onNavigate={handleNavigate}
          onMarkPrinted={handleMarkPrinted}
          onNotifyPdfTip={() =>
            showToast('Selecciona «Guardar como PDF» en el diálogo de impresión.', 'info')
          }
          onNotifyPdfExported={(pageCount) =>
            showToast(
              `PDF generado y descargado (${pageCount} ${pageCount === 1 ? 'página' : 'páginas'} en formato ${
                printOptions.pageSize === 'letter' ? 'Carta' : 'A4'
              }).`,
              'success'
            )
          }
          onNotifyPrintUnavailable={() =>
            showToast(
              'La vista previa bloquea el diálogo de impresión, así que se descargó el PDF oficial listo para imprimir.',
              'info'
            )
          }
          onNotifyPdfError={() =>
            showToast(
              'No se pudo generar el archivo PDF en este navegador. Intenta desde «Imprimir» o abre la app en una pestaña nueva.',
              'info'
            )
          }
        />
      )}

      {(activeRoute === 'plan' || activeRoute === 'pago' || activeRoute === 'preview') &&
        !activeRecord && (
          <div className="max-w-lg mx-auto bg-surface rounded-xl border border-outline-variant p-8 text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-[40px] text-primary" aria-hidden="true">
              folder_open
            </span>
            <h2 className="font-headline text-[18px] font-semibold text-on-surface">
              No hay ningún registro seleccionado
            </h2>
            <p className="font-body text-[14px] text-on-surface-variant">
              Crea un nuevo registro para comenzar a completar el Plan de Actividad y la Solicitud de Pago.
            </p>
            <button
              type="button"
              onClick={() => handleCreateRecord()}
              className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-[14px] font-medium"
            >
              Crear nuevo registro
            </button>
          </div>
        )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}
