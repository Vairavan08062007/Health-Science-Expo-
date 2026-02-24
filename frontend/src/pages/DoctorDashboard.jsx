import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './DoctorDashboard.css';
import '../styles/DashboardLayout.css';

// Simple Alert Component to replace toast
const Alert = ({ message, type, onClose }) => {
    if (!message) return null;
    const color = type === 'error' ? 'var(--danger)' : 'var(--success)';
    return (
        <div style={{
            position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
            background: 'var(--bg-dark)', border: `1px solid ${color}`,
            padding: '1rem', borderRadius: '8px', color: 'white',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)', display: 'flex', gap: '1rem', alignItems: 'center'
        }}>
            <span>{message}</span>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>✖</button>
        </div>
    );
};

function Header({ doctor, today }) {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () => { logout(); navigate('/login'); };
    return (
        <header className="doctor-header">
            <div className="doctor-profile">
                <div className="doctor-avatar">
                    {doctor?.full_name?.[0] || doctor?.name?.[0] || 'D'}
                </div>
                <div className="doctor-info">
                    <h3 style={{ color: 'white', fontWeight: 'bold' }}>{doctor?.full_name || doctor?.name || doctor?.email || 'Doctor'}</h3>
                    <p style={{ color: 'rgba(6, 182, 212, 0.6)' }}>{doctor?.role || 'Medical Professional'}</p>
                </div>
            </div>
            <div className="doctor-actions">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem' }}>
                    <span>📅</span>
                    <span>Today: {today}</span>
                </div>
                <button onClick={handleLogout} className="logout-btn">
                    Logout
                </button>
            </div>
        </header>
    );
}

function EmergencyBanner({ patientName }) {
    return (
        <div className="emergency-banner mb-3 slide-up">
            <span style={{ fontSize: '1.5rem' }}>🔴</span>
            <div>
                <h4>EMERGENCY PATIENT — HIGH RISK</h4>
                <p>{patientName} requires immediate attention.</p>
            </div>
        </div>
    );
}

