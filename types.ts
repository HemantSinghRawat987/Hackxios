export type ViewState = 'login' | 'landing' | 'doctor' | 'admin' | 'patient';

export interface BurnoutMetric {
  date: string;
  score: number; // 0-100
  workload: number; // hours
  sleepProxy: number; // quality index
}

export interface DepartmentData {
  name: string;
  avgRisk: number;
  totalShifts: number;
  alertLevel: 'Low' | 'Medium' | 'High';
}

export interface ConsentSetting {
  id: string;
  label: string;
  description: string;
  isEnabled: boolean;
  expiry: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  department: string;
  riskBand: 'Low' | 'Medium' | 'High';
  riskScore: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  type: 'system' | 'user_input' | 'consent' | 'alert';
}

// Doctor Console - Burnout Engine Types
export interface DoctorActivity {
  workHours: number;
  nightShiftsLast7d: number;
  consecutiveWorkingDays: number;
  patientEncounters: number;
  notesWritten: number;
  lastNoteTime?: string;
}

export interface DoctorBaseline {
  avgWorkHours: number;
  avgNightShifts: number;
  avgPatientEncounters: number;
  avgNotesWritten: number;
  avgSentiment: number;
}

export interface BurnoutScore {
  total: number;
  band: 'Low' | 'Medium' | 'High';
  overworkScore: number;
  loadScore: number;
  emotionScore: number;
  drivers: string[];
}

export interface SentimentResult {
  polarity: number;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  keywords: string[];
  emotionTags: string[];
  confidence: number;
}

export interface TrendDataPoint {
  date: string;
  score: number;
  workload: number;
  event: string | null;
}

export type MoodSelection = 'good' | 'neutral' | 'bad' | null;
export type HistoryPeriod = 7 | 30;

// Patient App Types
export interface PatientRecord {
  id: string;
  type: 'DiagnosticReport' | 'MedicationRequest' | 'Observation' | 'Immunization';
  title: string;
  date: string;
  provider: string;
  description?: string;
}

export interface ConsentRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterType: 'Specialist' | 'Lab' | 'Insurance' | 'Hospital' | 'Pharmacy';
  resources: string[];
  resourceDetails: PatientRecord[];
  requestedDuration: '24h' | '48h' | '7d' | '30d' | 'custom';
  customDuration?: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
  purpose: string;
}

export interface PatientConsent {
  id: string;
  hiuId: string;
  hiuName: string;
  resources: string[];
  validUntil: string;
  createdAt: string;
  status: 'active' | 'expired' | 'revoked';
}

export interface PatientAccessLog {
  id: string;
  timestamp: string;
  hiuName: string;
  resourceAccessed: string;
  resourceType: string;
  accessType: 'view' | 'download';
  duration: string;
}

// Admin Dashboard Types
export interface DepartmentStaffBreakdown {
  low: number;
  medium: number;
  high: number;
}

export interface FHIRTransfer {
  id: string;
  timestamp: string;
  hiuName: string;
  resourceType: string;
  status: 'completed' | 'pending' | 'failed';
  patientId: string;
}
