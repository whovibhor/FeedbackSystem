import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { calculateStats, clearAllData, getFeedbackSessions, getQuestions, addQuestion, updateQuestion, deleteQuestion, resetToDefaultQuestions } from '../utils/storage';
import type { FeedbackStats } from '../types';
import type { Question } from '../data/questions';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const AnalyticsPage = () => {
    const [stats, setStats] = useState<FeedbackStats | null>(null);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [activeTab, setActiveTab] = useState<'analytics' | 'questions'>('analytics');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newQuestion, setNewQuestion] = useState({ text: '', category: '', type: 'rating' as 'rating' | 'text' });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

    useEffect(() => {
        loadStats();
        loadQuestions();
    }, []);

    const loadStats = () => {
        const data = calculateStats();
        setStats(data);
    };

    const loadQuestions = () => {
        setQuestions(getQuestions());
    };

    const handleClearData = () => {
        clearAllData();
        loadStats();
        setShowClearConfirm(false);
    };

    const handleAddQuestion = () => {
        if (newQuestion.text.trim() && newQuestion.category.trim()) {
            addQuestion({ text: newQuestion.text, category: newQuestion.category, type: newQuestion.type });
            setNewQuestion({ text: '', category: '', type: 'rating' });
            setShowAddModal(false);
            loadQuestions();
            loadStats();
        }
    };

    const handleUpdateQuestion = () => {
        if (editingQuestion && editingQuestion.text.trim() && editingQuestion.category.trim()) {
            updateQuestion(editingQuestion.id, { text: editingQuestion.text, category: editingQuestion.category, type: editingQuestion.type });
            setEditingQuestion(null);
            loadQuestions();
            loadStats();
        }
    };

    const handleDeleteQuestion = (id: number) => {
        deleteQuestion(id);
        setShowDeleteConfirm(null);
        loadQuestions();
        loadStats();
    };

    const handleResetQuestions = () => {
        resetToDefaultQuestions();
        loadQuestions();
        loadStats();
    };

    if (!stats) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const categoryData = stats.averageRatingByQuestion.map(q => ({
        name: q.category,
        average: q.average,
        responses: q.count
    }));

    const ratingDistribution = [
        { name: 'Excellent (5)', value: 0, color: '#10B981' },
        { name: 'Very Good (4)', value: 0, color: '#3B82F6' },
        { name: 'Good (3)', value: 0, color: '#F59E0B' },
        { name: 'Fair (2)', value: 0, color: '#F97316' },
        { name: 'Poor (1)', value: 0, color: '#EF4444' }
    ];

    // Calculate rating distribution from all sessions
    const sessions = getFeedbackSessions();
    sessions.forEach(session => {
        session.answers.forEach(answer => {
            if (answer.rating >= 1 && answer.rating <= 5) {
                ratingDistribution[5 - answer.rating].value++;
            }
        });
    });

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header with Logo */}
            <header className="w-full bg-white shadow-sm py-3 px-4 flex items-center justify-between">
                <img
                    src="/newlogo.png"
                    alt="Shoolini University"
                    className="h-12 md:h-16 object-contain"
                />
                <div className="flex gap-2">
                    <Link
                        to="/"
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                        New Feedback
                    </Link>
                </div>
            </header>

            {/* Tabs */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4">
                    <nav className="flex gap-6">
                        <button
                            onClick={() => setActiveTab('analytics')}
                            className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'analytics'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Analytics Dashboard
                        </button>
                        <button
                            onClick={() => setActiveTab('questions')}
                            className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'questions'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Manage Questions
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-6">
                <div className="max-w-7xl mx-auto">

                    {/* Questions Management Tab */}
                    {activeTab === 'questions' && (
                        <div>
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">Manage Questions</h1>
                                    <p className="text-gray-600 text-sm mt-1">Add, edit, or remove feedback questions</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleResetQuestions}
                                        className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        Reset to Default
                                    </button>
                                    <button
                                        onClick={() => setShowAddModal(true)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        Add Question
                                    </button>
                                </div>
                            </div>

                            {/* Questions List */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                {questions.length === 0 ? (
                                    <div className="p-12 text-center">
                                        <p className="text-gray-500">No questions yet. Add your first question!</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {questions.map((q, index) => (
                                            <div key={q.id} className="p-4 hover:bg-gray-50 transition-colors">
                                                {editingQuestion?.id === q.id ? (
                                                    <div className="space-y-3">
                                                        <input
                                                            type="text"
                                                            value={editingQuestion.text}
                                                            onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                                                            placeholder="Question text"
                                                        />
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={editingQuestion.category}
                                                                onChange={(e) => setEditingQuestion({ ...editingQuestion, category: e.target.value })}
                                                                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                                                                placeholder="Category"
                                                            />
                                                            <button
                                                                onClick={handleUpdateQuestion}
                                                                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                onClick={() => setEditingQuestion(null)}
                                                                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-xs text-gray-400 font-medium">Q{index + 1}</span>
                                                                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">
                                                                    {q.category}
                                                                </span>
                                                                <span className={`px-2 py-0.5 text-xs rounded-full ${q.type === 'text' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                                                                    {q.type === 'text' ? 'Text' : 'Rating'}
                                                                </span>
                                                            </div>
                                                            <p className="text-gray-800 text-sm">{q.text}</p>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() => setEditingQuestion(q)}
                                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                                title="Edit"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={() => setShowDeleteConfirm(q.id)}
                                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                title="Delete"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Analytics Tab */}
                    {activeTab === 'analytics' && (
                        <>
                            {/* Title */}
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                                    <p className="text-gray-600 text-sm mt-1">Feedback insights and statistics</p>
                                </div>
                                <button
                                    onClick={() => setShowClearConfirm(true)}
                                    className="px-3 py-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
                                >
                                    Clear Data
                                </button>
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
                                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Total Responses</p>
                                            <p className="text-3xl font-bold text-gray-900">{stats.totalResponses}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Overall Average</p>
                                            <p className="text-3xl font-bold text-gray-900">{stats.overallAverage.toFixed(2)}</p>
                                            <p className="text-sm text-gray-400">out of 5.0</p>
                                        </div>
                                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">Questions</p>
                                            <p className="text-3xl font-bold text-gray-900">{stats.averageRatingByQuestion.length}</p>
                                            <p className="text-sm text-gray-400">in survey</p>
                                        </div>
                                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {stats.totalResponses === 0 ? (
                                <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
                                    <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Yet</h3>
                                    <p className="text-gray-500 mb-6">Start collecting feedback to see analytics here.</p>
                                    <Link
                                        to="/"
                                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                    >
                                        Start First Feedback
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Average Rating by Category */}
                                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Average Rating by Category</h3>
                                        <div className="h-80">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={categoryData} layout="vertical" margin={{ left: 20, right: 20 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                    <XAxis type="number" domain={[0, 5]} tickCount={6} />
                                                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                                        formatter={(value) => [Number(value).toFixed(2), 'Average']}
                                                    />
                                                    <Bar dataKey="average" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Rating Distribution */}
                                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating Distribution</h3>
                                        <div className="h-80">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={ratingDistribution.filter(d => d.value > 0)}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={60}
                                                        outerRadius={100}
                                                        paddingAngle={2}
                                                        dataKey="value"
                                                    >
                                                        {ratingDistribution.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="flex flex-wrap justify-center gap-3 mt-4">
                                            {ratingDistribution.map((item, index) => (
                                                <div key={index} className="flex items-center gap-1.5">
                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                    <span className="text-xs text-gray-600">{item.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Responses Over Time */}
                                    {stats.responsesByDate.length > 0 && (
                                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 lg:col-span-2">
                                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Responses Over Time</h3>
                                            <div className="h-64">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart data={stats.responsesByDate} margin={{ left: 0, right: 20 }}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                                        <XAxis
                                                            dataKey="date"
                                                            tick={{ fontSize: 12 }}
                                                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        />
                                                        <YAxis allowDecimals={false} />
                                                        <Tooltip
                                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                                            labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                                        />
                                                        <Line
                                                            type="monotone"
                                                            dataKey="count"
                                                            stroke="#3B82F6"
                                                            strokeWidth={2}
                                                            dot={{ fill: '#3B82F6', strokeWidth: 2 }}
                                                            activeDot={{ r: 6 }}
                                                        />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    {/* Detailed Question Stats */}
                                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 lg:col-span-2">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Question Statistics</h3>
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-gray-100">
                                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Question</th>
                                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Category</th>
                                                        <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">Responses</th>
                                                        <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">Average</th>
                                                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Rating</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {stats.averageRatingByQuestion.map((q, index) => (
                                                        <tr key={q.questionId} className="border-b border-gray-50 hover:bg-gray-50">
                                                            <td className="py-3 px-4 text-sm text-gray-700 max-w-xs truncate">{q.questionText}</td>
                                                            <td className="py-3 px-4">
                                                                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                                                    {q.category}
                                                                </span>
                                                            </td>
                                                            <td className="py-3 px-4 text-center text-sm text-gray-600">{q.count}</td>
                                                            <td className="py-3 px-4 text-center text-sm font-semibold text-gray-900">{q.average.toFixed(2)}</td>
                                                            <td className="py-3 px-4">
                                                                <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full rounded-full transition-all"
                                                                        style={{
                                                                            width: `${(q.average / 5) * 100}%`,
                                                                            backgroundColor: COLORS[index % COLORS.length]
                                                                        }}
                                                                    />
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Clear Data Confirmation Modal */}
                            {showClearConfirm && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-scale-in">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Clear All Data?</h3>
                                        <p className="text-gray-600 mb-6">This will permanently delete all feedback responses. This action cannot be undone.</p>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => setShowClearConfirm(false)}
                                                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleClearData}
                                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                                            >
                                                Clear All
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Add Question Modal */}
                    {showAddModal && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                            <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full animate-scale-in">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Question</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
                                        <textarea
                                            value={newQuestion.text}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                                            rows={3}
                                            placeholder="Enter your question here..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                        <input
                                            type="text"
                                            value={newQuestion.category}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                                            placeholder="e.g., Communication, Technical Skills"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Question Type</label>
                                        <select
                                            value={newQuestion.type}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value as 'rating' | 'text' })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                                        >
                                            <option value="rating">Star Rating (1-5)</option>
                                            <option value="text">Text Response</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => {
                                            setShowAddModal(false);
                                            setNewQuestion({ text: '', category: '', type: 'rating' });
                                        }}
                                        className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleAddQuestion}
                                        disabled={!newQuestion.text.trim() || !newQuestion.category.trim()}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Add Question
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Delete Question Confirmation Modal */}
                    {showDeleteConfirm !== null && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                            <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-scale-in">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Question?</h3>
                                <p className="text-gray-600 mb-6">This will remove the question from the survey. Existing responses will be kept.</p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowDeleteConfirm(null)}
                                        className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handleDeleteQuestion(showDeleteConfirm)}
                                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
