export type RouteView = 'dashboard' | 'plan' | 'pago' | 'preview';

export type RecordStatus = 'Borrador' | 'Completo' | 'Validado' | 'Impreso';

export type OrganizationName =
  | 'Sociedad de Socorro'
  | 'Cuórum de Élderes'
  | 'Primaria'
  | 'Hombres Jóvenes'
  | 'Mujeres Jóvenes'
  | 'Jóvenes Adultos Solteros "JAS"'
  | 'Obispado';

export interface AnticipatedExpenseItem {
  id: string;
  quantity: number;
  description: string;
  amount: number;
}

export interface ActualExpenseItem {
  id: string;
  receipt: string;
  concept: string;
  paymentDate: string; // YYYY-MM-DD
  provider: string;
  amount: number;
}

export interface PaymentItem {
  id: string;
  provider: string;
  description: string;
  quantity: number;
  unitPrice: number;
  realPrice: number;
  realPriceOverridden?: boolean;
}

export interface ActivityFormRecord {
  id: string;
  title: string;
  status: RecordStatus;
  updatedAt: string;

  // Shared synchronized fields
  stake: string;
  ward: string;
  organization: OrganizationName;
  activityDate: string; // YYYY-MM-DD
  sacredPurpose: string;

  // Plan de Actividad (Page 1)
  selectedGoals: number[]; // indices 0..9
  estimatedAttendees: number | '';
  activityLeaders: string;
  chapelCleaningLeaders: string;
  anticipatedExpenses: AnticipatedExpenseItem[];
  buyerSignatureName?: string;
  leaderSignatureName?: string;
  bishopSignatureName?: string;

  // Rendición de cuentas (Page 2)
  actualAttendees: number | '';
  paidTo: string;
  checkNumber: string;
  accountedAmount: number | '';
  actualExpenses: ActualExpenseItem[];

  // Solicitud de Pago
  leaderFullName: string;
  advanceAmount: number;
  paymentItems: PaymentItem[];
  bishopSignatureDate: string; // YYYY-MM-DD
  collectorDate: string; // YYYY-MM-DD
  collectorDateSynced: boolean;
  collectorName: string;
  secretaryDate: string; // YYYY-MM-DD
  collectorReconciliationDate: string; // YYYY-MM-DD
  auditorDate: string; // YYYY-MM-DD
}

export interface UserContextState {
  userName: string;
  initials: string;
  ward: string;
  stake: string;
}

export interface PrintOptions {
  pageSize: 'letter' | 'a4';
  orientation: 'portrait' | 'landscape';
  margins: 'standard' | 'narrow';
  includeBoth: boolean;
}
