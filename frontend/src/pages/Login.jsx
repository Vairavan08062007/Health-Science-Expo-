import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import './Auth.css';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await login(email, password);
        setLoading(false);

        if (result.success) {
            const role = result.role;
            if (role === 'patient') {
                setError('Access Denied: Patients must register via the Landing Page.');
                return;
            }
            // Staff roles redirect to their respective dashboards
            if (role === 'admin') navigate('/admin-dashboard');
            else if (role === 'manager') navigate('/manager-dashboard');
            else if (role === 'nurse') navigate('/nurse-dashboard');
            else if (role === 'doctor') navigate('/doctor-dashboard');
        } else {
            setError('Invalid email or password');
        }
    };

    return (
        <div className="page-container center">
            {/* Shapes Background */}
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>

            <div className="glass-card slide-up" style={{ maxWidth: '400px' }}>
                <div className="auth-header">
                    <div className="auth-logo">
                        <Lock size={28} />
                    </div>
                    <h1 className="auth-title">Staff Login Portal</h1>
                    <p className="auth-subtitle">
                        Restricted Access for Authorized Healthcare Professionals
                    </p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <input
                                name="email"
                                type="text"
                                required
                                className="input-field auth-input-with-icon"
                                placeholder="Staff Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                name="password"
                                type="password"
                                required
                                className="input-field auth-input-with-icon"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <label className="remember-me">
                            <input type="checkbox" />
                            Remember me
                        </label>
                        <Link to="/forgot-password" className="forgot-password">Forgot Password?</Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-button"
                    >
                        {loading ? (
                            <svg className="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="2" x2="12" y2="6"></line>
                                <line x1="12" y1="18" x2="12" y2="22"></line>
                                <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                                <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                                <line x1="2" y1="12" x2="6" y2="12"></line>
                                <line x1="18" y1="12" x2="22" y2="12"></line>
                                <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                                <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                            </svg>
                        ) : (
                            <>
                                <span>Authenticate Staff</span>
                                <LogIn size={18} />
                            </>
                        )}
                    </button>
                    {/* Excluded registration link entirely for security */}
                </form>
            </div>
        </div>
    );
};

export default Login;
