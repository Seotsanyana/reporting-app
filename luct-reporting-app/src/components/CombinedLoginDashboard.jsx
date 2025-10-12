import React, { useState } from 'react';
import StudentDashboard from './StudentDashboard';
import LecturerDashboard from './LecturerDashboard';
import PrincipalLecturerDashboard from './PrincipalLecturerDashboard';
import ProgramLeaderDashboard from './ProgramLeaderDashboard';
import Footer from '../Footer.jsx';
import { authAPI } from './services/api.jsx';

const CombinedLoginDashboard = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userType, setUserType] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        userType: ''
    });
    const [errors, setErrors] = useState({});

    const handleEmailChange = (e) => {
        const email = e.target.value;
        setFormData({ ...formData, email });
        if (errors.email) {
            setErrors({ ...errors, email: '' });
        }
    };

    const handleUserTypeChange = (e) => {
        const userTypeValue = e.target.value;
        setFormData({ ...formData, userType: userTypeValue });
        if (errors.userType) {
            setErrors({ ...errors, userType: '' });
        }
    };

    const handlePasswordChange = (e) => {
        const password = e.target.value;
        setFormData({ ...formData, password });
        if (errors.password) {
            setErrors({ ...errors, password: '' });
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        console.log('Login attempt with:', formData);

        // Reset errors
        setErrors({});

        // Validation
        const newErrors = {};
        if (!formData.userType) {
            newErrors.userType = 'Please fill in all fields';
        }
        if (!formData.email) {
            newErrors.email = 'Please fill in all fields';
        } else if (!formData.email.endsWith('@luct.com')) {
            newErrors.email = 'Email must end with @luct.com';
        }
        if (!formData.password) {
            newErrors.password = 'Please fill in all fields';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            // Call server API for authentication
            const response = await authAPI.login(formData.email, formData.password, formData.userType);
            console.log('Login successful:', response);

            // Store token and user data
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));

            setCurrentUser(response.user);
            setUserType(response.user.type);
            setErrors({});
        } catch (error) {
            console.error('Login failed:', error);
            setErrors({ general: 'Login failed. Please check your credentials and try again.' });
        }
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setUserType('');
        setFormData({
            email: '',
            password: '',
            userType: ''
        });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    const renderDashboard = () => {
        switch (userType) {
            case 'student':
                return <StudentDashboard user={currentUser} onLogout={handleLogout} />;
            case 'lecturer':
                return <LecturerDashboard user={currentUser} onLogout={handleLogout} />;
            case 'principal_lecturer':
                return <PrincipalLecturerDashboard user={currentUser} onLogout={handleLogout} />;
            case 'program_leader':
                return <ProgramLeaderDashboard user={currentUser} onLogout={handleLogout} />;
            default:
                return null;
        }
    };

    return (
        <div className="combined-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {!currentUser ? (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    minHeight: '100vh',
                    width: '100%'
                }}>
                    {/* Left Panel - Blue Gradient */}
                    <div style={{
                        background: 'linear-gradient(to bottom, #007BFF, #0056B3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2rem',
                        color: 'white'
                    }}>
                        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
                            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>WELCOME TO LUCT FACULTY REPORTING APP.</h1>
                            <p style={{ fontSize: '1.2rem', marginBottom: '2rem', opacity: 0.9 }}>Centralized oversight for courses, performance, and accreditation reporting.</p>
                            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>New User?</p>
                            <p style={{ fontSize: '1rem' }}>Please authenticate to access your dashboard and manage your academic portfolio.</p>
                        </div>
                    </div>

                    {/* Right Panel - Purple Gradient with Form Card */}
                    <div style={{
                        background: 'linear-gradient(to bottom, #6F42C1, #5A1A8A)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2rem'
                    }}>
                        <div style={{
                            background: 'white',
                            padding: '2rem',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                            width: '100%',
                            maxWidth: '400px'
                        }}>
                            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#333' }}>LUCT Faculty Reporting System</h2>
                            <p style={{ textAlign: 'center', marginBottom: '2rem', color: '#666' }}>Lecturer Reporting System</p>
                            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {errors.general && <p style={{ color: '#dc3545', textAlign: 'center' }}>{errors.general}</p>}
                                <div>
                                    <label htmlFor="userType" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>User Type:</label>
                                    <select
                                        id="userType"
                                        value={formData.userType}
                                        onChange={handleUserTypeChange}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            border: errors.userType ? '1px solid #dc3545' : '1px solid #ddd',
                                            borderRadius: '4px',
                                            background: 'white'
                                        }}
                                        required
                                    >
                                        <option value="">Select User Type</option>
                                        <option value="student">Student</option>
                                        <option value="lecturer">Lecturer</option>
                                        <option value="principal_lecturer">Principal Lecturer</option>
                                        <option value="program_leader">Program Leader</option>
                                    </select>
                                    {errors.userType && <p style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.userType}</p>}
                                </div>

                                <div>
                                    <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Email:</label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleEmailChange}
                                        placeholder="Enter your email"
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            border: errors.email ? '1px solid #dc3545' : '1px solid #ddd',
                                            borderRadius: '4px',
                                            background: 'white'
                                        }}
                                        required
                                    />
                                    {errors.email && <p style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="password" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Password:</label>
                                    <input
                                        id="password"
                                        type="password"
                                        value={formData.password}
                                        onChange={handlePasswordChange}
                                        placeholder="Enter password"
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            border: errors.password ? '1px solid #dc3545' : '1px solid #ddd',
                                            borderRadius: '4px',
                                            background: 'white'
                                        }}
                                        required
                                        autoComplete="new-password"
                                    />
                                    {errors.password && <p style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.password}</p>}
                                </div>

                                <button
                                    type="submit"
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: '#007BFF',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        fontSize: '1rem',
                                        fontWeight: 'bold',
                                        cursor: 'pointer'
                                    }}
                                    onMouseOver={(e) => { e.target.style.background = '#0056B3'; }}
                                    onMouseOut={(e) => { e.target.style.background = '#007BFF'; }}
                                >
                                    Login
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ flex: 1 }}>
                    {renderDashboard()}
                </div>
            )}
            <Footer />
        </div>
    );
};

export default CombinedLoginDashboard;
