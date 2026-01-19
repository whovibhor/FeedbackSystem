import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../context/FeedbackContext';

const ThankYouPage = () => {
    const navigate = useNavigate();
    const { userInfo, resetFeedback } = useFeedback();
    const [countdown, setCountdown] = useState(15);

    useEffect(() => {
        // Auto-redirect countdown
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleNewFeedback();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleNewFeedback = () => {
        resetFeedback();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex flex-col">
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
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-sm text-center animate-slide-in">
                    {/* Success Icon */}
                    <div className="mb-5">
                        <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center animate-scale-in">
                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>

                    {/* Thank You Card */}
                    <div className="bg-white rounded-xl shadow-lg p-5 md:p-6">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                            Thank You!
                        </h1>

                        {userInfo && (
                            <p className="text-gray-600 text-sm mb-2">
                                Dear <span className="font-semibold text-gray-800">{userInfo.firstName} {userInfo.lastName}</span>,
                            </p>
                        )}

                        <p className="text-gray-600 text-sm mb-4">
                            Your feedback has been successfully submitted. We truly appreciate your valuable insights.
                        </p>

                        <div className="bg-blue-50 rounded-lg p-3 mb-4">
                            <p className="text-blue-800 text-xs">
                                Your feedback helps us continuously improve our programs and better prepare our students for the industry.
                            </p>
                        </div>

                        {/* Countdown */}
                        <div className="text-xs text-gray-500 mb-4">
                            Redirecting in <span className="font-semibold text-blue-600">{countdown}</span> seconds...
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2">
                            <button
                                onClick={handleNewFeedback}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-blue-500/30"
                            >
                                Submit Another Feedback
                            </button>

                            <button
                                onClick={() => navigate('/review')}
                                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-all duration-200 text-sm"
                            >
                                Review Your Responses
                            </button>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="mt-4 text-xs text-gray-400">
                        © 2026 Career Development Center
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ThankYouPage;
