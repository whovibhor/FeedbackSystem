import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { UserInfo, Answer } from '../types';
import { getQuestions, saveFeedbackSession, generateSessionId } from '../utils/storage';

interface FeedbackContextType {
    userInfo: UserInfo | null;
    setUserInfo: (info: UserInfo) => void;
    answers: Answer[];
    currentQuestionIndex: number;
    submitAnswer: (rating: number) => void;
    submitTextAnswer: (text: string) => void;
    goToPrevious: () => void;
    getCurrentAnswer: () => number | null;
    getTextAnswer: () => string | null;
    isComplete: boolean;
    resetFeedback: () => void;
    totalQuestions: number;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [questions, setQuestions] = useState(getQuestions());

    // Reload questions when component mounts (in case they were updated in admin)
    useEffect(() => {
        setQuestions(getQuestions());
    }, []);

    const getCurrentAnswer = (): number | null => {
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return null;
        const existingAnswer = answers.find(a => a.questionId === currentQuestion.id);
        return existingAnswer ? existingAnswer.rating : null;
    };

    const getTextAnswer = (): string | null => {
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return null;
        const existingAnswer = answers.find(a => a.questionId === currentQuestion.id);
        return existingAnswer?.textResponse ?? null;
    };

    const saveAndComplete = (updatedAnswers: Answer[]) => {
        if (userInfo) {
            saveFeedbackSession({
                id: generateSessionId(),
                userInfo,
                answers: updatedAnswers,
                submittedAt: new Date().toISOString()
            });
        }
        setIsComplete(true);
    };

    const submitAnswer = (rating: number) => {
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return;

        const newAnswer: Answer = {
            questionId: currentQuestion.id,
            rating
        };

        // Update or add the answer
        const existingIndex = answers.findIndex(a => a.questionId === currentQuestion.id);
        let updatedAnswers: Answer[];
        if (existingIndex >= 0) {
            updatedAnswers = [...answers];
            updatedAnswers[existingIndex] = newAnswer;
        } else {
            updatedAnswers = [...answers, newAnswer];
        }
        setAnswers(updatedAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            saveAndComplete(updatedAnswers);
        }
    };

    const submitTextAnswer = (text: string) => {
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return;

        const newAnswer: Answer = {
            questionId: currentQuestion.id,
            rating: 0, // Text questions don't have ratings
            textResponse: text.trim()
        };

        const existingIndex = answers.findIndex(a => a.questionId === currentQuestion.id);
        let updatedAnswers: Answer[];
        if (existingIndex >= 0) {
            updatedAnswers = [...answers];
            updatedAnswers[existingIndex] = newAnswer;
        } else {
            updatedAnswers = [...answers, newAnswer];
        }
        setAnswers(updatedAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            saveAndComplete(updatedAnswers);
        }
    };

    const goToPrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const resetFeedback = () => {
        setUserInfo(null);
        setAnswers([]);
        setCurrentQuestionIndex(0);
        setIsComplete(false);
        setQuestions(getQuestions()); // Reload questions on reset
    };

    return (
        <FeedbackContext.Provider
            value={{
                userInfo,
                setUserInfo,
                answers,
                currentQuestionIndex,
                submitAnswer,
                submitTextAnswer,
                goToPrevious,
                getCurrentAnswer,
                getTextAnswer,
                isComplete,
                resetFeedback,
                totalQuestions: questions.length
            }}
        >
            {children}
        </FeedbackContext.Provider>
    );
};

export const useFeedback = () => {
    const context = useContext(FeedbackContext);
    if (!context) {
        throw new Error('useFeedback must be used within a FeedbackProvider');
    }
    return context;
};
