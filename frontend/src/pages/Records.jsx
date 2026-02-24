import React from 'react';
import { FileText, Download, Eye } from 'lucide-react';

const Records = () => {
    // Mock records for UI since backend might be empty
    const records = [
        { id: 1, type: 'Lab Report', date: '2023-10-15', doctor: 'Dr. Smith' },
        { id: 2, type: 'Prescription', date: '2023-11-02', doctor: 'Dr. Jane' },
    ];

    return (
        <div className="page-container fade-in">
            {/* Background Shapes */}
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>

            <header style={{ textAlign: 'center', marginBottom: '2rem', zIndex: 10, position: 'relative' }}>
                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '700', background: 'linear-gradient(to right, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Medical Records</h1>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Access your history and reports</p>
            </header>

            <div className="glass-card slide-up" style={{ padding: '0', maxWidth: '1000px', margin: '0 auto', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'rgba(0,0,0,0.2)' }}>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                            <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</th>
                            <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Doctor</th>
                            <th style={{ textAlign: 'right', padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((rec) => (
                            <tr key={rec.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                                <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{rec.date}</td>
                                <td style={{ padding: '1rem 1.5rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-primary)' }}>
                                    <FileText size={16} color="#60a5fa" />
                                    {rec.type}
                                </td>
                                <td style={{ padding: '1rem 1.5rem', color: 'var(--text-primary)' }}>{rec.doctor}</td>
                                <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                        <button className="secondary-button" style={{ padding: '0.4rem', width: 'auto' }}><Eye size={18} color="var(--text-secondary)" /></button>
                                        <button className="primary-button" style={{ padding: '0.4rem', width: 'auto' }}><Download size={18} color="#fff" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {records.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No records found.</div>
                )}
            </div>
        </div>
    );
};

export default Records;
