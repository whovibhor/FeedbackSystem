import type { FeedbackSession, FeedbackStats } from '../types';
import { questions as defaultQuestions, type Question } from '../data/questions';

const STORAGE_KEY = 'feedback_sessions';
const QUESTIONS_KEY = 'custom_questions';

// Sanitize string to prevent XSS
const sanitizeString = (str: string): string => {
    return str
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .trim()
        .slice(0, 5000); // Limit length
};

// Decode HTML entities for display
const decodeHtmlEntities = (str: string): string => {
    return str
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#x27;/g, "'")
        .replace(/&amp;/g, '&');
};

// Validate rating value
const isValidRating = (rating: number): boolean => {
    return Number.isInteger(rating) && rating >= 0 && rating <= 5;
};

// Questions management
export const getQuestions = (): Question[] => {
    try {
        const data = localStorage.getItem(QUESTIONS_KEY);
        if (!data) return defaultQuestions;
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) return defaultQuestions;
        // Decode HTML entities for display
        return parsed.map(q => ({
            ...q,
            text: decodeHtmlEntities(q.text),
            category: decodeHtmlEntities(q.category)
        }));
    } catch {
        return defaultQuestions;
    }
};

export const saveQuestions = (questions: Question[]): void => {
    const sanitized = questions.map(q => ({
        ...q,
        text: sanitizeString(q.text),
        category: sanitizeString(q.category).slice(0, 50)
    }));
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(sanitized));
};

export const addQuestion = (question: Omit<Question, 'id'>): Question => {
    const questions = getQuestions();
    const newId = Math.max(0, ...questions.map(q => q.id)) + 1;
    const newQuestion: Question = {
        id: newId,
        text: sanitizeString(question.text),
        category: sanitizeString(question.category).slice(0, 50),
        type: question.type || 'rating'
    };
    questions.push(newQuestion);
    saveQuestions(questions);
    return newQuestion;
};

export const updateQuestion = (id: number, updates: Partial<Question>): void => {
    const questions = getQuestions();
    const index = questions.findIndex(q => q.id === id);
    if (index !== -1) {
        const sanitizedUpdates: Partial<Question> = {};
        if (updates.text) sanitizedUpdates.text = sanitizeString(updates.text);
        if (updates.category) sanitizedUpdates.category = sanitizeString(updates.category).slice(0, 50);
        if (updates.type) sanitizedUpdates.type = updates.type;
        questions[index] = { ...questions[index], ...sanitizedUpdates };
        saveQuestions(questions);
    }
};

export const deleteQuestion = (id: number): void => {
    const questions = getQuestions().filter(q => q.id !== id);
    saveQuestions(questions);
};

export const resetToDefaultQuestions = (): void => {
    saveQuestions(defaultQuestions);
};

export const saveFeedbackSession = (session: FeedbackSession): void => {
    // Validate and sanitize session data
    const sanitizedSession: FeedbackSession = {
        id: session.id.slice(0, 100),
        userInfo: {
            firstName: sanitizeString(session.userInfo.firstName).slice(0, 100),
            lastName: sanitizeString(session.userInfo.lastName).slice(0, 100),
            organizationName: sanitizeString(session.userInfo.organizationName).slice(0, 200),
            organisationHQ: sanitizeString(session.userInfo.organisationHQ).slice(0, 200),
            email: sanitizeString(session.userInfo.email).slice(0, 200),
            designation: sanitizeString(session.userInfo.designation).slice(0, 200),
            countryCode: sanitizeString(session.userInfo.countryCode).slice(0, 10),
            phoneNumber: sanitizeString(session.userInfo.phoneNumber).slice(0, 20)
        },
        answers: session.answers
            .filter(a => isValidRating(a.rating) || a.textResponse !== undefined)
            .map(a => ({
                questionId: a.questionId,
                rating: Math.min(Math.max(a.rating, 0), 5),
                ...(a.textResponse && { textResponse: sanitizeString(a.textResponse) })
            })),
        submittedAt: session.submittedAt
    };

    const sessions = getFeedbackSessions();
    sessions.push(sanitizedSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
};

export const getFeedbackSessions = (): FeedbackSession[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch {
        return [];
    }
};

export const generateSessionId = (): string => {
    return `session_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
};

export const calculateStats = (): FeedbackStats => {
    const sessions = getFeedbackSessions();
    const questions = getQuestions();

    if (sessions.length === 0) {
        return {
            totalResponses: 0,
            averageRatingByQuestion: questions.map(q => ({
                questionId: q.id,
                questionText: q.text,
                category: q.category,
                average: 0,
                count: 0
            })),
            overallAverage: 0,
            responsesByDate: []
        };
    }

    // Calculate average rating per question
    const questionStats = questions.map(question => {
        const ratings = sessions
            .flatMap(s => s.answers)
            .filter(a => a.questionId === question.id)
            .map(a => a.rating);

        const average = ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
            : 0;

        return {
            questionId: question.id,
            questionText: question.text,
            category: question.category,
            average: Math.round(average * 100) / 100,
            count: ratings.length
        };
    });

    // Calculate overall average
    const allRatings = sessions.flatMap(s => s.answers).map(a => a.rating);
    const overallAverage = allRatings.length > 0
        ? allRatings.reduce((sum, r) => sum + r, 0) / allRatings.length
        : 0;

    // Calculate responses by date
    const dateMap = new Map<string, number>();
    sessions.forEach(session => {
        const date = session.submittedAt.split('T')[0];
        dateMap.set(date, (dateMap.get(date) || 0) + 1);
    });

    const responsesByDate = Array.from(dateMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-30); // Last 30 days

    return {
        totalResponses: sessions.length,
        averageRatingByQuestion: questionStats,
        overallAverage: Math.round(overallAverage * 100) / 100,
        responsesByDate
    };
};

export const clearAllData = (): void => {
    localStorage.removeItem(STORAGE_KEY);
};
