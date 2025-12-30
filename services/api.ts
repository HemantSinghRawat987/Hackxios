/// <reference types="vite/client" />

/**
 * SwasthyaSetu API Service
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Token storage
let accessToken: string | null = null;
let refreshToken: string | null = null;

// Initialize from localStorage
if (typeof window !== 'undefined') {
    accessToken = localStorage.getItem('accessToken');
    refreshToken = localStorage.getItem('refreshToken');
}

// Helper for API requests
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {})
    };

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    // Handle token refresh
    if (response.status === 401 && refreshToken) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            headers['Authorization'] = `Bearer ${accessToken}`;
            const retryResponse = await fetch(url, { ...options, headers });
            if (!retryResponse.ok) {
                throw new Error(`API Error: ${retryResponse.status}`);
            }
            return retryResponse.json();
        }
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.message || error.error || `API Error: ${response.status}`);
    }

    return response.json();
}

async function refreshAccessToken(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
        });

        if (response.ok) {
            const data = await response.json();
            accessToken = data.accessToken;
            if (typeof window !== 'undefined') {
                localStorage.setItem('accessToken', data.accessToken);
            }
            return true;
        }
    } catch (e) {
        console.error('Token refresh failed:', e);
    }
    return false;
}

// ==================== AUTH API ====================

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
        department?: string;
        hospitalId?: string;
    };
}

export interface RegisterData {
    email: string;
    password: string;
    name: string;
    role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
    department?: string;
    hospitalId?: string;
}

export const authApi = {
    async login(email: string, password: string, role?: string): Promise<LoginResponse> {
        const data = await apiRequest<LoginResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password, role })
        });

        accessToken = data.accessToken;
        refreshToken = data.refreshToken;
        if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    },

    async register(userData: RegisterData): Promise<LoginResponse> {
        const data = await apiRequest<LoginResponse>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        accessToken = data.accessToken;
        refreshToken = data.refreshToken;
        if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    },

    async getMe(): Promise<LoginResponse['user']> {
        return apiRequest('/auth/me');
    },

    logout() {
        accessToken = null;
        refreshToken = null;
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        }
    },

    isAuthenticated(): boolean {
        return !!accessToken;
    },

    getStoredUser(): LoginResponse['user'] | null {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        }
        return null;
    }
};

// ==================== CONSENT API ====================

export interface PatientConsent {
    id: string;
    patientId: string;
    requesterId: string;
    requesterName: string;
    requesterType: string;
    resources: string[];
    status: 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'DENIED';
    validUntil: string;
    purpose: string;
    createdAt: string;
    approvedAt?: string;
}

export interface DoctorConsent {
    id: string;
    doctorId: string;
    consentType: string;
    shareWith: string;
    granularity: string;
    isEnabled: boolean;
    validUntil: string;
}

export const consentApi = {
    // Patient consents
    async getPatientConsents(patientId: string, status?: string): Promise<PatientConsent[]> {
        const query = status ? `?status=${status}` : '';
        return apiRequest(`/consents/patient/${patientId}${query}`);
    },

    async createConsentRequest(data: {
        patientId: string;
        resources: string[];
        validUntil: string;
        purpose: string;
    }): Promise<PatientConsent> {
        return apiRequest('/consents/patient', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async approveConsent(consentId: string, selectedResources?: string[], duration?: string): Promise<PatientConsent> {
        return apiRequest(`/consents/patient/${consentId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ selectedResources, duration })
        });
    },

    async denyConsent(consentId: string): Promise<PatientConsent> {
        return apiRequest(`/consents/patient/${consentId}/deny`, {
            method: 'POST'
        });
    },

    async revokeConsent(consentId: string): Promise<PatientConsent> {
        return apiRequest(`/consents/patient/${consentId}/revoke`, {
            method: 'POST'
        });
    },

    // Doctor consents
    async getDoctorConsents(doctorId: string): Promise<DoctorConsent[]> {
        return apiRequest(`/consents/doctor/${doctorId}`);
    },

    async updateDoctorConsent(data: {
        consentType: string;
        shareWith?: string;
        granularity?: string;
        isEnabled: boolean;
        validUntil?: string;
    }): Promise<DoctorConsent> {
        return apiRequest('/consents/doctor', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async toggleDoctorConsent(consentId: string, isEnabled: boolean): Promise<DoctorConsent> {
        return apiRequest(`/consents/doctor/${consentId}`, {
            method: 'PUT',
            body: JSON.stringify({ isEnabled })
        });
    }
};

// ==================== FHIR API ====================

export interface FhirBundle {
    resourceType: 'Bundle';
    type: string;
    total: number;
    entry: Array<{ resource: Record<string, unknown> }>;
}

export interface FhirTransfer {
    id: string;
    patientId: string;
    hiuId: string;
    hiuName: string;
    resourceType: string;
    resourceId: string;
    status: string;
    createdAt: string;
}

export const fhirApi = {
    async getPatient(patientId: string): Promise<Record<string, unknown>> {
        return apiRequest(`/fhir/Patient/${patientId}`);
    },

    async getDiagnosticReports(patientId: string): Promise<FhirBundle> {
        return apiRequest(`/fhir/DiagnosticReport?patientId=${patientId}`);
    },

    async getMedicationRequests(patientId: string): Promise<FhirBundle> {
        return apiRequest(`/fhir/MedicationRequest?patientId=${patientId}`);
    },

    async logTransfer(data: {
        patientId: string;
        resourceType: string;
        resourceId: string;
        hiuName?: string;
        status?: string;
    }): Promise<FhirTransfer> {
        return apiRequest('/fhir/transfer', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    async getTransfers(limit?: number): Promise<FhirTransfer[]> {
        const query = limit ? `?limit=${limit}` : '';
        return apiRequest(`/fhir/transfers${query}`);
    }
};

// ==================== BURNOUT API ====================

export interface BurnoutScore {
    doctorId: string;
    currentScore: number;
    band: 'Low' | 'Medium' | 'High';
    drivers: string[];
    breakdown: {
        overworkScore: number;
        loadScore: number;
        emotionScore: number;
    };
    history: Array<{ date: string; score: number }>;
}

export interface DoctorActivity {
    workHours: number;
    nightShiftsLast7d: number;
    consecutiveWorkingDays: number;
    patientEncounters: number;
    notesWritten: number;
    lastNoteTime?: string;
}

export interface DoctorCheckin {
    id: string;
    doctorId: string;
    timestamp: string;
    text: string;
    mood?: string;
    sentimentScore?: number;
    sentiment?: string;
    keywords: string[];
    emotionTags: string[];
}

export interface DepartmentBurnout {
    departmentId: string;
    totalConsented: number;
    summary: {
        low: number;
        medium: number;
        high: number;
    };
    recommendations: string[];
}

export const burnoutApi = {
    async logActivity(activity: DoctorActivity & { doctorId?: string; date?: string }): Promise<{ activity: DoctorActivity; burnoutScore: BurnoutScore }> {
        return apiRequest('/activity/doctor', {
            method: 'POST',
            body: JSON.stringify(activity)
        });
    },

    async submitCheckin(text: string, mood?: string): Promise<DoctorCheckin> {
        return apiRequest('/activity/doctor/checkins', {
            method: 'POST',
            body: JSON.stringify({ text, mood, timestamp: new Date().toISOString() })
        });
    },

    async getBurnoutScore(doctorId: string): Promise<BurnoutScore> {
        return apiRequest(`/burnout/score/${doctorId}`);
    },

    async getDepartmentBurnout(departmentId: string): Promise<DepartmentBurnout> {
        return apiRequest(`/burnout/department/${departmentId}`);
    },

    async getBurnoutHistory(doctorId: string, days?: number): Promise<BurnoutScore[]> {
        const query = days ? `?days=${days}` : '';
        return apiRequest(`/burnout/history/${doctorId}${query}`);
    }
};

// ==================== ZKP API ====================

export interface ZkpProof {
    proofId: string;
    proof: string;
    publicSignals: Record<string, boolean>;
    verified: boolean;
    message: string;
}

export interface ZkpVerification {
    valid: boolean;
    statement: string;
    message: string;
}

export interface ZkpStatement {
    id: string;
    description: string;
    requiredInput: string;
}

export const zkpApi = {
    async prove(statement: string, input?: Record<string, unknown>): Promise<ZkpProof> {
        return apiRequest('/zkp/prove', {
            method: 'POST',
            body: JSON.stringify({ statement, input })
        });
    },

    async verify(proof: string, statement: string): Promise<ZkpVerification> {
        return apiRequest('/zkp/verify', {
            method: 'POST',
            body: JSON.stringify({ proof, statement })
        });
    },

    async getStatements(): Promise<{ statements: ZkpStatement[]; note: string }> {
        return apiRequest('/zkp/statements');
    }
};

// ==================== HEALTH CHECK ====================

export async function checkBackendHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        return response.ok;
    } catch {
        return false;
    }
}

// Export all APIs
export default {
    auth: authApi,
    consent: consentApi,
    fhir: fhirApi,
    burnout: burnoutApi,
    zkp: zkpApi,
    checkHealth: checkBackendHealth
};
