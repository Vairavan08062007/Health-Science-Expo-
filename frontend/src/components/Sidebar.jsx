import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Stethoscope,
    FileText,
    Pill,
    AlertCircle,
    LogOut,
    Activity,
    HeartPulse
} from 'lucide-react';
import './LayoutStyles.css';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const patientLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/symptom-checker', label: 'Check Symptoms', icon: Activity },
        { path: '/records', label: 'Medical Records', icon: FileText },
        { path: '/medicines', label: 'Medicines', icon: Pill },
        { path: '/emergency', label: 'Emergency', icon: AlertCircle },
    ];

    const doctorLinks = [
        { path: '/doctor-dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/patients', label: 'Patients', icon: Stethoscope },
        // Add more doctor specific links
    ];

    const links = user?.role === 'doctor' ? doctorLinks : patientLinks;

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="brand-icon">
                    <HeartPulse color="white" size={24} />
                </div>
                <span className="brand-text">CloudCare</span>
            </div>

            <nav className="nav-menu">
                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <link.icon size={20} />
                        <span>{link.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button onClick={handleLogout} className="logout-btn">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
