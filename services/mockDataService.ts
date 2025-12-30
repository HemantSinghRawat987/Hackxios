/**
 * Mock Data Service
 * Provides synthetic data with specific burnout patterns for demo
 */

import { TrendDataPoint, DoctorActivity, DoctorBaseline } from '../types';

/**
 * Generate trend data with specific burnout patterns
 * Pattern: Gradual increase mid-week, recovery on weekends
 */
export function generateTrendData(days: 7 | 30): TrendDataPoint[] {
    const data: TrendDataPoint[] = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);

        const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = days === 7 ? dayName : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        // Base score pattern: higher mid-week, lower on weekends
        let baseScore: number;
        let workload: number;
        let event: string | null = null;

        switch (dayOfWeek) {
            case 0: // Sunday
                baseScore = 25 + Math.random() * 15;
                workload = 2 + Math.random() * 4;
                event = Math.random() > 0.7 ? 'Off' : null;
                break;
            case 1: // Monday
                baseScore = 35 + Math.random() * 15;
                workload = 7 + Math.random() * 3;
                break;
            case 2: // Tuesday
                baseScore = 40 + Math.random() * 20;
                workload = 8 + Math.random() * 3;
                break;
            case 3: // Wednesday - Peak stress
                baseScore = 55 + Math.random() * 25;
                workload = 10 + Math.random() * 4;
                event = Math.random() > 0.6 ? 'High Acuity' : null;
                break;
            case 4: // Thursday
                baseScore = 50 + Math.random() * 25;
                workload = 9 + Math.random() * 4;
                event = Math.random() > 0.7 ? 'Double Shift' : null;
                break;
            case 5: // Friday
                baseScore = 45 + Math.random() * 20;
                workload = 8 + Math.random() * 3;
                break;
            case 6: // Saturday
                baseScore = 30 + Math.random() * 15;
                workload = 4 + Math.random() * 4;
                event = Math.random() > 0.8 ? 'On Call' : null;
                break;
            default:
                baseScore = 40;
                workload = 8;
        }

        // Add weekly pattern variation for 30-day view
        if (days === 30) {
            const weekNumber = Math.floor(i / 7);
            // Simulate escalating burnout over weeks if it's the current month
            if (weekNumber <= 1) {
                baseScore += 10; // Recent weeks are more stressful
            }

            // Add some specific events
            if (i === 14) event = 'Training Day';
            if (i === 21) event = 'Conference';
            if (i === 7) event = 'Night Shift Week';
        }

        data.push({
            date: dateStr,
            score: Math.round(Math.min(baseScore, 95)),
            workload: Math.round(workload * 10) / 10,
            event
        });
    }

    return data;
}

/**
 * Get current doctor activity (simulated)
 * Represents today's metrics
 */
export function getCurrentActivity(): DoctorActivity {
    // Slightly elevated metrics to show moderate risk
    return {
        workHours: 52,
        nightShiftsLast7d: 3,
        consecutiveWorkingDays: 5,
        patientEncounters: 142,
        notesWritten: 128,
        lastNoteTime: '23:45'
    };
}

/**
 * Get doctor baseline (14-day rolling average)
 */
export function getDoctorBaseline(): DoctorBaseline {
    return {
        avgWorkHours: 44,
        avgNightShifts: 2,
        avgPatientEncounters: 120,
        avgNotesWritten: 100,
        avgSentiment: 0.1 // Slightly positive baseline
    };
}

/**
 * Activity breakdown for time distribution chart
 */
export const activityBreakdown = [
    { name: 'Clinical Care', value: 55, color: '#0d9488' },
    { name: 'EHR/Admin', value: 35, color: '#f59e0b' },
    { name: 'Tele-Consult', value: 10, color: '#3b82f6' }
];

/**
 * Consent settings mock data
 */
export const defaultConsents = [
    {
        id: '1',
        label: 'Dept. Head Risk View',
        description: 'Shares only traffic-light risk status (Low/Med/High). No raw data.',
        isEnabled: true,
        expiry: 'Valid: 30 Days'
    },
    {
        id: '2',
        label: 'Clinical NLP Analysis',
        description: 'Allows AI to scan de-identified clinical notes for workload estimation.',
        isEnabled: true,
        expiry: 'Valid: Forever'
    },
    {
        id: '3',
        label: 'Mental Health Partner',
        description: 'Share contact info with "WellHeal" if risk > 80.',
        isEnabled: false,
        expiry: 'Revoked'
    }
];

/**
 * Generate dynamic insights based on burnout score
 */
export function generateInsights(score: number, drivers: string[]) {
    const insights = [];

    if (drivers.some(d => d.includes('night shift'))) {
        insights.push({
            icon: 'Moon',
            color: 'text-indigo-600',
            bg: 'bg-indigo-50',
            title: 'Sleep Debt Detected',
            text: 'Consecutive night shifts have reduced your recovery window by 40%.'
        });
    }

    if (drivers.some(d => d.includes('documentation'))) {
        insights.push({
            icon: 'FileText',
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            title: 'Documentation Spike',
            text: 'EHR time exceeded 4 hours yesterday. Consider using voice dictation.'
        });
    }

    if (score >= 70) {
        insights.push({
            icon: 'AlertTriangle',
            color: 'text-red-600',
            bg: 'bg-red-50',
            title: 'High Risk Alert',
            text: 'Your burnout score is in the high range. Please consider taking action.'
        });
    }

    if (drivers.some(d => d.includes('patient'))) {
        insights.push({
            icon: 'UserCheck',
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            title: 'Patient Load High',
            text: 'Patient encounters are above your usual baseline this week.'
        });
    }

    // Always include these base insights if room
    if (insights.length < 2) {
        insights.push({
            icon: 'Calendar',
            color: 'text-slate-700',
            bg: 'bg-slate-50',
            title: 'Schedule Block',
            text: 'Block 2 hours on Friday for administrative catch-up.'
        });
    }

    return insights.slice(0, 4);
}
