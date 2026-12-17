import React from 'react';

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const tone = toast.tone ?? 'success';
  const borderClass =
    tone === 'warning'
      ? 'border-warning/40'
      : tone === 'info'
        ? 'border-info/40'
        : 'border-success/40';
  const iconClass =
    tone === 'warning'
      ? 'text-warning'
      : tone === 'info'
        ? 'text-info'
        : 'text-success';
  const iconName =
    tone === 'warning' ? 'warning' : tone === 'info' ? 'info' : 'check_circle';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-surface border ${borderClass} shadow-lg text-on-surface`}
    >
      <span className={`material-symbols-outlined text-[20px] ${iconClass}`} aria-hidden="true">
        {iconName}
      </span>
      <span className="font-body text-[14px] font-medium">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar notificación"
        className="ml-2 p-1 rounded text-on-surface-variant hover:bg-surface-variant"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
};
