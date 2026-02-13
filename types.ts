
export interface Part {
  id: string;
  name: string;
  nominal: number;
  usl: number; // Upper Specification Limit
  lsl: number; // Lower Specification Limit
  targetMean?: number; // User-defined Center Line
  masteringHigh?: number;
  masteringLow?: number;
  alertThreshold?: number; // Cpk threshold
  subgroupSize: number;
  unit: string;
}

export interface Measurement {
  id: string;
  partId: string; // Link to part
  partName?: string; // Denormalized for display ease
  value: number;
  timestamp: number;
  isDefect: boolean;
  status: 'PASS' | 'FAIL_HIGH' | 'FAIL_LOW';
  defectReason?: string;
  defectCount: number; // For c-chart/u-chart (visual defects count)
}

export interface Subgroup {
  id: string;
  measurements: Measurement[];
  average: number; // X-bar
  range: number;   // R
  defectTotal: number; // For np-chart
  timestamp: number;
}

export interface SPCStats {
  mean: number;
  sigma: number;
  cp: number;
  cpk: number;
  totalSamples: number;
  successCount: number;
  defectCount: number;
  yieldRate: number;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  LIBRARY = 'LIBRARY',
  REPORTS = 'REPORTS',
  ADMIN_DB = 'ADMIN_DB',
  SETTINGS = 'SETTINGS'
}

export type UserRole = 'ADMIN' | 'OPERATOR';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Alert {
  id: string;
  type: 'OOS' | 'OOC' | 'CPK_CRITICAL';
  message: string;
  timestamp: number;
  acknowledged: boolean;
}
