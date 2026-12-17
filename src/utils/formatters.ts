import { ActivityFormRecord } from '../types/forms';

export const ORGANIZATIONS = [
  'Sociedad de Socorro',
  'Cuórum de Élderes',
  'Primaria',
  'Hombres Jóvenes',
  'Mujeres Jóvenes',
  'Jóvenes Adultos Solteros "JAS"',
  'Obispado',
] as const;

export const ACTIVITY_GOALS = [
  'Fortalecer/apoyar a la familia en aprender/vivir el Evangelio',
  'Fortalecer el testimonio y fomentar el progreso personal',
  'Perfeccionar a los Santos',
  'Proporcionar servicio significativo a otras personas',
  'Ofrecer oportunidades de aplicar los principios del Evangelio y sentir apoyo al vivirlos',
  'Adquirir/desarrollar aptitudes físicas, sociales, de liderazgo/comunicación, y de las artes culturales',
  'Fomentar la unidad de los miembros y no miembros (espirituales, culturales, atléticas, sociales)',
  'Proclamar el Evangelio',
  'Extender una mano de amistad a no miembros, miembros nuevos y menos activos',
  'Redimir a los muertos',
] as const;

export const PRINT_GOAL_LABELS = [
  'Fortalecer/apoyar a la familia en aprender/vivir el Evangelio',
  'Fortalecer el testimonio y fomentar el progreso personal',
  'Perfeccionar a los Santos',
  'Proporcionar servicio significativo a otras personas',
  'Ofrecer oportunidades de aplicar los principios del Evangelio y sentir apoyo al vivirlos',
  'Adquirir/desarrollar aptitudes físicas, sociales, de liderazgo/comunicación, y de las artes culturales',
  'Fomentar la unidad de los miembros y no miembros (actividades espirituales, culturales, atléticos, sociales)',
  'Proclamad el Evangelio',
  'Proporcionar oportunidades para extender una mano de amistad a los que no sean miembros, a los que sean miembros nuevos y a los que sean menos activos',
  'Redimir a los muertos',
] as const;

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function safeNumber(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatVES(value: number | '' | undefined | null): string {
  const num = typeof value === 'number' && Number.isFinite(value) ? round2(value) : 0;
  const fixed = Math.abs(num).toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = num < 0 ? '-' : '';
  return `${sign}Bs. ${formattedInt},${decPart}`;
}

export function parseVESInput(raw: string): number {
  const cleaned = raw.replace(/Bs\.?/gi, '').replace(/VES/gi, '').replace(/\s+/g, '').trim();
  if (!cleaned) return 0;

  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(normalized);
    return Number.isFinite(parsed) ? Math.max(0, round2(parsed)) : 0;
  }

  const parts = cleaned.split('.');
  if (parts.length === 2 && parts[1].length <= 2) {
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? Math.max(0, round2(parsed)) : 0;
  }

  const normalized = cleaned.replace(/\./g, '');
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? Math.max(0, round2(parsed)) : 0;
}

export function formatDateES(value: string | undefined | null): string {
  if (!value) return '';
  const trimmed = value.trim();
  // YYYY-MM-DD -> DD/MM/YYYY
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  return trimmed;
}

export function toInputDateValue(value: string | undefined | null): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const esMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (esMatch) {
    return `${esMatch[3]}-${esMatch[2]}-${esMatch[1]}`;
  }
  return '';
}

export function calculatePlanMissingFields(record: ActivityFormRecord): string[] {
  const missing: string[] = [];
  if (!record.stake.trim()) missing.push('Estaca');
  if (!record.ward.trim()) missing.push('Barrio');
  if (!record.activityDate.trim()) missing.push('Fecha de actividad');
  if (!record.sacredPurpose.trim()) missing.push('Propósito sagrado de la actividad');
  if (record.selectedGoals.length === 0) missing.push('Meta(s) de la actividad');
  if (!record.activityLeaders.trim()) missing.push('Responsables de la actividad');
  if (!record.chapelCleaningLeaders.trim()) missing.push('Responsables limpieza capilla');
  return missing;
}

export function calculatePaymentMissingFields(record: ActivityFormRecord): string[] {
  const missing: string[] = [];
  if (!record.leaderFullName.trim()) missing.push('Nombre y Apellido del Líder');
  if (!record.sacredPurpose.trim()) missing.push('Propósito del gasto');
  if (record.paymentItems.length === 0) missing.push('Detalle de gastos');
  if (!record.bishopSignatureDate.trim()) missing.push('Fecha de firma del obispo');
  return missing;
}

export function calculateCompletion(record: ActivityFormRecord): number {
  const checks = [
    Boolean(record.stake.trim()),
    Boolean(record.ward.trim()),
    Boolean(record.organization),
    Boolean(record.activityDate.trim()),
    Boolean(record.sacredPurpose.trim()),
    record.selectedGoals.length > 0,
    record.estimatedAttendees !== '' && Number(record.estimatedAttendees) > 0,
    Boolean(record.activityLeaders.trim()),
    Boolean(record.chapelCleaningLeaders.trim()),
    record.anticipatedExpenses.length > 0,
    Boolean(record.leaderFullName.trim()),
    record.paymentItems.length > 0,
    Boolean(record.bishopSignatureDate.trim()),
  ];
  const passed = checks.filter(Boolean).length;
  if (passed === checks.length) return 100;
  if (passed === checks.length - 1) return 85;
  return Math.round((passed / checks.length) * 100);
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return 'Hace un momento';
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `Hace ${diffDays} d`;
}

export function computePaymentTotals(record: ActivityFormRecord) {
  const totalEstimated = round2(
    record.paymentItems.reduce(
      (sum, item) => sum + round2(safeNumber(item.quantity) * safeNumber(item.unitPrice)),
      0
    )
  );
  const totalReal = round2(
    record.paymentItems.reduce(
      (sum, item) =>
        sum +
        round2(
          item.realPriceOverridden
            ? safeNumber(item.realPrice)
            : safeNumber(item.quantity) * safeNumber(item.unitPrice)
        ),
      0
    )
  );
  const advanceAmount = round2(safeNumber(record.advanceAmount));
  const balanceDue = round2(advanceAmount - totalReal);

  return {
    totalEstimated,
    totalReal,
    advanceAmount,
    balanceDue,
  };
}
