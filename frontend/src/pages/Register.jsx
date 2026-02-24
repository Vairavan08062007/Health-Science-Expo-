import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, Activity, Droplet, Briefcase } from 'lucide-react';
import './Auth.css';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        age: '',
        blood_group: '',
        phone_number: '',
        abha_id: '',
        role: 'patient'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(formData);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed. Email/ABHA ID might be taken.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card" style={{ maxWidth: '500px' }}>
                <div className="auth-header">
                    <div className="auth-logo" style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)' }}>
                        <UserPlus size={28} />
                    </div>
                    <h2 className="auth-title">Create Patient Account</h2>
                    <p className="auth-subtitle">Join us today</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-row">
                        <div className="form-group">
                            <div className="input-wrapper">
                                <User className="input-icon" size={20} />
                                <input
                                    name="first_name"
                                    type="text"
                                    required
                                    className="form-input"
                                    placeholder="First Name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <div className="input-wrapper">
                                <User className="input-icon" size={20} />
                                <input
                                    name="last_name"
                                    type="text"
                                    className="form-input"
                                    placeholder="Last Name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={20} />
                            <input
                                name="email"
                                type="email"
                                required
                                className="form-input"
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <div className="input-wrapper">
                                <Activity className="input-icon" size={20} />
                                <input
                                    name="phone_number"
                                    type="text"
                                    required
                                    className="form-input"
                                    placeholder="Phone Number"
                                    value={formData.phone_number}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <div className="input-wrapper">
                                <Activity className="input-icon" size={20} />
                                <input
                                    name="abha_id"
                                    type="text"
                                    className="form-input"
                                    placeholder="ABHA ID (Optional)"
                                    value={formData.abha_id}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={20} />
                            <input
                                name="password"
                                type="password"
                                required
                                className="form-input"
                                placeholder="Password"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <div className="input-wrapper">
                                <Activity className="input-icon" size={20} />
                                <input
                                    name="age"
                                    type="number"
                                    className="form-input"
                                    placeholder="Age"
                                    value={formData.age}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <div className="input-wrapper">
                                <Droplet className="input-icon" size={20} />
                                <input
                                    name="blood_group"
                                    type="text"
                                    className="form-input"
                                    placeholder="Blood"
                                    value={formData.blood_group}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="auth-button"
                        style={{ background: 'linear-gradient(to right, #7c3aed, #db2777)' }}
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
                                <span>Create Account</span>
                                <UserPlus size={18} />
                            </>
                        )}
                    </button>

                    <div className="auth-footer">
                        Already have an account?
                        <Link to="/login" className="auth-link">
                            Sign In
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