function PatientCard({ patient }) {
    const fields = [
        { label: 'Age', value: patient.age ? `${patient.age} yrs` : '—' },
        { label: 'Blood Group', value: patient.blood_group || '—' },
        { label: 'ABHA ID', value: patient.abha_id || '—' },
        { label: 'Allergies', value: patient.allergies || 'None' },
        { label: 'Chronic Conditions', value: patient.chronic_conditions || 'None' },
        { label: 'Current Medicines', value: patient.current_medicines || 'None' },
        { label: 'Emergency Phone', value: patient.emergency_phone || '—' }
    ];
    return (
        <div className="patient-content slide-up" style={{ padding: '40px', background: 'linear-gradient(to right, rgba(59, 130, 246, 0.1), rgba(6, 182, 212, 0.1))', borderColor: 'rgba(6, 182, 212, 0.2)' }}>
            <div className="patient-content-inner">
                <div className="flex-row mb-3" style={{ marginBottom: '24px' }}>
                    <div className="doctor-avatar" style={{ background: 'rgba(6, 182, 212, 0.2)', color: '#67e8f9', width: '64px', height: '64px', fontSize: '2rem', borderRadius: '16px' }}>
                        {patient.name[0]}
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <h2 style={{ margin: 0, color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>{patient.name}</h2>
                        <span className={`patient-badge badge-${(patient.risk_level || 'low').toLowerCase()}`} style={{ marginTop: '8px', display: 'inline-block' }}>
                            {patient.risk_level || 'Low'} Risk
                        </span>
                    </div>
                </div>
                <div className="grid-4" style={{ textAlign: 'left' }}>
                    {fields.map(f => (
                        <div key={f.label} className="info-item" style={{ padding: '16px', background: 'rgba(255,255,255,0.03)' }}>
                            <label style={{ fontSize: '0.85rem' }}>{f.label}</label>
                            <span style={{ fontSize: '1.1rem' }}>{f.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function SuggestionSection({ patientId, setAlertMsg }) {
    const [notes, setNotes] = useState('');
    const [risk, setRisk] = useState('Low');
    const [followup, setFollowup] = useState('');
    const [list, setList] = useState([]);

    useEffect(() => {
        api.get(`/doctor/suggestions/${patientId}`)
            .then(res => setList(res.data))
            .catch(() => { });
    }, [patientId]);

    const save = async () => {
        if (!notes.trim()) return setAlertMsg({ text: 'Please enter diagnosis notes', type: 'error' });
        try {
            const res = await api.post('/doctor/suggestions/', { patient_id: patientId, notes, risk_level: risk, followup_date: followup || null });
            setList([res.data, ...list]);
            setNotes(''); setFollowup('');
            setAlertMsg({ text: 'Suggestion saved', type: 'success' });
        } catch { setAlertMsg({ text: 'Failed to save suggestion', type: 'error' }); }
    };

    return (
        <div className="section-card slide-up">
            <h3 className="section-title">📝 Doctor Suggestion</h3>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
                className="input-field mb-2" style={{ height: '100px', resize: 'none', width: '100%', boxSizing: 'border-box' }} placeholder="Diagnosis notes..." />
            <div className="flex-row mb-3">
                <select value={risk} onChange={e => setRisk(e.target.value)} className="input-field" style={{ flex: 1 }}>
                    <option>Low</option><option>Medium</option><option>High</option>
                </select>
                <input type="date" value={followup} onChange={e => setFollowup(e.target.value)}
                    className="input-field" style={{ flex: 1 }} />
            </div>
            <button onClick={save} className="primary-button">Save Suggestion</button>
            <div className="list-container">
                {list.map(s => (
                    <div key={s.id} className="list-item">
                        <div className="list-item-header">
                            <span className={`patient-badge badge-${s.risk_level.toLowerCase()}`}>{s.risk_level}</span>
                            <span className="list-item-date">{new Date(s.created_at).toLocaleDateString()}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'white' }}>{s.notes}</p>
                        {s.followup_date && <p style={{ margin: '0.3rem 0 0', fontSize: '0.75rem', color: 'var(--accent)' }}>Follow-up: {s.followup_date}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
}

function PrescriptionSection({ patientId, setAlertMsg }) {
    const [form, setForm] = useState({ medicine_name: '', dosage: '', frequency: '', duration: '' });
    const [list, setList] = useState([]);

    useEffect(() => {
        api.get(`/doctor/prescriptions/${patientId}`)
            .then(res => setList(res.data))
            .catch(() => { });
    }, [patientId]);

    const add = async () => {
        if (!form.medicine_name) return setAlertMsg({ text: 'Enter medicine name', type: 'error' });
        try {
            const res = await api.post('/doctor/prescriptions/', { patient_id: patientId, ...form });
            setList([res.data, ...list]);
            setForm({ medicine_name: '', dosage: '', frequency: '', duration: '' });
            setAlertMsg({ text: 'Prescription added', type: 'success' });
        } catch { setAlertMsg({ text: 'Failed to add prescription', type: 'error' }); }
    };

    return (
        <div className="section-card slide-up">
            <h3 className="section-title">💊 Prescribed Medicines</h3>
            <input className="input-field mb-2" placeholder="Medicine Name *" value={form.medicine_name}
                onChange={e => setForm({ ...form, medicine_name: e.target.value })} style={{ width: '100%', boxSizing: 'border-box' }} />
            <div className="grid-3 mb-3">
                {[['dosage', 'Dosage'], ['frequency', 'Frequency'], ['duration', 'Duration']].map(([k, p]) => (
                    <input key={k} className="input-field" placeholder={p} style={{ padding: '0.6rem' }}
                        value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
                ))}
            </div>
            <button onClick={add} className="primary-button">Add Medicine</button>
            <div className="list-container">
                {list.map(rx => (
                    <div key={rx.id} className="list-item flex-between">
                        <div>
                            <span style={{ color: 'white', fontWeight: '500' }}>{rx.medicine_name}</span>
                            <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem', fontSize: '0.8rem' }}>
                                {rx.dosage} · {rx.frequency} · {rx.duration}
                            </span>
                        </div>
                        <span className="list-item-date">{new Date(rx.created_at).toLocaleDateString()}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ReportSection({ patientId, setAlertMsg }) {
    const [category, setCategory] = useState('Lab Report');
    const [file, setFile] = useState(null);
    const [reports, setReports] = useState([]);
    const [activeFolder, setActiveFolder] = useState(null);

    const CATS = ['Lab Report', 'Radiology', 'Prescription', 'Emergency'];
    const ICONS = { 'Lab Report': '🧪', 'Radiology': '🩻', 'Prescription': '📋', 'Emergency': '🚨' };

    const load = async () => {
        try { const res = await api.get(`/doctor/reports/patient/${patientId}`); setReports(res.data); } catch { }
    };

    useEffect(() => { load(); }, [patientId]);

    const upload = async () => {
        if (!file) return setAlertMsg({ text: 'Select a file first', type: 'error' });
        const fd = new FormData();
        fd.append('patient_id', patientId);
        fd.append('category', category);
        fd.append('file', file);
        try {
            await api.post('/doctor/reports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setAlertMsg({ text: 'Report uploaded', type: 'success' });
            setFile(null);
            load();
        } catch { setAlertMsg({ text: 'Upload failed', type: 'error' }); }
    };

    const grouped = CATS.reduce((acc, c) => { acc[c] = reports.filter(r => r.category === c); return acc; }, {});

    return (
        <div className="section-card slide-up" style={{ gridColumn: '1 / -1' }}>
            <div className="grid-2">
                <div>
                    <h3 className="section-title">📄 Upload Report</h3>
                    <select value={category} onChange={e => setCategory(e.target.value)} className="input-field mb-2" style={{ width: '100%', boxSizing: 'border-box' }}>
                        {CATS.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <label style={{ display: 'block', border: '2px dashed rgba(255,255,255,0.2)', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', cursor: 'pointer', marginBottom: '1rem' }}>
                        <input type="file" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" />
                        {file ? <p style={{ color: 'white', margin: 0 }}>{file.name}</p> :
                            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Click to select PDF or Image</p>}
                    </label>
                    <button onClick={upload} className="primary-button">Upload</button>
                </div>

                <div>
                    <h3 className="section-title">📂 Patient Folders</h3>
                    <div className="folder-grid">
                        {CATS.map(cat => (
                            <button key={cat} onClick={() => setActiveFolder(activeFolder === cat ? null : cat)}
                                className={`folder-btn ${activeFolder === cat ? 'active' : ''}`}>
                                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{ICONS[cat]}</div>
                                <p style={{ margin: 0, fontWeight: '500' }}>{cat}</p>
                                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{grouped[cat]?.length || 0} files</p>
                            </button>
                        ))}
                    </div>
                    {activeFolder && (
                        <div className="list-container">
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{activeFolder}</p>
                            {grouped[activeFolder]?.length === 0 && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No files</p>}
                            {grouped[activeFolder].map(r => (
                                <a key={r.id} href={`http://localhost:8000/files/${r.file_path}`} target="_blank" rel="noreferrer" className="file-link">
                                    <span>{r.file_name.endsWith('.pdf') ? '📄' : '🖼️'}</span>
                                    <span>{r.file_name}</span>
                                    <small>{new Date(r.upload_date).toLocaleDateString()}</small>
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function DoctorDashboard() {
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [patient, setPatient] = useState(null);
    const [searching, setSearching] = useState(false);
    const [alertMsg, setAlertMsg] = useState(null);

    // Auto-hide alert after 3s
    useEffect(() => {
        if (alertMsg) {
            const timer = setTimeout(() => setAlertMsg(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [alertMsg]);

    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    const searchPatient = async () => {
        if (!query.trim()) {
            return setAlertMsg({ text: 'Enter a valid ABHA ID or Aadhaar', type: 'error' });
        }
        setSearching(true);
        try {
            const res = await api.get(`/doctor/patients/search?query=${query}`);
            setPatient(res.data);
            setAlertMsg({ text: `Patient found: ${res.data.name}`, type: 'success' });
        } catch (err) {
            setAlertMsg({ text: err.response?.data?.detail || 'Patient not found', type: 'error' });
            setPatient(null);
        } finally { setSearching(false); }
    };

    return (
        <div className="doctor-layout">
            <Alert message={alertMsg?.text} type={alertMsg?.type} onClose={() => setAlertMsg(null)} />

            <main className="doctor-content">
                <Header doctor={user} today={today} />

                <section className="search-section slide-up">
                    <h2 className="search-title">
                        <span style={{ marginRight: '8px' }}>🔎</span> Patient Search
                    </h2>
                    <div className="search-bar-container">
                        <input
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && searchPatient()}
                            className="search-input"
                            placeholder="Enter ABHA ID or Aadhaar number"
                        />
                        <button onClick={searchPatient} disabled={searching} className="fetch-btn">
                            {searching ? '...' : '🔍 Fetch Patient'}
                        </button>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.85rem', marginTop: '12px', marginBottom: 0 }}>Example — ABHA ID: 123456789000</p>
                </section>

                {patient ? (
                    <>
                        {patient.risk_level === 'High' && (
                            <div style={{ marginBottom: '20px' }}>
                                <EmergencyBanner patientName={patient.name} />
                            </div>
                        )}
                        <PatientCard patient={patient} />

                        <div className="doctor-modules-grid" style={{ margin: '40px 0 0 0' }}>
                            <SuggestionSection patientId={patient.id} setAlertMsg={setAlertMsg} />
                            <PrescriptionSection patientId={patient.id} setAlertMsg={setAlertMsg} />
                            <ReportSection patientId={patient.id} setAlertMsg={setAlertMsg} />
                        </div>
                    </>
                ) : (
                    <section className="patient-content slide-up">
                        <div>
                            <div style={{ fontSize: '3.5rem', marginBottom: '16px', opacity: 0.8 }}>🩺</div>
                            <h3 style={{ color: 'white', fontWeight: 'bold', fontSize: '1.5rem', margin: '0 0 12px 0' }}>Doctor Portal Ready</h3>
                            <p style={{ color: 'rgba(255,255,255,0.4)', margin: 0, fontSize: '1.1rem' }}>Enter a patient's ABHA ID or Aadhaar number above to load their full profile.</p>
                            <p style={{ color: 'rgba(34, 211, 238, 0.4)', fontSize: '0.9rem', marginTop: '16px', marginBottom: 0 }}>Demo: ABHA ID 123456789000</p>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
