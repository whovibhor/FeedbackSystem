import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFeedback } from '../context/FeedbackContext';
import type { UserInfo } from '../types';

const countryCodes = [
    { code: '+91', country: 'IN', flag: '🇮🇳' },
    { code: '+1', country: 'US', flag: '🇺🇸' },
    { code: '+44', country: 'UK', flag: '🇬🇧' },
    { code: '+61', country: 'AU', flag: '🇦🇺' },
    { code: '+49', country: 'DE', flag: '🇩🇪' },
    { code: '+33', country: 'FR', flag: '🇫🇷' },
    { code: '+81', country: 'JP', flag: '🇯🇵' },
    { code: '+86', country: 'CN', flag: '🇨🇳' },
    { code: '+971', country: 'AE', flag: '🇦🇪' },
    { code: '+65', country: 'SG', flag: '🇸🇬' },
    { code: '+60', country: 'MY', flag: '🇲🇾' },
    { code: '+977', country: 'NP', flag: '🇳🇵' },
];

const designations = [
    // C-Level & Executive
    'Chief Executive Officer (CEO)',
    'Chief Human Resources Officer (CHRO)',
    'Chief Operating Officer (COO)',
    'Chief Technology Officer (CTO)',
    'Managing Director',
    'Vice President - HR',
    'Vice President - Operations',
    // Director Level
    'Director - Human Resources',
    'Director - Talent Acquisition',
    'Director - Campus Relations',
    'Director - Engineering',
    'Director - Operations',
    // Senior Management
    'Senior HR Manager',
    'HR Manager',
    'Senior Talent Acquisition Manager',
    'Talent Acquisition Manager',
    'Campus Recruitment Manager',
    'Senior Technical Manager',
    'Technical Manager',
    'Project Manager',
    'Senior Project Manager',
    // HR Roles
    'HR Business Partner',
    'Senior HR Executive',
    'HR Executive',
    'Talent Acquisition Lead',
    'Senior Recruiter',
    'Technical Recruiter',
    'Campus Recruiter',
    'Recruitment Specialist',
    'HR Coordinator',
    // Technical Roles
    'Engineering Manager',
    'Senior Software Engineer',
    'Software Engineer',
    'Team Lead',
    'Tech Lead',
    // Other
    'Training Manager',
    'L&D Manager',
    'Placement Coordinator',
    'Corporate Relations Manager',
    'University Relations Manager',
    'Other',
];

