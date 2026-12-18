import React, { useState, useRef, useEffect } from 'react';
import { ActivityFormRecord, RouteView, UserContextState } from '../../types/forms';
import { formatRelativeTime } from '../../utils/formatters';

interface AppShellProps {
  activeRoute: RouteView;
  onNavigate: (route: RouteView) => void;
  userContext: UserContextState;
  onChangeWard: (ward: string) => void;
  onChangeUserName: (name: string) => void;
  onResetDemoData: () => void;
  activeRecord: ActivityFormRecord | null;
  lastSavedAt: string;
  hasUnsavedChanges: boolean;
  children: React.ReactNode;
}

const WARDS = [
  'Barrio Morón',
  'Barrio Valencia',
  'Barrio Los Sauces',
  'Barrio Las Quintas',
  'Barrio Naguanagua',
];

const NAV_ITEMS: { id: RouteView; label: string; mobileLabel: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', mobileLabel: 'Panel', icon: 'dashboard' },
  { id: 'plan', label: 'Plan de Actividad', mobileLabel: 'Plan', icon: 'event_note' },
  { id: 'pago', label: 'Solicitud de Pago', mobileLabel: 'Pago', icon: 'receipt_long' },
  { id: 'preview', label: 'Vista previa e impresión', mobileLabel: 'Imprimir', icon: 'print' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  userContext,
  onChangeWard,
  onChangeUserName,
  onResetDemoData,
  activeRecord,
  lastSavedAt,
  hasUnsavedChanges,
  children,
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draftUserName, setDraftUserName] = useState(userContext.userName);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftUserName(userContext.userName);
  }, [userContext.userName, userMenuOpen, mobileMenuOpen]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSaveUserName = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!draftUserName.trim()) return;
    onChangeUserName(draftUserName);
    setUserMenuOpen(false);
  };

  const mobilePageTitle =
    activeRoute === 'plan'
      ? 'Plan de Actividad'
      : activeRoute === 'pago'
        ? 'Solicitud de Pago'
        : activeRoute === 'preview'
          ? 'Vista previa'
          : 'Gestión de Formularios';

  const savedLabel = hasUnsavedChanges ? 'Cambios sin guardar' : `Guardado ${formatRelativeTime(lastSavedAt).toLowerCase()}`;

  return (
    <div className="print-shell min-h-screen flex flex-col bg-background text-on-background">
      {/* Barra superior fija */}
      <header className="no-print h-14 lg:h-16 bg-surface border-b border-outline-variant sticky top-0 z-30 px-4 lg:px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 lg:gap-2 text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="w-8 h-8 lg:w-9 lg:h-9 rounded bg-primary text-on-primary flex items-center justify-center relative shrink-0">
            <span className="material-symbols-outlined text-[18px] lg:text-[20px]" aria-hidden="true">
              account_balance
            </span>
            <span
              className="w-2 h-2 rounded-full bg-accent absolute -top-0.5 -right-0.5 ring-2 ring-surface"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-[14px] lg:text-[16px] font-semibold text-primary leading-tight">
              <span className="lg:hidden">{mobilePageTitle}</span>
              <span className="hidden lg:inline">Gestión de Formularios</span>
            </span>
            <span className="font-label text-[12px] text-on-surface-variant leading-tight">
              <span className="lg:hidden">{userContext.ward}</span>
              <span className="hidden lg:inline">{userContext.stake}</span>
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 lg:gap-4">
          <div
            role="status"
            aria-label={savedLabel}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-variant border border-outline-variant"
          >
            <span
              className={`inline-block w-2 h-2 rounded-full ${hasUnsavedChanges ? 'bg-warning' : 'bg-success'}`}
              aria-hidden="true"
            />
            <span className="font-label text-[12px] text-on-surface-variant whitespace-nowrap">
              {savedLabel}
            </span>
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              className="hidden lg:flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full hover:bg-surface-variant transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container font-label text-[13px] font-semibold flex items-center justify-center">
                {userContext.initials}
              </span>
              <div className="text-left">
                <p className="font-label text-[13px] font-medium text-on-surface leading-tight">
                  {userContext.userName}
                </p>
                <p className="font-label text-[12px] text-on-surface-variant leading-tight">
                  {userContext.ward}
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                {userMenuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 rounded-xl bg-surface border border-outline-variant shadow-lg py-2 z-50"
              >
                <form
                  onSubmit={handleSaveUserName}
                  className="px-3.5 py-2.5 border-b border-outline-variant flex flex-col gap-1.5"
                >
                  <label
                    htmlFor="header-username-input"
                    className="font-label text-[12px] font-medium text-on-surface-variant"
                  >
                    Nombre de usuario
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="header-username-input"
                      type="text"
                      value={draftUserName}
                      onChange={(e) => setDraftUserName(e.target.value)}
                      placeholder="Tu nombre y apellido"
                      className="flex-1 min-w-0 rounded-lg border border-outline bg-surface px-2.5 py-1.5 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draftUserName.trim() || draftUserName.trim() === userContext.userName}
                      className="px-2.5 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[12px] font-medium hover:bg-primary-hover disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                    >
                      Guardar
                    </button>
                  </div>
                </form>

                <div className="px-3.5 py-2 border-b border-outline-variant">
                  <p className="font-label text-[12px] font-medium text-on-surface-variant">
                    Cambiar unidad activa
                  </p>
                </div>
                <div className="py-1">
                  {WARDS.map((ward) => {
                    const selected = ward === userContext.ward;
                    return (
                      <button
                        key={ward}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onChangeWard(ward);
                          setUserMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-[13px] transition-colors ${
                          selected
                            ? 'bg-primary-container text-on-primary-container font-semibold'
                            : 'text-on-surface hover:bg-surface-variant'
                        }`}
                      >
                        <span>{ward}</span>
                        {selected && (
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="border-t border-outline-variant mt-1 pt-1 px-2">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onResetDemoData();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-2 rounded text-[13px] text-on-surface-variant hover:bg-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      restart_alt
                    </span>
                    <span>Restaurar datos iniciales</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menú"
            className="lg:hidden p-1.5 rounded text-on-surface-variant hover:bg-surface-variant"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </header>

      {/* Menú desplegable móvil */}
      {mobileMenuOpen && (
        <div className="no-print lg:hidden fixed inset-x-0 top-14 z-40 bg-surface border-b border-outline-variant shadow-lg p-4 flex flex-col gap-3">
          <div className="flex flex-col gap-2.5 pb-3 border-b border-outline-variant">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container font-label text-[13px] font-semibold flex items-center justify-center">
                  {userContext.initials}
                </span>
                <div>
                  <p className="font-label text-[13px] font-semibold text-on-surface">
                    {userContext.userName}
                  </p>
                  <p className="font-label text-[12px] text-on-surface-variant">
                    {userContext.ward} · {userContext.stake}
                  </p>
                </div>
              </div>
              <span className="font-label text-[12px] text-on-surface-variant">{savedLabel}</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (draftUserName.trim()) {
                  onChangeUserName(draftUserName);
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                aria-label="Nombre de usuario"
                value={draftUserName}
                onChange={(e) => setDraftUserName(e.target.value)}
                placeholder="Nombre de usuario"
                className="flex-1 min-w-0 rounded-lg border border-outline bg-surface px-2.5 py-1.5 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftUserName.trim() || draftUserName.trim() === userContext.userName}
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[12px] font-medium disabled:opacity-45"
              >
                Guardar
              </button>
            </form>
            <div className="flex items-center gap-2">
              <label htmlFor="mobile-ward-select" className="font-label text-[12px] text-on-surface-variant shrink-0">
                Unidad:
              </label>
              <select
                id="mobile-ward-select"
                value={userContext.ward}
                onChange={(e) => onChangeWard(e.target.value)}
                className="flex-1 rounded-lg border border-outline bg-surface px-2.5 py-1.5 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                {WARDS.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <nav aria-label="Menú móvil" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded text-left text-[14px] ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container font-semibold'
                      : 'text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded text-left text-[13px] text-on-surface-variant hover:bg-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restart_alt
              </span>
              <span>Restaurar datos iniciales</span>
            </button>
          </div>
        </div>
      )}

      <div className="print-body flex flex-1 min-h-0">
        {/* Barra lateral izquierda escritorio */}
        <aside className="no-print hidden lg:flex w-64 shrink-0 bg-surface border-r border-outline-variant flex-col justify-between p-4">
          <div className="flex flex-col gap-4">
            <nav aria-label="Navegación principal" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded text-left font-label text-[14px] transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface font-medium'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {activeRecord && (
              <div className="p-3 rounded-lg bg-surface-variant/70 border border-outline-variant">
                <p className="font-label text-[11px] font-medium text-on-surface-variant">
                  Registro activo
                </p>
                <p className="font-body text-[13px] font-semibold text-primary mt-0.5 line-clamp-2">
                  {activeRecord.title || 'Sin título'}
                </p>
                <p className="font-label text-[12px] text-on-surface-variant mt-0.5">
                  {activeRecord.organization}
                </p>
              </div>
            )}
          </div>

          <div className="p-3 rounded-lg bg-surface-readonly border border-dashed border-outline">
            <p className="font-label text-[12px] font-medium text-on-surface-readonly">
              Unidad activa
            </p>
            <p className="font-body text-[14px] text-on-surface font-medium mt-0.5">
              {userContext.ward}
            </p>
            <p className="font-label text-[12px] text-on-surface-variant">{userContext.stake}</p>
          </div>
        </aside>

        {/* Área de contenido principal */}
        <main className="print-main flex-1 min-w-0 p-4 lg:p-8 pb-28 lg:pb-12">{children}</main>
      </div>

      {/* Navegación inferior móvil */}
      <nav
        aria-label="Navegación móvil"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface border-t border-outline-variant grid grid-cols-4"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 font-label text-[12px] ${
                isActive ? 'text-primary font-semibold' : 'text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
