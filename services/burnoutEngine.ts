/**
 * Burnout Risk Engine
 * Implements the scoring algorithm per whatToImplement.txt Spec 5.1-5.4
 */

import { DoctorActivity, DoctorBaseline, BurnoutScore } from '../types';

/**
 * Computes the burnout risk score for a doctor based on their activity and baseline.
 * Algorithm from Spec 5.3:
 * - OverworkScore (0-40): work hours, consecutive days, night shifts
 * - LoadScore (0-30): patient encounters, documentation
 * - EmotionScore (0-30): derived from sentiment polarity
 * 
 * @param activity - Current day's activity metrics
 * @param baseline - 14-day rolling average baseline
 * @param sentimentPolarity - Sentiment score from -1 (negative) to 1 (positive)
 * @returns BurnoutScore with total, band, component scores, and drivers
 */
export function computeBurnoutScore(
    activity: DoctorActivity,
    baseline: DoctorBaseline,
    sentimentPolarity: number = 0
): BurnoutScore {
    let overworkScore = 0;
    let loadScore = 0;
    const drivers: string[] = [];

    // === OverworkScore (capped at 40) ===

    // +10 if workHours > 1.25 * baselineHours
    if (activity.workHours > 1.25 * baseline.avgWorkHours) {
        overworkScore += 10;
        drivers.push('↑ working hours vs your usual pattern');
    }

    // +10 if consecutiveWorkingDays >= 6
    if (activity.consecutiveWorkingDays >= 6) {
        overworkScore += 10;
        drivers.push(`${activity.consecutiveWorkingDays} consecutive working days without break`);
    }

    // +10 if nightShiftsLast7d > baselineNightShifts + 1
    if (activity.nightShiftsLast7d > baseline.avgNightShifts + 1) {
        overworkScore += 10;
        drivers.push('↑ night shifts this week');
    }

    // Additional: late documentation (after 11pm)
    if (activity.lastNoteTime) {
        const hour = parseInt(activity.lastNoteTime.split(':')[0]);
        if (hour >= 23 || hour < 5) {
            overworkScore += 5;
            drivers.push('Late-night documentation detected');
        }
    }

    overworkScore = Math.min(overworkScore, 40);

    // === LoadScore (capped at 30) ===

    // +10 if patientEncounters > 1.3 * baselineEncounters
    if (activity.patientEncounters > 1.3 * baseline.avgPatientEncounters) {
        loadScore += 10;
        drivers.push('High patient encounter volume');
    }

    // +10 if notesWritten > 1.3 * baselineNotes
    if (activity.notesWritten > 1.3 * baseline.avgNotesWritten) {
        loadScore += 10;
        drivers.push('↑ documentation workload');
    }

    // Additional: very high load
    if (activity.patientEncounters > 1.5 * baseline.avgPatientEncounters) {
        loadScore += 5;
        drivers.push('Patient load significantly above normal');
    }

    loadScore = Math.min(loadScore, 30);

    // === EmotionScore (capped at 30) ===
    // emotionScore = (1 - normalizedSentiment) * 40, where negative sentiment → high points
    const normalizedSentiment = (sentimentPolarity + 1) / 2; // Convert -1,1 to 0,1
    let emotionScore = Math.round((1 - normalizedSentiment) * 40);
    emotionScore = Math.min(emotionScore, 30);

    if (sentimentPolarity < -0.3) {
        drivers.push('Consistently negative mood in recent check-ins');
    } else if (sentimentPolarity < 0) {
        drivers.push('Slightly negative sentiment detected');
    }

    // === Final Score ===
    const total = Math.min(overworkScore + loadScore + emotionScore, 100);

    // Band determination per Spec 5.3
    let band: 'Low' | 'Medium' | 'High';
    if (total < 40) {
        band = 'Low';
    } else if (total < 70) {
        band = 'Medium';
    } else {
        band = 'High';
    }

    return {
        total,
        band,
        overworkScore,
        loadScore,
        emotionScore,
        drivers
    };
}

/**
 * Get risk band color for UI display
 */
export function getRiskColor(score: number): string {
    if (score < 40) return 'text-emerald-500';
    if (score < 70) return 'text-amber-500';
    return 'text-red-500';
}

/**
 * Get risk band background color for badges
 */
export function getRiskBadgeColors(band: 'Low' | 'Medium' | 'High'): { bg: string; text: string } {
    switch (band) {
        case 'Low':
            return { bg: 'bg-emerald-100', text: 'text-emerald-800' };
        case 'Medium':
            return { bg: 'bg-amber-100', text: 'text-amber-800' };
        case 'High':
            return { bg: 'bg-red-100', text: 'text-red-800' };
    }
}
