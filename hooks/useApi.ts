/// <reference types="vite/client" />

import { useState, useEffect, useCallback } from 'react';
import api, { authApi, LoginResponse, checkBackendHealth } from '../services/api';

export interface UseApiResult {
    isBackendAvailable: boolean;
    isAuthenticated: boolean;
    user: LoginResponse['user'] | null;
    login: (email: string, password: string, role?: string) => Promise<void>;
    logout: () => void;
    error: string | null;
    loading: boolean;
}

/**
 * Hook to manage API connection and authentication state
 */
export function useApi(): UseApiResult {
    const [isBackendAvailable, setIsBackendAvailable] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(authApi.isAuthenticated());
    const [user, setUser] = useState<LoginResponse['user'] | null>(authApi.getStoredUser());
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Check backend health on mount
    useEffect(() => {
        const checkHealth = async () => {
            const available = await checkBackendHealth();
            setIsBackendAvailable(available);

            if (!available) {
                console.warn('Backend not available at', import.meta.env.VITE_API_URL || 'http://localhost:4000');
            }
        };

        checkHealth();
        // Check every 30 seconds
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    const login = useCallback(async (email: string, password: string, role?: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await authApi.login(email, password, role);
            setUser(response.user);
            setIsAuthenticated(true);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Login failed';
            setError(message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        authApi.logout();
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    return {
        isBackendAvailable,
        isAuthenticated,
        user,
        login,
        logout,
        error,
        loading
    };
}

/**
 * Hook to fetch burnout score
 */
export function useBurnoutScore(doctorId: string | null) {
    const [score, setScore] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchScore = useCallback(async () => {
        if (!doctorId) return;

        setLoading(true);
        setError(null);

        try {
            const data = await api.burnout.getBurnoutScore(doctorId);
            setScore(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch score');
        } finally {
            setLoading(false);
        }
    }, [doctorId]);

    useEffect(() => {
        fetchScore();
    }, [fetchScore]);

    return { score, loading, error, refetch: fetchScore };
}

/**
 * Hook to fetch patient consents
 */
export function usePatientConsents(patientId: string | null) {
    const [consents, setConsents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchConsents = useCallback(async () => {
        if (!patientId) return;

        setLoading(true);
        setError(null);

        try {
            const data = await api.consent.getPatientConsents(patientId);
            setConsents(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch consents');
        } finally {
            setLoading(false);
        }
    }, [patientId]);

    useEffect(() => {
        fetchConsents();
    }, [fetchConsents]);

    return { consents, loading, error, refetch: fetchConsents };
}

export default useApi;
