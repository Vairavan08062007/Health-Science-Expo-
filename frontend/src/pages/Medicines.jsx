import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Pill, Clock, CheckCircle } from 'lucide-react';

const Medicines = () => {
    const [medicines, setMedicines] = useState([]);

    useEffect(() => {
        const fetchMedicines = async () => {
            try {
                const res = await api.get('/medicines/all');
                setMedicines(res.data);
            } catch (error) {
                console.error("Failed to fetch medicines");
            }
        };
        fetchMedicines();
    }, []);

    const markTaken = async (id) => {
        // Implement mark active logic
        // For visual feedback only as backend might not have this endpoint yet from context
        const updated = medicines.map(m => m.id === id ? { ...m, status: 'taken' } : m);
        setMedicines(updated);
    };

    return (
        <div className="page-container fade-in">
            {/* Background Shapes */}
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>

            <header style={{ textAlign: 'center', marginBottom: '2rem', zIndex: 10, position: 'relative' }}>
                <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '700', background: 'linear-gradient(to right, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Medications</h1>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Track your daily prescriptions</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', zIndex: 10, position: 'relative' }}>
                {medicines.map((med) => (
                    <div key={med.id} className="glass-card glass-card-hover" style={{ borderLeft: `4px solid ${med.status === 'taken' ? '#4ade80' : '#fbbf24'}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(124, 58, 237, 0.2)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa' }}>
                                <Pill size={20} />
                            </div>
                            <span style={{
                                fontSize: '12px',
                                fontWeight: '600',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                background: med.status === 'taken' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                color: med.status === 'taken' ? '#86efac' : '#fcd34d',
                                border: `1px solid ${med.status === 'taken' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                            }}>
                                {med.status.toUpperCase()}
                            </span>
                        </div>

                        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-primary)' }}>{med.medicine_name}</h3>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                            <Clock size={16} />
                            <span>{med.time}</span>
                        </div>

                        <button
                            className={med.status === 'taken' ? "secondary-button" : "primary-button"}
                            style={{
                                width: '100%',
                            }}
                            onClick={() => markTaken(med.id)}
                            disabled={med.status === 'taken'}
                        >
                            {med.status === 'taken' ? (
                                <>
                                    <CheckCircle size={16} /> Taken
                                </>
                            ) : 'Mark as Taken'}
                        </button>
                    </div>
                ))}

                {medicines.length === 0 && (
                    <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        <p>No medicines scheduled for today.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Medicines;