const UserInfoPage = () => {
    const navigate = useNavigate();
    const { setUserInfo } = useFeedback();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [loginError, setLoginError] = useState('');

    const [formData, setFormData] = useState<UserInfo>({
        firstName: '',
        lastName: '',
        age: '',
        companyName: '',
        email: '',
        designation: '',
        countryCode: '+91',
        phoneNumber: ''
    });
    const [errors, setErrors] = useState<Partial<Record<keyof UserInfo, string>>>({});

    const validateEmail = (email: string): boolean => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const validatePhone = (phone: string): boolean => {
        const digitsOnly = phone.replace(/\D/g, '');
        return digitsOnly.length >= 6 && digitsOnly.length <= 15;
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<Record<keyof UserInfo, string>> = {};

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        } else if (formData.firstName.length > 50) {
            newErrors.firstName = 'Name too long (max 50 chars)';
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        } else if (formData.lastName.length > 50) {
            newErrors.lastName = 'Name too long (max 50 chars)';
        }
        if (!formData.age.trim()) {
            newErrors.age = 'Age is required';
        } else if (isNaN(Number(formData.age)) || Number(formData.age) < 18 || Number(formData.age) > 100) {
            newErrors.age = 'Enter valid age (18-100)';
        }
        if (!formData.companyName.trim()) {
            newErrors.companyName = 'Company name is required';
        } else if (formData.companyName.length > 100) {
            newErrors.companyName = 'Company name too long';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!validateEmail(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        } else if (formData.email.length > 100) {
            newErrors.email = 'Email too long';
        }
        if (!formData.designation.trim()) {
            newErrors.designation = 'Designation is required';
        } else if (formData.designation.length > 100) {
            newErrors.designation = 'Designation too long';
        }
        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required';
        } else if (!validatePhone(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Enter valid phone number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            // Trim all values before submitting
            const sanitizedData: UserInfo = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                age: formData.age.trim(),
                companyName: formData.companyName.trim(),
                email: formData.email.trim().toLowerCase(),
                designation: formData.designation.trim(),
                countryCode: formData.countryCode,
                phoneNumber: formData.phoneNumber.trim()
            };
            setUserInfo(sanitizedData);
            navigate('/feedback');
        }
    };

    const handleChange = (field: keyof UserInfo, value: string) => {
        // Limit input length on the fly
        const maxLengths: Partial<Record<keyof UserInfo, number>> = {
            firstName: 50,
            lastName: 50,
            age: 3,
            companyName: 100,
            email: 100,
            designation: 100,
            phoneNumber: 15
        };
        const maxLen = maxLengths[field] || 100;
        const limitedValue = value.slice(0, maxLen);

        setFormData(prev => ({ ...prev, [field]: limitedValue }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const [loginAttempts, setLoginAttempts] = useState(0);
    const [loginLocked, setLoginLocked] = useState(false);

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();

        if (loginLocked) {
            setLoginError('Too many attempts. Please wait.');
            return;
        }

        if (loginData.username === 'admin' && loginData.password === 'password') {
            setLoginAttempts(0);
            navigate('/analytics');
        } else {
            const attempts = loginAttempts + 1;
            setLoginAttempts(attempts);
            if (attempts >= 5) {
                setLoginLocked(true);
                setLoginError('Too many failed attempts. Try again in 30 seconds.');
                setTimeout(() => {
                    setLoginLocked(false);
                    setLoginAttempts(0);
                }, 30000);
            } else {
                setLoginError(`Invalid credentials (${5 - attempts} attempts remaining)`);
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header */}
            <header className="w-full bg-white shadow-sm py-2 px-4 flex items-center justify-between">
                <img
                    src="/LogoCDCMAIN.png"
                    alt="Career Development Center - Shoolini University"
                    className="h-10 md:h-14 object-contain"
                />
                <button
                    onClick={() => setShowLoginModal(true)}
                    className="px-4 py-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                    Login
                </button>
            </header>

            {/* Main Content - Two Panel Layout */}
            <div className="flex-1 flex flex-col lg:flex-row">
                {/* Left Panel - Welcome Message with Background Image (Desktop only) */}
                <div
                    className="hidden lg:flex lg:w-1/2 items-center justify-center relative"
                    style={{
                        backgroundImage: 'url("/backgrounf.jpg")',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    {/* Blue Gradient Overlay */}
                    <div className="absolute inset-0 bg-blue-900/70"></div>

                    <div className="max-w-lg text-left relative z-10 pl-12 pr-8 py-8">
                        <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight drop-shadow-lg">
                            Welcome To
                        </h1>
                        <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-red-400 leading-tight mb-4 drop-shadow-lg">
                            Shoolini University
                        </h1>
                        <p className="text-blue-100 text-lg mb-2 drop-shadow-md">
                            The Best Private University in India
                        </p>
                        <p className="text-blue-200/80 text-sm leading-relaxed max-w-md">
                            Ranked among India's top universities, Shoolini is a research-driven institution
                            committed to nurturing future-ready talent through innovative learning and
                            strong industry partnerships.
                        </p>
                        <div className="mt-6">
                            <div className="flex items-center gap-2 text-blue-200 text-sm">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Share your valuable feedback</span>
                            </div>
                            <div className="flex items-center gap-2 text-blue-200 text-sm mt-1.5">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Help us improve our students</span>
                            </div>
                            <div className="flex items-center gap-2 text-blue-200 text-sm mt-1.5">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Build stronger industry connections</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Form */}
                <div
                    className="lg:w-1/2 flex items-center justify-center p-4 lg:p-8 lg:bg-slate-50 relative"
                    style={{
                        backgroundImage: window.innerWidth < 1024 ? 'url("/backgrounf.jpg")' : 'none',
                    }}
                >
                    {/* Mobile background overlay */}
                    <div
                        className="absolute inset-0 lg:hidden"
                        style={{
                            backgroundImage: 'url("/backgrounf.jpg")',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    >
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
                    </div>

                    <div className="w-full max-w-md animate-slide-in relative z-10">
                        {/* Mobile Welcome Text */}
                        <div className="lg:hidden text-center mb-4">
                            <h1 className="text-xl font-bold text-gray-800">
                                Welcome to <span className="text-red-600">Shoolini University</span>
                            </h1>
                            <p className="text-gray-600 text-xs mt-0.5">The Best Private University in India</p>
                        </div>

                        {/* Form Card */}
                        <div className="bg-white rounded-xl p-5 shadow-md">
                            <div className="mb-4">
                                <h2 className="text-xl font-semibold text-gray-800">Employer Details</h2>
                                <p className="text-gray-500 text-sm">Please fill in your information</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-3">
                                {/* Name Row */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            First Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.firstName}
                                            onChange={(e) => handleChange('firstName', e.target.value)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.firstName ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="John"
                                        />
                                        {errors.firstName && <p className="mt-0.5 text-xs text-red-500">{errors.firstName}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Last Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.lastName}
                                            onChange={(e) => handleChange('lastName', e.target.value)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.lastName ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="Doe"
                                        />
                                        {errors.lastName && <p className="mt-0.5 text-xs text-red-500">{errors.lastName}</p>}
                                    </div>
                                </div>

                                {/* Age and Designation Row */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Age <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.age}
                                            onChange={(e) => handleChange('age', e.target.value)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.age ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="30"
                                            min="18"
                                            max="100"
                                        />
                                        {errors.age && <p className="mt-0.5 text-xs text-red-500">{errors.age}</p>}
                                    </div>
                                    <div className="col-span-2 relative">
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Designation <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.designation}
                                            onChange={(e) => handleChange('designation', e.target.value)}
                                            list="designation-options"
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.designation ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="Select or type designation"
                                        />
                                        <datalist id="designation-options">
                                            {designations.map((d) => (
                                                <option key={d} value={d} />
                                            ))}
                                        </datalist>
                                        {errors.designation && <p className="mt-0.5 text-xs text-red-500">{errors.designation}</p>}
                                    </div>
                                </div>

                                {/* Company and Email Row */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Company <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.companyName}
                                            onChange={(e) => handleChange('companyName', e.target.value)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.companyName ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="Acme Corporation"
                                        />
                                        {errors.companyName && <p className="mt-0.5 text-xs text-red-500">{errors.companyName}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">
                                            Email <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => handleChange('email', e.target.value)}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.email ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="john@company.com"
                                        />
                                        {errors.email && <p className="mt-0.5 text-xs text-red-500">{errors.email}</p>}
                                    </div>
                                </div>

                                {/* Phone with Country Code */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">
                                        Phone <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <select
                                            value={formData.countryCode}
                                            onChange={(e) => handleChange('countryCode', e.target.value)}
                                            className="px-2 py-2 text-sm border border-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                                        >
                                            {countryCodes.map((c) => (
                                                <option key={c.code} value={c.code}>
                                                    {c.flag} {c.code}
                                                </option>
                                            ))}
                                        </select>
                                        <input
                                            type="tel"
                                            value={formData.phoneNumber}
                                            onChange={(e) => handleChange('phoneNumber', e.target.value)}
                                            className={`flex-1 px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.phoneNumber ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
                                            placeholder="9876543210"
                                        />
                                    </div>
                                    {errors.phoneNumber && <p className="mt-0.5 text-xs text-red-500">{errors.phoneNumber}</p>}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-all mt-3"
                                >
                                    Continue to Feedback →
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Login Modal */}
            {showLoginModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-sm animate-scale-in">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">Admin Login</h3>
                            <button
                                onClick={() => {
                                    setShowLoginModal(false);
                                    setLoginError('');
                                    setLoginData({ username: '', password: '' });
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Username</label>
                                <input
                                    type="text"
                                    value={loginData.username}
                                    onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter username"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={loginData.password}
                                    onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter password"
                                />
                            </div>
                            {loginError && (
                                <p className="text-xs text-red-500">{loginError}</p>
                            )}
                            <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-all"
                            >
                                Login
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserInfoPage;
