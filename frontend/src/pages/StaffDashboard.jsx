import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './StaffDashboard.css';
import '../styles/DashboardLayout.css';

function StaffHeader({ user, today, onLogout }) {
    return (
        <header className="staff-header hover-lift">
            <div className="staff-profile">
                <div className="staff-avatar">
                    {user?.full_name?.[0] || user?.username?.[0] || 'S'}
                </div>
                <div className="staff-info">
                    <h3>{user?.full_name || user?.username || 'Staff Member'}</h3>
                    <p>Administrative Access</p>
                </div>
            </div>
            <div className="staff-actions">
                <div className="staff-date">
                    <span>📅</span>
                    <span>Today: {today}</span>
                </div>
                <button onClick={onLogout} className="logout-btn">
                    Logout
                </button>
            </div>
        </header>
    );
}

function PatientSummaryCard({ patient }) {
    const fields = [
        { label: 'Date of Birth', value: patient.date_of_birth || 'Not specified' },
        { label: 'Gender', value: patient.gender || 'Not specified' },
        { label: 'Blood Group', value: patient.blood_group || 'Not specified' },
        { label: 'ABHA ID', value: patient.abha_id },
        { label: 'Emergency Contact', value: patient.emergency_contact ? `${patient.emergency_contact} (${patient.emergency_phone})` : '—' },
        { label: 'Current Medicines', value: patient.current_medicines || 'None' },
    ];
    return (
        <div className="glass-card slide-up hover-lift">
            <div className="patient-summary-header">
                <div className="patient-initial-dark">
                    {patient.name[0]?.toUpperCase() || 'P'}
                </div>
                <div className="patient-header-text">
                    <h2>{patient.name}</h2>
                    <div className="badges-row">
                        <span className="badge badge-found">Patient Found</span>
                        <span className="badge badge-warning">View Only — No Medical Access</span>
                    </div>
                </div>
            </div>
            <div className="patient-summary-grid">
                {fields.map(f => (
                    <div key={f.label} className="summary-field-dark">
                        <p className="summary-label-dark">{f.label}</p>
                        <p className="summary-value-dark">{f.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function VitalsSection({ patientId, showAlert }) {
    const [form, setForm] = useState({ systolic: '', diastolic: '', sugar_fasting: '', sugar_random: '', temperature: '' });
    const [list, setList] = useState([]);
    const [saving, setSaving] = useState(false);

    const loadVitals = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://127.0.0.1:8000/staff/vitals/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
            setList(res.data);
        } catch (e) { console.error('Failed to load vitals'); }
    };

    const save = async () => {
        const payload = {
            patient_id: patientId,
            systolic: form.systolic ? parseInt(form.systolic) : null,
            diastolic: form.diastolic ? parseInt(form.diastolic) : null,
            sugar_fasting: form.sugar_fasting ? parseFloat(form.sugar_fasting) : null,
            sugar_random: form.sugar_random ? parseFloat(form.sugar_random) : null,
            temperature: form.temperature ? parseFloat(form.temperature) : null,
        };
        if (!payload.systolic && !payload.sugar_fasting && !payload.sugar_random && !payload.temperature) {
            return showAlert('Enter at least BP, Sugar, or Temp reading', 'error');
        }
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://127.0.0.1:8000/staff/vitals/', payload, { headers: { Authorization: `Bearer ${token}` } });
            setList([res.data, ...list]);
            setForm({ systolic: '', diastolic: '', sugar_fasting: '', sugar_random: '', temperature: '' });
            showAlert('Vitals saved successfully!');
        } catch (e) {
            showAlert('Failed to save vitals', 'error');
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => { loadVitals(); }, [patientId]);

    return (
        <div className="glass-card slide-up hover-lift">
            <h3 className="section-title-dark">🩺 Patient Vitals Entry</h3>

            <div className="vitals-form">
                <div>
                    <label className="dark-label">Blood Pressure (mmHg)</label>
                    <div className="flex-row-gap">
                        <input type="number" placeholder="Systolic" className="dark-input"
                            value={form.systolic} onChange={e => setForm({ ...form, systolic: e.target.value })} />
                        <input type="number" placeholder="Diastolic" className="dark-input"
                            value={form.diastolic} onChange={e => setForm({ ...form, diastolic: e.target.value })} />
                    </div>
                </div>

                <div>
                    <label className="dark-label">Blood Sugar (mg/dL)</label>
                    <div className="flex-row-gap">
                        <input type="number" placeholder="Fasting" className="dark-input"
                            value={form.sugar_fasting} onChange={e => setForm({ ...form, sugar_fasting: e.target.value })} />
                        <input type="number" placeholder="Random" className="dark-input"
                            value={form.sugar_random} onChange={e => setForm({ ...form, sugar_random: e.target.value })} />
                    </div>
                </div>

                <div>
                    <label className="dark-label">Temperature (°F)</label>
                    <input type="number" step="0.1" placeholder="Temperature (optional)" className="dark-input"
                        value={form.temperature} onChange={e => setForm({ ...form, temperature: e.target.value })} />
                </div>

                <button onClick={save} disabled={saving} className="primary-btn" style={{ width: '100%', marginTop: '16px' }}>
                    {saving ? 'Saving...' : 'Save Vitals'}
                </button>
            </div>

            {list.length > 0 && (
                <div style={{ marginTop: '32px', maxHeight: '250px', overflowY: 'auto' }}>
                    <table className="dark-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>BP</th>
                                <th>Glucose</th>
                                <th>Temp</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map(v => (
                                <tr key={v.id}>
                                    <td>{new Date(v.created_at).toLocaleDateString()}</td>
                                    <td>{v.systolic && v.diastolic ? `${v.systolic}/${v.diastolic}` : '—'}</td>
                                    <td>{v.sugar_fasting || v.sugar_random ? `${v.sugar_fasting || '-'} / ${v.sugar_random || '-'}` : '—'}</td>
                                    <td>{v.temperature ? `${v.temperature}°F` : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function StaffReportSection({ patientId, showAlert }) {
    const CATS = ['Lab Report', 'Nursing Report', 'Daily Monitoring', 'Emergency Observation'];
    const ICONS = { 'Lab Report': '🧪', 'Nursing Report': '📋', 'Daily Monitoring': '📊', 'Emergency Observation': '🚨' };
    const [category, setCategory] = useState('Lab Report');
    const [file, setFile] = useState(null);
    const [reports, setReports] = useState([]);
    const [activeFolder, setActiveFolder] = useState(null);

    const load = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://127.0.0.1:8000/doctor/reports/patient/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
            setReports(res.data);
        } catch (e) { console.error('Failed to load reports'); }
    };

    const upload = async () => {
        if (!file) return showAlert('Please select a file first', 'error');
        const fd = new FormData();
        fd.append('patient_id', patientId);
        fd.append('category', category);
        fd.append('file', file);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://127.0.0.1:8000/doctor/reports/upload', fd, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            showAlert('Report uploaded successfully!');
            setFile(null);
            load();
        } catch (e) {
            showAlert('Upload failed', 'error');
        }
    };

    useEffect(() => { load(); }, [patientId]);

    const grouped = CATS.reduce((acc, c) => {
        acc[c] = reports.filter(r => r.category === c); return acc;
    }, {});

    return (
        <div className="glass-card slide-up hover-lift">
            <h3 className="section-title-dark">📄 Upload Medical Reports</h3>
            <div className="vitals-form" style={{ marginBottom: '32px' }}>
                <div>
                    <label className="dark-label">Document Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)} className="dark-input">
                        {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>

                <label className="file-upload-zone-dark">
                    <input type="file" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" />
                    {file ? (
                        <div>
                            <p className="file-name" style={{ color: 'white' }}>{file.name}</p>
                            <p className="file-size" style={{ color: 'rgba(255,255,255,0.6)' }}>{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                    ) : (
                        <div>
                            <p className="upload-icon-dark">📎</p>
                            <p className="upload-text-dark">Click or drag file to upload</p>
                        </div>
                    )}
                </label>
                <button onClick={upload} className="primary-btn" style={{ width: '100%' }}>Upload Report</button>
            </div>

            <h3 className="section-title-dark">📂 Report Folders</h3>
            <div className="folders-grid">
                {CATS.map(cat => (
                    <div key={cat} onClick={() => setActiveFolder(activeFolder === cat ? null : cat)}
                        className={`folder-card-dark ${activeFolder === cat ? 'active' : ''}`}>
                        <div className="folder-icon">{ICONS[cat]}</div>
                        <p className="folder-name-dark">{cat}</p>
                        <p className="folder-count-dark">{grouped[cat]?.length || 0} files</p>
                    </div>
                ))}
            </div>

            {activeFolder && (
                <div style={{ marginTop: '20px' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', marginBottom: '12px' }}>
                        {activeFolder}
                    </p>
                    {grouped[activeFolder]?.length === 0 ? (
                        <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.95rem' }}>No files yet</p>
                    ) : (
                        grouped[activeFolder].map(r => (
                            <a key={r.id} href={`http://localhost:8000/files/${r.file_path}`} target="_blank" rel="noreferrer" className="report-file-item-dark">
                                <span>{r.file_name.endsWith('.pdf') ? '📄' : '🖼️'}</span>
                                <span className="report-name-dark">{r.file_name}</span>
                                <span className="report-date-dark">{new Date(r.upload_date).toLocaleDateString()}</span>
                            </a>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default function StaffDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [patient, setPatient] = useState(null);
    const [searching, setSearching] = useState(false);
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    const [alert, setAlert] = useState(null);
    const showAlert = (message, type = 'success') => {
        setAlert({ message, type });
        setTimeout(() => setAlert(null), 3000);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const searchPatient = async () => {
        if (query.length !== 12 || !/^\d{12}$/.test(query)) {
            return showAlert('Enter a valid 12-digit ABHA ID or Aadhaar number', 'error');
        }
        setSearching(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`http://127.0.0.1:8000/staff/patients/search?query=${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPatient(res.data);
            showAlert(`Patient found: ${res.data.name}`);
        } catch (err) {
            showAlert(err.response?.data?.detail || 'Patient not found', 'error');
            setPatient(null);
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="staff-layout">
            {alert && (
                <div className={`admin-alert ${alert.type} fixed-alert`}>
                    {alert.message}
                </div>
            )}

            <div className="staff-content">
                <StaffHeader user={user} today={today} onLogout={handleLogout} />

                <div className="search-section glass-card slide-up hover-lift">
                    <h2 className="search-title">
                        <span style={{ marginRight: '8px' }}>🔎</span> Patient Search
                    </h2>
                    <p className="search-subtitle">Staff access — basic patient details only. Demo ABHA: 123456789000</p>
                    <div className="search-bar-container">
                        <div className="search-input-wrapper">
                            <span className="search-icon">🔍</span>
                            <input
                                value={query}
                                onChange={e => setQuery(e.target.value.replace(/\D/g, '').slice(0, 12))}
                                onKeyDown={e => e.key === 'Enter' && searchPatient()}
                                className="search-input"
                                placeholder="12-digit ABHA ID or Aadhaar"
                            />
                        </div>
                        <button onClick={searchPatient} disabled={searching} className="primary-btn">
                            {searching ? '...' : 'Fetch Patient'}
                        </button>
                    </div>
                </div>

                {patient ? (
                    <div style={{ marginTop: '24px' }}>
                        <PatientSummaryCard patient={patient} />
                        <div className="staff-modules-grid">
                            <VitalsSection patientId={patient.id} showAlert={showAlert} />
                            <StaffReportSection patientId={patient.id} showAlert={showAlert} />
                        </div>
                    </div>
                ) : (
                    <div className="empty-state-card glass-card slide-up hover-lift" style={{ marginTop: '24px' }}>
                        <div className="empty-icon">🏥</div>
                        <h3 className="empty-title">Staff Portal Ready</h3>
                        <p className="empty-desc">Enter a patient's ABHA ID to securely record vitals and upload reports.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
