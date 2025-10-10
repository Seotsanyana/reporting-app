// components/Login.js
import React, { useState, useEffect } from 'react';
import { authAPI } from './services/api';// Adjust the path as needed

const Login = ({ onLogin }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        userType: 'student'
    });
    const [emails, setEmails] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEmails = async () => {
            try {
                const data = await authAPI.fetchEmails();
                setEmails(data);
                setLoading(false);
            } catch (error) {
                console.error('Failed to fetch emails:', error);
                setLoading(false);
            }
        };
        fetchEmails();
    }, []);

    // ADD THIS FUNCTION TO YOUR LOGIN COMPONENT
    const handleRealLogin = async (e) => {
        e.preventDefault();
        console.log('Login attempt with:', formData);

        try {
            const response = await authAPI.login(formData.email, formData.password, formData.userType);
            console.log('Login response:', response);

            // Store token and user data
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));

            onLogin(response.user);
        } catch (error) {
            console.error('Login failed:', error);
            alert('Login failed. Please check your credentials and try again.');
        }
    };

    return (
        <div className="login-container">
            <div className="login-form">
                <h2>LUCT Faculty Reporting System</h2>
                <form onSubmit={handleRealLogin}>
                    <div className="form-group">
                        <label htmlFor="userType">User Type:</label>
                        <select
                            id="userType"
                            value={formData.userType}
                            onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                        >
                            <option value="student">Student</option>
                            <option value="lecturer">Lecturer</option>
                            <option value="principal_lecturer">Principal Lecturer</option>
                            <option value="program_leader">Program Leader</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email:</label>
                        {loading ? (
                            <p>Loading emails...</p>
                        ) : (
                            <select
                                id="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            >
                                <option value="" disabled>Select your email</option>
                                {emails.map((user, index) => (
                                    <option key={index} value={user.email}>
                                        {user.email} ({user.user_type})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password:</label>
                        <input
                            id="password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary">Login</button>
                </form>
            </div>
        </div>
    );
};

export default Login;
