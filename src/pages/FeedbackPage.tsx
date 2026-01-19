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
    const canProceed = isTextQuestion ? true : selectedRating !== null;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header with Logo */}
            <header className="w-full bg-white shadow-sm py-2 px-4">
                <img
                    src="/LogoCDCMAIN.png"
                    alt="Career Development Center - Shoolini University"
                    className="h-10 md:h-14 object-contain"
                />
            </header>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-4">
                <div className="w-full max-w-2xl">
                    {/* Progress Bar - moved up */}
                    <div className="mb-10">
                        <div className="text-xs text-gray-400 mb-2 text-center">
                            Question {currentQuestionIndex + 1} of {totalQuestions}
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-md mx-auto">
                            <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Question - centered with more space */}
                    <div className={`text-center px-4 md:px-8 ${isAnimating ? 'animate-slide-in' : ''}`}>
                        {/* Category Badge */}
                        <div className={`inline-block px-3 py-1 text-xs font-medium rounded-full mb-6 ${isTextQuestion ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                            }`}>
                            {currentQuestion.category}
                        </div>

                        {/* Question Text - centered */}
                        <h2 className="text-xl md:text-2xl lg:text-3xl font-medium text-gray-800 mb-10 leading-relaxed">
                            {currentQuestion.text}
                        </h2>

                        {isTextQuestion ? (
                            /* Text Input for Suggestions */
                            <div className="max-w-lg mx-auto mb-8">
                                <textarea
                                    value={textResponse}
                                    onChange={(e) => setTextResponse(e.target.value)}
                                    placeholder="Share your thoughts, suggestions, or any additional feedback... (Optional)"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                                    rows={5}
                                />
                                <p className="text-xs text-gray-400 mt-2 text-right">
                                    {textResponse.length} characters
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Star Rating */}
                                <div className="mb-4">
                                    <StarRating rating={selectedRating} onRatingChange={handleRatingSelect} />
                                </div>

                                {/* Rating Labels */}
                                <div className="flex justify-between text-xs text-gray-400 mb-6 px-2 max-w-xs mx-auto">
                                    <span>Poor</span>
                                    <span>Excellent</span>
                                </div>

                                {/* Selected Rating Label */}
                                <div className="text-center mb-6 h-8">
                                    <span
                                        key={selectedRating ?? 'default'}
                                        className={`inline-block text-sm px-4 py-1.5 rounded-full transition-all duration-300 ${selectedRating
                                            ? 'text-amber-600 font-medium bg-amber-50 animate-subtle-pop'
                                            : 'text-gray-400 font-normal'
                                            }`}
                                    >
                                        {selectedRating ? ratingLabels[selectedRating - 1] : 'Tap a star to rate'}
                                    </span>
                                </div>
                            </>
                        )}

                        {/* Navigation Buttons - compact */}
                        <div className="flex gap-3 justify-center">
                            {/* Previous Button */}
                            <button
                                onClick={handlePrevious}
                                disabled={currentQuestionIndex === 0}
                                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${currentQuestionIndex > 0
                                    ? 'text-gray-600 hover:bg-gray-100'
                                    : 'text-gray-300 cursor-not-allowed'
                                    }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                                </svg>
                                Previous
                            </button>

                            {/* Next/Submit Button */}
                            <button
                                onClick={handleNext}
                                disabled={!canProceed}
                                className={`px-8 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${canProceed
                                    ? 'bg-blue-500 hover:bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                                    }`}
                            >
                                {currentQuestionIndex < totalQuestions - 1 ? 'Next' : 'Submit'}
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* User Info Display */}
            {userInfo && (
                <div className="py-4 text-center text-xs">
                    <span className="text-gray-500">{userInfo.firstName} {userInfo.lastName}</span>
                    <span className="text-gray-400"> • </span>
                    <span className="text-red-500 font-medium">{userInfo.companyName}</span>
                </div>
            )}
        </div>
    );
};

export default FeedbackPage;
