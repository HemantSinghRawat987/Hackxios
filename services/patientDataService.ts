/**
 * Patient Data Service
 * Mock data for patient health records, consent requests, and access logs
 */

import { PatientRecord, ConsentRequest, PatientConsent, PatientAccessLog } from '../types';

// Synthetic patient profile
export const patientProfile = {
    id: 'patient_001',
    name: 'Pooja Sharma',
    abhaId: 'XXXX-XXXX-1234',
    age: 32,
    gender: 'Female',
    phone: '+91 XXXXX-XX890',
    email: 'pooja.s***@email.com'
};

// Synthetic health records (FHIR-style)
export const healthRecords: PatientRecord[] = [
    {
        id: 'dr_001',
        type: 'DiagnosticReport',
        title: 'Complete Blood Count (CBC)',
        date: '2025-12-15',
        provider: 'Apollo Diagnostics',
        description: 'Routine blood work - all values within normal range'
    },
    {
        id: 'dr_002',
        type: 'DiagnosticReport',
        title: 'Lipid Profile',
        date: '2025-12-10',
        provider: 'Apollo Diagnostics',
        description: 'Cholesterol levels slightly elevated'
    },
    {
        id: 'mr_001',
        type: 'MedicationRequest',
        title: 'Metformin 500mg',
        date: '2025-12-01',
        provider: 'Dr. Arun Mehta',
        description: 'Once daily for blood sugar management'
    },
    {
        id: 'obs_001',
        type: 'Observation',
        title: 'Blood Pressure Reading',
        date: '2025-12-18',
        provider: 'Apollo Spectra',
        description: '120/80 mmHg - Normal'
    },
    {
        id: 'imm_001',
        type: 'Immunization',
        title: 'COVID-19 Booster',
        date: '2025-11-20',
        provider: 'PHC Koramangala',
        description: 'Covaxin booster dose administered'
    }
];

// Pending consent requests
export const pendingConsentRequests: ConsentRequest[] = [
    {
        id: 'req_001',
        requesterId: 'hiu_specialist_01',
        requesterName: 'Dr. Priya Nair (Cardiologist)',
        requesterType: 'Specialist',
        resources: ['dr_002', 'obs_001'],
        resourceDetails: healthRecords.filter(r => ['dr_002', 'obs_001'].includes(r.id)),
        requestedDuration: '7d',
        status: 'pending',
        requestedAt: '2025-12-22T10:30:00Z',
        purpose: 'Pre-consultation review for cardiac assessment'
    },
    {
        id: 'req_002',
        requesterId: 'hiu_insurance_01',
        requesterName: 'ICICI Lombard Health',
        requesterType: 'Insurance',
        resources: ['dr_001', 'dr_002', 'mr_001'],
        resourceDetails: healthRecords.filter(r => ['dr_001', 'dr_002', 'mr_001'].includes(r.id)),
        requestedDuration: '30d',
        status: 'pending',
        requestedAt: '2025-12-21T14:00:00Z',
        purpose: 'Health insurance claim processing'
    },
    {
        id: 'req_003',
        requesterId: 'hiu_pharmacy_01',
        requesterName: 'MedPlus Pharmacy',
        requesterType: 'Pharmacy',
        resources: ['mr_001'],
        resourceDetails: healthRecords.filter(r => r.id === 'mr_001'),
        requestedDuration: '24h',
        status: 'pending',
        requestedAt: '2025-12-22T09:00:00Z',
        purpose: 'Prescription verification for medication refill'
    }
];

// Active consents
export const activeConsents: PatientConsent[] = [
    {
        id: 'consent_001',
        hiuId: 'hiu_hospital_01',
        hiuName: 'Apollo Spectra Hospital',
        resources: ['dr_001', 'obs_001', 'imm_001'],
        validUntil: '2026-01-15T23:59:59Z',
        createdAt: '2025-12-15T10:00:00Z',
        status: 'active'
    },
    {
        id: 'consent_002',
        hiuId: 'hiu_lab_01',
        hiuName: 'Thyrocare Labs',
        resources: ['dr_001'],
        validUntil: '2025-12-25T23:59:59Z',
        createdAt: '2025-12-18T15:30:00Z',
        status: 'active'
    }
];

// Access audit log
export const accessLogs: PatientAccessLog[] = [
    {
        id: 'log_001',
        timestamp: '2025-12-22T09:15:00Z',
        hiuName: 'Apollo Spectra Hospital',
        resourceAccessed: 'Complete Blood Count (CBC)',
        resourceType: 'DiagnosticReport',
        accessType: 'view',
        duration: '2 min'
    },
    {
        id: 'log_002',
        timestamp: '2025-12-21T16:30:00Z',
        hiuName: 'Thyrocare Labs',
        resourceAccessed: 'Complete Blood Count (CBC)',
        resourceType: 'DiagnosticReport',
        accessType: 'download',
        duration: '1 min'
    },
    {
        id: 'log_003',
        timestamp: '2025-12-20T11:00:00Z',
        hiuName: 'Apollo Spectra Hospital',
        resourceAccessed: 'Blood Pressure Reading',
        resourceType: 'Observation',
        accessType: 'view',
        duration: '30 sec'
    },
    {
        id: 'log_004',
        timestamp: '2025-12-19T14:20:00Z',
        hiuName: 'Apollo Spectra Hospital',
        resourceAccessed: 'COVID-19 Booster',
        resourceType: 'Immunization',
        accessType: 'view',
        duration: '1 min'
    }
];

// Helper functions
export function getResourceById(id: string): PatientRecord | undefined {
    return healthRecords.find(r => r.id === id);
}

export function formatDuration(duration: ConsentRequest['requestedDuration']): string {
    switch (duration) {
        case '24h': return '24 Hours';
        case '48h': return '48 Hours';
        case '7d': return '7 Days';
        case '30d': return '30 Days';
        default: return 'Custom';
    }
}

export function getRecordTypeIcon(type: PatientRecord['type']): string {
    switch (type) {
        case 'DiagnosticReport': return '🔬';
        case 'MedicationRequest': return '💊';
        case 'Observation': return '📋';
        case 'Immunization': return '💉';
        default: return '📄';
    }
}
