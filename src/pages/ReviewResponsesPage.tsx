import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../context/FeedbackContext';
import { getQuestions } from '../utils/storage';

const ReviewResponsesPage = () => {
    const navigate = useNavigate();
    const { userInfo, answers, resetFeedback } = useFeedback();
    const questions = getQuestions();

    // Redirect if no answers
    if (!answers.length) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
                <header className="w-full bg-white shadow-sm py-2 px-4">
                    <img
                        src="/LogoCDCMAIN.png"
                        alt="Career Development Center - Shoolini University"
                        className="h-10 md:h-14 object-contain cursor-pointer"
                        onClick={() => navigate('/')}
                    />
                </header>
                <div className="flex-1 flex items-center justify-center p-4">
                    <div className="text-center">
                        <p className="text-gray-600 mb-4">No responses to review.</p>
                        <button
                            onClick={() => navigate('/')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-all"
                        >
                            Start New Feedback
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const handleNewFeedback = () => {
        resetFeedback();
        navigate('/');
    };

    const getAnswerForQuestion = (questionId: number) => {
        return answers.find(a => a.questionId === questionId);
    };

    const getRatingLabel = (rating: number): string => {
        const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
        return labels[rating] || '';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col">
            {/* Header */}
            <header className="w-full bg-white shadow-sm py-2 px-4">
                <img
                    src="/LogoCDCMAIN.png"
                    alt="Career Development Center - Shoolini University"
                    className="h-10 md:h-14 object-contain cursor-pointer"
                    onClick={() => navigate('/')}
                />
            </header>

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-6">
                <div className="max-w-2xl mx-auto">
                    {/* Title Card */}
                    <div className="bg-white rounded-xl shadow-lg p-5 md:p-6 mb-4">
                        <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                            Your Feedback Summary
                        </h1>
                        {userInfo && (
                            <p className="text-gray-600 text-sm">
                                Submitted by <span className="font-semibold text-gray-800">{userInfo.firstName} {userInfo.lastName}</span>
                                <span className="text-gray-400 mx-2">•</span>
                                <span className="text-gray-500">{userInfo.organizationName}</span>
                            </p>
                        )}
                    </div>

                    {/* Responses List */}
                    <div className="space-y-3">
                        {questions.map((question, index) => {
                            const answer = getAnswerForQuestion(question.id);
                            const isTextQuestion = question.type === 'text';

                            return (
                                <div
                                    key={question.id}
                                    className="bg-white rounded-xl shadow-md p-4 md:p-5 transition-all hover:shadow-lg"
                                >
                                    {/* Question Header */}
                                    <div className="flex items-start gap-3 mb-3">
                                        <span className="flex-shrink-0 w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold">
                                            {index + 1}
                                        </span>
                                        <div className="flex-1">
                                            <span className="inline-block text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded mb-1">
                                                {question.category}
                                            </span>
                                            <p className="text-gray-800 text-sm md:text-base font-medium">
                                                {question.text}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Answer Display */}
                                    <div className="ml-10">
                                        {answer ? (
                                            isTextQuestion ? (
                                                <div className="bg-gray-50 rounded-lg p-3">
                                                    <p className="text-gray-700 text-sm italic">
                                                        "{answer.textResponse || 'No response provided'}"
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-4">
                                                    {/* Star display (read-only) */}
                                                    <div className="flex gap-1">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <svg
                                                                key={star}
                                                                className={`w-5 h-5 ${star <= answer.rating ? 'text-amber-400' : 'text-gray-300'}`}
                                                                fill={star <= answer.rating ? 'currentColor' : 'none'}
                                                                stroke="currentColor"
                                                                strokeWidth={star <= answer.rating ? 0 : 1}
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                                                                />
                                                            </svg>
                                                        ))}
                                                    </div>
                                                    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${answer.rating >= 4 ? 'bg-green-100 text-green-700' :
                                                        answer.rating >= 3 ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                        }`}>
                                                        {getRatingLabel(answer.rating)}
                                                    </span>
                                                </div>
                                            )
                                        ) : (
                                            <p className="text-gray-400 text-sm italic">Not answered</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Summary Stats */}
                    <div className="bg-white rounded-xl shadow-lg p-5 mt-4">
                        <h2 className="text-lg font-semibold text-gray-800 mb-3">Summary</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                                <p className="text-2xl font-bold text-blue-700">
                                    {answers.filter(a => a.rating > 0).length}
                                </p>
                                <p className="text-xs text-blue-600">Questions Rated</p>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                                <p className="text-2xl font-bold text-green-700">
                                    {answers.filter(a => a.rating > 0).length > 0
                                        ? (answers.filter(a => a.rating > 0).reduce((sum, a) => sum + a.rating, 0) / answers.filter(a => a.rating > 0).length).toFixed(1)
                                        : '0.0'
                                    }
                                </p>
                                <p className="text-xs text-green-600">Average Rating</p>
                            </div>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-6 text-center">
                        <button
                            onClick={handleNewFeedback}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-blue-500/30"
                        >
                            Submit Another Feedback
                        </button>
                    </div>

                    {/* Footer */}
                    <p className="mt-6 text-center text-xs">
                        <span className="text-gray-500">Aditya Sharma</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="text-red-500 font-medium">Shoolini University</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ReviewResponsesPage;
