import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FeedbackProvider } from './context/FeedbackContext';
import UserInfoPage from './pages/UserInfoPage';
import FeedbackPage from './pages/FeedbackPage';
import ThankYouPage from './pages/ThankYouPage';
import ReviewResponsesPage from './pages/ReviewResponsesPage';
import AnalyticsPage from './pages/AnalyticsPage';

function App() {
  return (
    <FeedbackProvider>
      <Router>
        <Routes>
          <Route path="/" element={<UserInfoPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/thankyou" element={<ThankYouPage />} />
          <Route path="/review" element={<ReviewResponsesPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
        {/* Fixed Badge - Bottom Right */}
        <div className="fixed bottom-4 right-4 z-50">
          <img
            src="/image.png"
            alt="Great Place to Work Certified"
            className="h-16 md:h-20 w-auto drop-shadow-md"
          />
        </div>
      </Router>
    </FeedbackProvider>
  );
}

export default App;
