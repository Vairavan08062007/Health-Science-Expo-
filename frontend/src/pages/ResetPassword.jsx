import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import './Auth.css';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/reset-password', { token, new_password: password });
            setSuccess(true);
            setMessage('Password reset successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to reset password. Link might be expired.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="auth-wrapper">
                <div className="auth-card" style={{ textAlign: 'center' }}>
                    <h2 className="auth-title">Invalid Link</h2>
                    <p className="auth-subtitle">This password reset link is invalid or missing.</p>
                    <Link to="/login" className="auth-button" style={{ marginTop: '20px' }}>Back to Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo" style={{ background: success ? '#10b981' : '#3b82f6' }}>
                        {success ? <CheckCircle size={24} /> : <Lock size={24} />}
                    </div>
                    <h1 className="auth-title">{success ? 'All Set!' : 'Reset Password'}</h1>
                    <p className="auth-subtitle">{success ? 'Your password has been updated' : 'Enter your new secure password'}</p>
                </div>

                {!success ? (
                    <form className="auth-form" onSubmit={handleSubmit}>
                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={20} />
                                <input
                                    type="password"
                                    required
                                    className="form-input"
                                    placeholder="New Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={20} />
                                <input
                                    type="password"
                                    required
                                    className="form-input"
                                    placeholder="Confirm Password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="auth-button"
                        >
                            {loading ? 'Resetting...' : 'Set New Password'}
                        </button>
                    </form>
                ) : (
                    <div className="auth-footer">
                        <Link to="/login" className="auth-link">Proceed to Login</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;
