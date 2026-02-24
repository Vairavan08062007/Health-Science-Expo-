import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import './Auth.css';

const ForgotPassword = () => {
    const [identifier, setIdentifier] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { identifier });
            setMessage('If an account exists, a reset link has been sent to your email/phone.');
        } catch (err) {
            setMessage('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo" style={{ background: '#3b82f6' }}>
                        <Mail size={24} />
                    </div>
                    <h1 className="auth-title">Forgot Password?</h1>
                    <p className="auth-subtitle">Enter your email or phone to reset</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {message && (
                        <div className="error-message" style={{ background: '#ecfdf5', color: '#047857', borderColor: '#d1fae5' }}>
                            {message}
                        </div>
                    )}

                    <div className="form-group">
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <input
                                type="text"
                                required
                                className="form-input"
                                placeholder="Email or Phone Number"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="auth-button"
                    >
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>

                    <div className="auth-footer">
                        <Link to="/login" className="auth-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <ArrowLeft size={16} /> Back to Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPassword;
