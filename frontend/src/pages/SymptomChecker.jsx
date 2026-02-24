import React, { useState } from 'react';
import api from '../api/axios';
import { Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const SymptomChecker = () => {
    const [symptoms, setSymptoms] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const checkSymptoms = async () => {
        if (!symptoms.trim()) return;
        setLoading(true);
        try {
            const res = await api.post('/triage/check', { symptoms });
            setResult(res.data);
        } catch (error) {
            console.error("Error checking symptoms");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container fade-in">
            {/* Background Shapes */}
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>

            <header style={{ textAlign: 'center', marginBottom: '2rem', zIndex: 10, position: 'relative' }}>
                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(to right, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Symptom Checker</h1>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Describe your symptoms for an AI-powered assessment</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', zIndex: 10, position: 'relative', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
                <div className="glass-card slide-up">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '20px', color: 'var(--text-primary)' }}>Describe Symptoms</h2>
                    <textarea
                        className="input-field"
                        rows="6"
                        placeholder="E.g., I have a high fever, dry cough, and headache since yesterday..."
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        style={{ resize: 'none', marginBottom: '20px', fontFamily: 'inherit' }}
                    />
                    <button
                        className="primary-button"
                        onClick={checkSymptoms}
                        disabled={loading}
                        style={{ width: '100%' }}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Symptoms'}
                    </button>
                </div>

                <div>
                    {result ? (
                        <div className="glass-card fade-in" style={{ borderTop: `4px solid ${result.risk_level === 'HIGH' ? '#f87171' : result.risk_level === 'MEDIUM' ? '#fbbf24' : '#4ade80'}` }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '20px 0' }}>
                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '50%',
                                    background: result.risk_level === 'HIGH' ? 'rgba(239, 68, 68, 0.2)' : result.risk_level === 'MEDIUM' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                                    color: result.risk_level === 'HIGH' ? '#f87171' : result.risk_level === 'MEDIUM' ? '#fbbf24' : '#4ade80',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '16px'
                                }}>
                                    {result.risk_level === 'HIGH' ? <AlertTriangle size={32} /> : <CheckCircle size={32} />}
                                </div>
                                <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>{result.risk_level} RISK</h2>
                                <p style={{ color: 'var(--text-secondary)' }}>Confidence Score: {result.risk_score}/100</p>
                            </div>

                            <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px' }}>Recommendation</h3>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                    {result.risk_level === 'HIGH'
                                        ? "Please seek immediate medical attention. We are notifying nearby emergency services."
                                        : result.risk_level === 'MEDIUM'
                                            ? "Consult a doctor soon. Monitor your symptoms closely."
                                            : "Rest and hydration recommended. Keep tracking your vitals."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="glass-card slide-up" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexDirection: 'column', minHeight: '300px' }}>
                            <Activity size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                            <p>Analysis results will appear here</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SymptomChecker;
