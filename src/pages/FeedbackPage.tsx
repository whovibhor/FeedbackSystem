import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../context/FeedbackContext';
import { getQuestions } from '../utils/storage';
import StarRating from '../components/StarRating';

const FeedbackPage = () => {
    const navigate = useNavigate();
    const { userInfo, currentQuestionIndex, submitAnswer, submitTextAnswer, goToPrevious, getCurrentAnswer, getTextAnswer, isComplete, totalQuestions } = useFeedback();
    const [selectedRating, setSelectedRating] = useState<number | null>(null);
    const [textResponse, setTextResponse] = useState('');
    const [isAnimating, setIsAnimating] = useState(false);
    const questions = getQuestions();

    const currentQuestion = questions[currentQuestionIndex];
    const isTextQuestion = currentQuestion?.type === 'text';
    const progress = ((currentQuestionIndex) / totalQuestions) * 100;

    useEffect(() => {
        if (!userInfo) {
            navigate('/');
        }
    }, [userInfo, navigate]);

    useEffect(() => {
        if (isComplete) {
            navigate('/thankyou');
        }
    }, [isComplete, navigate]);

    useEffect(() => {
        // Load existing answer or reset selection
        if (isTextQuestion) {
            const existingText = getTextAnswer();
            setTextResponse(existingText || '');
            setSelectedRating(null);
        } else {
            const existingAnswer = getCurrentAnswer();
            setSelectedRating(existingAnswer);
            setTextResponse('');
        }
        setIsAnimating(true);
        const timer = setTimeout(() => setIsAnimating(false), 400);
        return () => clearTimeout(timer);
    }, [currentQuestionIndex, isTextQuestion]);

    const handleRatingSelect = (rating: number) => {
        setSelectedRating(rating);
        // Auto-advance to next question after a short delay for visual feedback
        setTimeout(() => {
            submitAnswer(rating);
        }, 300);
    };

    const handleNext = () => {
        if (isTextQuestion) {
            submitTextAnswer(textResponse);
        } else if (selectedRating !== null) {
            submitAnswer(selectedRating);
        }
    };

    const handlePrevious = () => {
        goToPrevious();
    };

    if (!currentQuestion) return null;

    const ratingLabels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header with Logo */}
            <header className="w-full bg-white shadow-sm py-2 px-4">
                <img
                    src="/LogoCDCMAIN.png"
                    alt="Career Development Center - Shoolini University"
                    className="h-10 md:h-14 object-contain cursor-pointer"
                    onClick={() => navigate('/')}
                />
            </header>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 py-2">
                <div className="w-full max-w-2xl">
                    {/* Progress Bar */}
                    <div className="mb-4 md:mb-8">
                        <div className="text-xs text-gray-400 mb-1 text-center">
                            Question {currentQuestionIndex + 1} of {totalQuestions}
                        </div>
                        <div className="h-1 bg-gray-200 rounded-full overflow-hidden max-w-md mx-auto">
                            <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Question - centered */}
                    <div className={`text-center px-2 md:px-8 ${isAnimating ? 'animate-slide-in' : ''}`}>
                        {/* Category Badge */}
                        <div className={`inline-block px-3 py-1 text-xs font-medium rounded-full mb-3 md:mb-6 ${isTextQuestion ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                            }`}>
                            {currentQuestion.category}
                        </div>

                        {/* Question Text - centered */}
                        <h2 className="text-lg md:text-2xl lg:text-3xl font-medium text-gray-800 mb-6 md:mb-10 leading-relaxed">
                            {currentQuestion.text}
                        </h2>

                        {isTextQuestion ? (
                            /* Text Input for Suggestions */
                            <div className="max-w-lg mx-auto mb-4 md:mb-8">
                                <textarea
                                    value={textResponse}
                                    onChange={(e) => setTextResponse(e.target.value)}
                                    placeholder="Share your thoughts, suggestions, or any additional feedback... (Optional)"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                                    rows={4}
                                />
                                <p className="text-xs text-gray-400 mt-1 text-right">
                                    {textResponse.length} characters
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Star Rating */}
                                <div className="mb-2 md:mb-4">
                                    <StarRating rating={selectedRating} onRatingChange={handleRatingSelect} />
                                </div>

                                {/* Rating Labels */}
                                <div className="flex justify-between text-xs text-gray-400 mb-3 md:mb-6 px-2 max-w-xs mx-auto">
                                    <span>Poor</span>
                                    <span>Excellent</span>
                                </div>
                            </>
                        )}

                        {/* Navigation Row - Previous button and rating hint side by side */}
                        <div className="flex items-center justify-center gap-4">
                            {/* Previous Button */}
                            {currentQuestionIndex > 0 && (
                                <button
                                    onClick={handlePrevious}
                                    className="px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 text-gray-600 hover:bg-gray-100"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                                    </svg>
                                    Previous
                                </button>
                            )}

                            {/* Rating Label - for rating questions */}
                            {!isTextQuestion && (
                                <span
                                    key={selectedRating ?? 'default'}
                                    className={`inline-block text-sm px-4 py-1.5 rounded-full transition-all duration-300 ${selectedRating
                                        ? 'text-amber-600 font-medium bg-amber-50 animate-subtle-pop'
                                        : 'text-gray-400 font-normal'
                                        }`}
                                >
                                    {selectedRating ? ratingLabels[selectedRating - 1] : 'Tap a star to rate'}
                                </span>
                            )}

                            {/* Submit Button - Only for text questions */}
                            {isTextQuestion && (
                                <button
                                    onClick={handleNext}
                                    className="px-8 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white"
                                >
                                    {currentQuestionIndex < totalQuestions - 1 ? 'Next' : 'Submit'}
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* User Info Display */}
            {userInfo && (
                <div className="py-4 text-center text-xs">
                    <span className="text-gray-500">{userInfo.firstName} {userInfo.lastName}</span>
                    <span className="text-gray-400"> • </span>
                    <span className="text-red-500 font-medium">{userInfo.organizationName}</span>
                </div>
            )}
        </div>
    );
};

export default FeedbackPage;
