import React, { useState } from 'react';
import api from '../api/axios';
import { Ambulance, Phone, MapPin, CheckCircle } from 'lucide-react';

const Emergency = () => {
    const [status, setStatus] = useState('idle'); // idle, requesting, active

    const triggerEmergency = async () => {
        setStatus('requesting');
        try {
            await api.post('/emergency/trigger', { location: "Unknown (GPS Not Enabled)" });
            setStatus('active');
        } catch (error) {
            console.error("Emergency trigger failed");
            setStatus('idle');
        }
    };

    return (
        <div className="page-container fade-in">
            {/* Background Shapes */}
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>

            <header style={{ textAlign: 'center', marginBottom: '2rem', zIndex: 10, position: 'relative' }}>
                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(to right, #f87171, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Emergency Center</h1>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Immediate assistance for critical situations</p>
            </header>

            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', zIndex: 10, position: 'relative' }}>
                <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.3)', boxShadow: '0 0 40px rgba(239, 68, 68, 0.1)' }}>

                    {status === 'idle' && (
                        <>
                            <div style={{
                                width: '100px',
                                height: '100px',
                                background: 'rgba(239, 68, 68, 0.2)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 30px auto',
                                animation: 'pulse 2s infinite',
                                boxShadow: '0 0 30px rgba(239, 68, 68, 0.4)'
                            }}>
                                <Ambulance size={48} color="#f87171" />
                            </div>
                            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>Do you need help?</h2>
                            <p style={{ color: '#64748b', marginBottom: '30px', lineHeight: '1.6' }}>
                                Pressing the button below will immediately notify the nearest hospital and dispatch an ambulance to your registered location.
                            </p>
                            <button
                                onClick={triggerEmergency}
                                style={{
                                    background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '20px 40px',
                                    borderRadius: '50px',
                                    fontSize: '20px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    boxShadow: '0 10px 25px rgba(239, 68, 68, 0.4)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '12px'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            >
                                <Ambulance size={28} />
                                REQUEST AMBULANCE
                            </button>
                        </>
                    )}

                    {status === 'active' && (
                        <div className="fade-in">
                            <div style={{
                                width: '80px',
                                height: '80px',
                                background: 'rgba(34, 197, 94, 0.2)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 20px auto',
                                boxShadow: '0 0 30px rgba(34, 197, 94, 0.3)'
                            }}>
                                <CheckCircle size={40} color="#4ade80" />
                            </div>
                            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#059669', marginBottom: '10px' }}>Help is on the way!</h2>
                            <p style={{ color: '#64748b' }}>Ambulance dispatched. Expected arrival: 10 mins</p>
                        </div>
                    )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.5rem', marginTop: '30px' }}>
                    <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '1.25rem' }}>
                        <div style={{ background: 'rgba(96, 165, 250, 0.2)', padding: '12px', borderRadius: '10px' }}><Phone color="#60a5fa" /></div>
                        <div style={{ textAlign: 'left' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Emergency Hotline</p>
                            <p style={{ fontWeight: '700', fontSize: '18px', margin: 0, color: 'var(--text-primary)' }}>108</p>
                        </div>
                    </div>
                    <div className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '1.25rem' }}>
                        <div style={{ background: 'rgba(96, 165, 250, 0.2)', padding: '12px', borderRadius: '10px' }}><MapPin color="#60a5fa" /></div>
                        <div style={{ textAlign: 'left' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Your Location</p>
                            <p style={{ fontWeight: '700', fontSize: '14px', margin: 0, color: 'var(--text-primary)' }}>Home (Registered)</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Emergency;
