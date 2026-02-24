import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldPlus, ArrowRight, UserPlus, Lock } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-wrapper">
            {/* Shapes Background */}
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>

            {/* Navbar */}
            <nav className="landing-nav">
                <div className="nav-logo">
                    <ShieldPlus size={28} className="logo-icon" />
                    <span>CloudCare</span>
                </div>
                <div className="nav-actions">
                    <button onClick={() => navigate('/login')} className="nav-btn-staff">
                        <Lock size={16} />
                        Staff Portal
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="hero-container">
                <div className="hero-content fade-in-up">
                    <div className="badge">
                        <span className="badge-dot"></span>
                        Next-Gen Hospital Management
                    </div>

                    <h1 className="hero-title">
                        Smart Healthcare<br />
                        <span className="text-gradient">Management System</span>
                    </h1>

                    <p className="hero-subtitle">
                        Secure, scalable, and intelligent patient management.
                        Empowering healthcare professionals with state-of-the-art cloud technology.
                    </p>

                    <div className="hero-buttons">
                        <button
                            onClick={() => navigate('/patient-dashboard')}
                            className="btn btn-primary btn-lg"
                        >
                            <UserPlus size={20} />
                            Register Patient Profile
                            <ArrowRight size={18} className="arrow-icon" />
                        </button>

                        <button
                            onClick={() => navigate('/login')}
                            className="btn btn-outline btn-lg"
                        >
                            <Lock size={20} />
                            Staff Access
                        </button>
                    </div>
                </div>

                {/* Hero Visuals */}
                <div className="hero-visual fade-in-up delay-1">
                    <div className="glass-card main-stats">
                        <div className="stat-row">
                            <div className="stat-box">
                                <h3 className="stat-value">24/7</h3>
                                <p className="stat-label">Cloud Access</p>
                            </div>
                            <div className="stat-box">
                                <h3 className="stat-value">100%</h3>
                                <p className="stat-label">Secure Data</p>
                            </div>
                            <div className="stat-box">
                                <h3 className="stat-value">0ms</h3>
                                <p className="stat-label">Latency</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LandingPage;
