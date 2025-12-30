/// <reference types="vite/client" />
/**
 * Sentiment Analyzer Service
 * Uses Gemini API for NLP-based sentiment analysis with polarity scoring
 */

import { SentimentResult, MoodSelection } from '../types';

// Fallback lexicon for when API is unavailable
const NEGATIVE_WORDS = [
    'tired', 'exhausted', 'overwhelmed', 'stressed', 'burned', 'drained',
    'frustrated', 'anxiety', 'worried', 'difficult', 'impossible', 'terrible',
    'awful', 'horrible', 'nightmare', 'chaos', 'crazy', 'insane', 'hopeless',
    'depressed', 'angry', 'annoyed', 'irritated', 'overworked', 'understaffed'
];

const POSITIVE_WORDS = [
    'good', 'great', 'excellent', 'happy', 'relaxed', 'productive',
    'efficient', 'successful', 'easy', 'manageable', 'wonderful', 'amazing',
    'fantastic', 'peaceful', 'calm', 'satisfying', 'rewarding', 'balanced',
    'rested', 'energized', 'motivated', 'supported'
];

/**
 * Analyze sentiment using Gemini API
 * Falls back to lexicon-based analysis if API fails
 */
export async function analyzeSentimentWithGemini(
    text: string,
    mood: MoodSelection = null
): Promise<SentimentResult> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        console.warn('Gemini API key not found, using fallback lexicon analysis');
        return analyzeSentimentFallback(text, mood);
    }

    try {
        const prompt = `Analyze the following text from a healthcare worker's daily check-in for burnout indicators.

TEXT: "${text}"
${mood ? `USER MOOD SELECTION: ${mood}` : ''}

Respond ONLY with a valid JSON object (no markdown, no code blocks) in this exact format:
{
  "polarity": <number between -1 and 1, where -1 is very negative, 0 is neutral, 1 is very positive>,
  "sentiment": "<Positive|Neutral|Negative>",
  "keywords": [<array of key stress/wellness indicators found in text>],
  "emotionTags": [<array from: "stress", "frustration", "detachment", "fatigue", "anxiety", "satisfaction", "hope">],
  "confidence": <number between 0 and 1>
}`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.2,
                        maxOutputTokens: 500
                    }
                })
            }
        );

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!resultText) {
            throw new Error('Empty response from API');
        }

        // Parse the JSON response
        const cleanedText = resultText.replace(/```json\n?|\n?```/g, '').trim();
        const result = JSON.parse(cleanedText);

        // Adjust polarity based on mood selection
        let adjustedPolarity = result.polarity;
        if (mood === 'bad') adjustedPolarity = Math.min(adjustedPolarity, -0.2);
        if (mood === 'good') adjustedPolarity = Math.max(adjustedPolarity, 0.2);

        return {
            polarity: adjustedPolarity,
            sentiment: result.sentiment,
            keywords: result.keywords || [],
            emotionTags: result.emotionTags || [],
            confidence: result.confidence || 0.8
        };

    } catch (error) {
        console.error('Gemini API error, falling back to lexicon:', error);
        return analyzeSentimentFallback(text, mood);
    }
}

/**
 * Fallback lexicon-based sentiment analysis
 * Used when Gemini API is unavailable
 */
export function analyzeSentimentFallback(
    text: string,
    mood: MoodSelection = null
): SentimentResult {
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    const keywords: string[] = [];
    const emotionTags: string[] = [];

    words.forEach(word => {
        const cleanWord = word.replace(/[^a-z]/g, '');

        if (NEGATIVE_WORDS.some(nw => cleanWord.includes(nw))) {
            negativeCount++;
            if (!keywords.includes(cleanWord) && cleanWord.length > 3) {
                keywords.push(cleanWord);
            }
        }
        if (POSITIVE_WORDS.some(pw => cleanWord.includes(pw))) {
            positiveCount++;
        }
    });

    // Detect emotion tags per Spec 5.1
    if (text.match(/stress|pressure|tension/i)) emotionTags.push('stress');
    if (text.match(/frustrat|angry|annoy/i)) emotionTags.push('frustration');
    if (text.match(/don't care|whatever|numb|detach/i)) emotionTags.push('detachment');
    if (text.match(/tired|exhaust|drain|fatigue/i)) emotionTags.push('fatigue');
    if (text.match(/anxious|worr|nervous/i)) emotionTags.push('anxiety');
    if (text.match(/happy|satisf|reward/i)) emotionTags.push('satisfaction');
    if (text.match(/hope|optimi|better/i)) emotionTags.push('hope');

    // Calculate polarity
    const total = positiveCount + negativeCount;
    let polarity = total === 0 ? 0 : (positiveCount - negativeCount) / Math.max(total, 1);

    // Adjust based on mood selection
    if (mood === 'bad') polarity = Math.min(polarity - 0.3, -0.2);
    if (mood === 'good') polarity = Math.max(polarity + 0.3, 0.2);
    if (mood === 'neutral') polarity = polarity * 0.5;

    // Clamp polarity to [-1, 1]
    polarity = Math.max(-1, Math.min(1, polarity));

    // Determine sentiment label
    let sentiment: 'Positive' | 'Neutral' | 'Negative';
    if (polarity > 0.2) {
        sentiment = 'Positive';
    } else if (polarity < -0.2) {
        sentiment = 'Negative';
    } else {
        sentiment = 'Neutral';
    }

    // If no keywords found, add defaults based on sentiment
    if (keywords.length === 0) {
        if (sentiment === 'Negative') {
            keywords.push('general stress');
        } else if (sentiment === 'Positive') {
            keywords.push('positive outlook');
        } else {
            keywords.push('routine check-in');
        }
    }

    return {
        polarity,
        sentiment,
        keywords: keywords.slice(0, 5),
        emotionTags: emotionTags.slice(0, 4),
        confidence: 0.6 // Lower confidence for fallback
    };
}
