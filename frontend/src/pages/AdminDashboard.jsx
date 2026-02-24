import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';
import '../styles/DashboardLayout.css';

const StatCard = ({ icon, label, value }) => (
    <div className="stat-card">
        <div>
            <div className="stat-icon">{icon}</div>
            <p className="stat-label">{label}</p>
        </div>
        <h2 className="stat-number">{value}</h2>
    </div>
);

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({ total: 0, doctors: 0, staff: 0, active: 0 });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ email: '', name: '', password: '', phone_number: '', role: 'doctor' });

    // Alert state
    const [alert, setAlert] = useState(null);

    const showAlert = (message, type = 'success') => {
        setAlert({ message, type });
        setTimeout(() => setAlert(null), 3000);
    };

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [statsRes, usersRes] = await Promise.all([
                axios.get('http://127.0.0.1:8000/admin/dashboard-summary', config),
                axios.get('http://127.0.0.1:8000/admin/users', config)
            ]);

            setStats(statsRes.data);
            setUsers(usersRes.data);
        } catch (e) {
            showAlert('Failed to load dashboard data', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleToggle = async (userId) => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            await axios.patch(`http://127.0.0.1:8000/admin/users/${userId}/toggle`, {}, config);
            await fetchDashboardData();
            showAlert('User status updated');
        } catch (error) {
            showAlert('Failed to update user status', 'error');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            await axios.post('http://127.0.0.1:8000/admin/users', form, config);
            showAlert('User created successfully!');
            setShowModal(false);
            setForm({ email: '', name: '', password: '', phone_number: '', role: 'doctor' });
            await fetchDashboardData();
        } catch (err) {
            showAlert(err.response?.data?.detail || 'Failed to create user', 'error');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="admin-layout">
            <aside className="sidebar">
                <div>
                    <div className="admin-logo-box">
                        <div className="admin-logo-icon">
                            <svg style={{ width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <div>
                            <p style={{ color: 'white', margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>AI Cloud Care</p>
                        </div>
                    </div>

                    <nav>
                        <button className="admin-nav-item active">
                            <span style={{ fontSize: '1.2rem' }}>📊</span>
                            <span>Dashboard</span>
                        </button>
                        <button className="admin-nav-item" onClick={() => setShowModal(true)}>
                            <span style={{ fontSize: '1.2rem' }}>👥</span>
                            <span>User Management</span>
                        </button>
                    </nav>
                </div>

                <div>
                    <div className="admin-user-card">
                        <p style={{ color: 'white', margin: 0, fontSize: '1rem', fontWeight: '500' }}>{user?.full_name || user?.username || 'Administrator'}</p>
                        <p style={{ color: 'rgba(255,255,255,0.4)', margin: '4px 0 0 0', fontSize: '0.875rem', textTransform: 'capitalize' }}>{user?.role || 'admin'}</p>
                    </div>
                    <button onClick={handleLogout} className="admin-logout-button">
                        <svg style={{ width: '18px', height: '18px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {alert && (
                    <div className={`admin-alert ${alert.type}`} style={{ marginBottom: '32px' }}>
                        {alert.message}
                    </div>
                )}

                <div className="header">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Welcome back, Administrator</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className="add-user-btn">
                        <svg style={{ width: '20px', height: '20px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Add User
                    </button>
                </div>

                <div className="stats-grid">
                    <StatCard icon="👥" label="Total Users" value={stats.total} />
                    <StatCard icon="🩺" label="Doctors" value={stats.doctors} />
                    <StatCard icon="🏥" label="Staff" value={stats.staff} />
                    <StatCard icon="✅" label="Active" value={stats.active} />
                </div>

                <div className="table-section">
                    <div className="admin-header-tables">
                        <h2>Hospital Users</h2>
                        <span className="admin-badge badge-admin">{stats.total} total</span>
                    </div>

                    {loading ? (
                        <div className="admin-loading text-secondary text-center" style={{ padding: '48px' }}>Loading users...</div>
                    ) : (
                        <div className="table-responsive">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name</th>
                                        <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Username</th>
                                        <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</th>
                                        <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                                        <th style={{ padding: '12px 24px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td className="font-medium" style={{ padding: '16px 24px', color: 'white' }}>{u.full_name || '—'}</td>
                                            <td className="text-secondary font-mono" style={{ padding: '16px 24px', fontSize: '0.875rem' }}>{u.username}</td>
                                            <td style={{ padding: '16px 24px' }}><span className={`admin-badge badge-${u.role}`}>{u.role}</span></td>
                                            <td style={{ padding: '16px 24px' }}><span className={`admin-badge ${u.status ? 'badge-active' : 'badge-inactive'}`}>{u.status ? 'Active' : 'Inactive'}</span></td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <button onClick={() => handleToggle(u.id)} className="toggle-btn" style={{ fontSize: '0.75rem', padding: '6px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', border: 'none' }}>
                                                    Toggle
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Create User Modal */}
                {showModal && (
                    <div className="admin-modal-overlay">
                        <div className="admin-modal glass-card">
                            <h3>Create New User</h3>
                            <form onSubmit={handleCreate} className="admin-form">
                                <div className="form-group pd-form-group">
                                    <label className="form-label">Full Name</label>
                                    <input required className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="E.g. Dr. Jane Doe" />
                                </div>
                                <div className="form-group pd-form-group">
                                    <label className="form-label">Email / Username *</label>
                                    <input required type="email" className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="user@hospital.com" />
                                </div>
                                <div className="form-group pd-form-group">
                                    <label className="form-label">Password *</label>
                                    <input required type="password" className="input-field" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
                                </div>
                                <div className="form-group pd-form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input className="input-field" value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })} placeholder="1234567890" />
                                </div>
                                <div className="form-group pd-form-group">
                                    <label className="form-label">Role *</label>
                                    <select required className="input-field" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                        <option value="doctor">Doctor</option>
                                        <option value="nurse">Nurse</option>
                                        <option value="manager">Manager</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div className="admin-modal-actions flex gap-3 mt-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline flex-1">Cancel</button>
                                    <button type="submit" className="primary-button flex-1">Create User</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

