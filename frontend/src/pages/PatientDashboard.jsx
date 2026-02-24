import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Calendar, Droplet, Activity, User as UserIcon, AlertCircle } from 'lucide-react';
import './PatientDashboard.css';

const PatientDashboard = () => {
    const navigate = useNavigate();

    // Section 1: Verification
    const [identityVerified, setIdentityVerified] = useState(false);
    const [identityDetails, setIdentityDetails] = useState({ aadhar: '', abha: '' });
    const [verificationLoading, setVerificationLoading] = useState(false);
    const [verificationError, setVerificationError] = useState('');

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        navigate("/");
    };

    // Section 2: Form & View State
    const [patientData, setPatientData] = useState(null); // Will hold data if existing
    const [formData, setFormData] = useState({
        patient_name: '',
        age: '',
        blood_group: '',
        sugar_level: '',
        blood_pressure: '',
        allergic_tablets: '',
        scan_date: '',
        scan_report: null
    });

    // UI State
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    // Handle Identity Check
    const handleIdentityCheck = async (e) => {
        // Since we want to pass synthetic events manually when auto-fetching
        if (e && e.preventDefault) e.preventDefault();

        setVerificationError('');
        setVerificationLoading(true);

        try {
            const url = `http://localhost:8000/patients/by-identity?aadhar=${identityDetails.aadhar}&abha=${identityDetails.abha}`;
            const response = await fetch(url, {
                method: 'GET'
            });

            if (response.ok) {
                const data = await response.json();
                setPatientData(data);
                setIdentityVerified(true);
            } else if (response.status === 404) {
                // Not found, meaning they need to fill the form
                setPatientData(null);
                setIdentityVerified(true);
            } else {
                const errorData = await response.json();
                setVerificationError(errorData.detail || 'Identity check failed.');
            }
        } catch (error) {
            console.error('Error during identity check:', error);
            setVerificationError('Failed to connect to the server.');
        } finally {
            setVerificationLoading(false);
        }
    };

    const handleFormChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'scan_report') {
            const file = files[0];
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    setVerificationError('File size must be less than 2MB');
                    e.target.value = ''; // Reset input
                    return;
                }
                setVerificationError('');
                setFormData(prev => ({ ...prev, scan_report: file }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handlePatientSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setVerificationError('');

        const data = new FormData();
        data.append('patient_name', formData.patient_name);
        data.append('age', formData.age);
        data.append('aadhar', identityDetails.aadhar);
        data.append('abha_id', identityDetails.abha);
        data.append('blood_group', formData.blood_group);
        data.append('sugar_level', formData.sugar_level);
        data.append('blood_pressure', formData.blood_pressure);
        data.append('allergic_tablets', formData.allergic_tablets);
        data.append('scan_date', formData.scan_date);
        if (formData.scan_report) {
            data.append('scan_report', formData.scan_report);
        }

        try {
            const response = await fetch('http://localhost:8000/patients/add-patient', {
                method: 'POST',
                body: data
            });

            if (response.ok) {
                // Fetch the new details to render read-only mode immediately
                handleIdentityCheck(null);
                setSaveSuccess(true);
            } else {
                const err = await response.json();
                setVerificationError(err.detail || 'Failed to register patient profile.');
            }
        } catch (error) {
            console.error('Submit error:', error);
            setVerificationError('Error connecting to the server.');
        } finally {
            setIsSaving(false);
        }
    };

    // --- RENDER IDENTITY VERIFICATION (Section 1) ---
    if (!identityVerified) {
        return (
            <div className="page-container center">
                <div className="bg-shape bg-shape-1"></div>
                <div className="bg-shape bg-shape-2"></div>
                <div className="glass-card slide-up verification-card">
                    <div className="pd-header dashboard-header">
                        <div>
                            <h2>Patient Identity Verification</h2>
                            <p>Please provide your government issued IDs to proceed</p>
                        </div>
                        <button className="logout-button" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>

                    <form onSubmit={handleIdentityCheck} className="pd-form">
                        {verificationError && <div className="pd-alert error"><AlertCircle size={16} /> {verificationError}</div>}

                        <div className="form-group pd-form-group">
                            <label className="form-label">Aadhar Number</label>
                            <input
                                type="text"
                                required
                                className="input-field"
                                placeholder="12-digit Aadhar"
                                value={identityDetails.aadhar}
                                onChange={(e) => setIdentityDetails(prev => ({ ...prev, aadhar: e.target.value }))}
                            />
                        </div>

                        <div className="form-group pd-form-group">
                            <label className="form-label">ABHA ID</label>
                            <input
                                type="text"
                                required
                                className="input-field"
                                placeholder="ABHA ID"
                                value={identityDetails.abha}
                                onChange={(e) => setIdentityDetails(prev => ({ ...prev, abha: e.target.value }))}
                            />
                        </div>

                        <button disabled={verificationLoading} type="submit" className="primary-button">
                            {verificationLoading ? 'Checking...' : 'Access Record'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- RENDER READ-ONLY VIEW (Section 2 - Existing) ---
    if (patientData) {
        return (
            <div className="page-container center">
                <div className="bg-shape bg-shape-1"></div>
                <div className="bg-shape bg-shape-2"></div>
                <div className="glass-card slide-up full-width-card">
                    <div className="pd-header dashboard-header">
                        <div>
                            {saveSuccess && <div className="pd-alert success">Profile Updated Successfully</div>}
                            <h2 className="text-primary text-center pb-2">Record Authorized</h2>
                        </div>
                        <button className="logout-button" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                    <div className="pd-divider"></div>

                    <div className="pd-details-grid">
                        <div className="detail-item">
                            <span className="label"><UserIcon size={16} /> Doctor</span>
                            <span className="value">{patientData.doctor_name || 'N/A'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">Patient Name</span>
                            <span className="value">{patientData.patient_name}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">Age</span>
                            <span className="value">{patientData.age}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">Aadhar</span>
                            <span className="value">{patientData.aadhar}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label">ABHA</span>
                            <span className="value">{patientData.abha_id}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label"><Droplet size={16} /> Blood Group</span>
                            <span className="value">{patientData.blood_group || 'N/A'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label"><Activity size={16} /> Sugar Level</span>
                            <span className="value">{patientData.sugar_level ? `${patientData.sugar_level} mg/dL` : 'N/A'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label"><Activity size={16} /> BP</span>
                            <span className="value">{patientData.blood_pressure || 'N/A'}</span>
                        </div>
                        <div className="detail-item full-width">
                            <span className="label">Allergic Tablets</span>
                            <span className="value">{patientData.allergic_tablets || 'None'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label"><Calendar size={16} /> Scan Date</span>
                            <span className="value">{patientData.scan_date || 'N/A'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="label"><FileText size={16} /> Scan Report</span>
                            <span className="value">
                                {patientData.scan_report_path ? (
                                    <a href={`http://localhost:8000${patientData.scan_report_path}`} target="_blank" rel="noopener noreferrer" className="view-file-link">
                                        View File
                                    </a>
                                ) : 'No File'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER REGISTRATION FORM (Section 2 - New) ---
    return (
        <div className="page-container center">
            <div className="bg-shape bg-shape-1"></div>
            <div className="bg-shape bg-shape-2"></div>
            <div className="glass-card slide-up full-width-card">
                <div className="pd-header dashboard-header">
                    <div>
                        <h2>Patient Registration</h2>
                        <p>Complete your medical profile based on requested details</p>
                    </div>
                    <button className="logout-button" onClick={handleLogout}>
                        Logout
                    </button>
                </div>

                <form onSubmit={handlePatientSubmit} className="pd-form registration-form">
                    {verificationError && <div className="pd-alert error"><AlertCircle size={16} /> {verificationError}</div>}

                    <div className="form-columns">
                        {/* Column 1 */}
                        <div className="column">
                            <div className="form-group pd-form-group">
                                <label className="form-label">Patient Name</label>
                                <input type="text" name="patient_name" required className="input-field" value={formData.patient_name} onChange={handleFormChange} />
                            </div>

                            <div className="form-group pd-form-group">
                                <label className="form-label">Age</label>
                                <input type="number" name="age" required className="input-field" value={formData.age} onChange={handleFormChange} />
                            </div>

                            <div className="form-group pd-form-group disabled-group">
                                <label className="form-label">Aadhar</label>
                                <input type="text" disabled className="input-field" value={identityDetails.aadhar} />
                            </div>

                            <div className="form-group pd-form-group disabled-group">
                                <label className="form-label">ABHA ID</label>
                                <input type="text" disabled className="input-field" value={identityDetails.abha} />
                            </div>

                            <div className="form-group pd-form-group">
                                <label className="form-label">Blood Group</label>
                                <select name="blood_group" required className="input-field" value={formData.blood_group} onChange={handleFormChange}>
                                    <option value="">Select Blood Group</option>
                                    <option value="A+">A+</option>
                                    <option value="A-">A-</option>
                                    <option value="B+">B+</option>
                                    <option value="B-">B-</option>
                                    <option value="O+">O+</option>
                                    <option value="O-">O-</option>
                                    <option value="AB+">AB+</option>
                                    <option value="AB-">AB-</option>
                                </select>
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="column">
                            <div className="form-group pd-form-group">
                                <label className="form-label">Sugar Level</label>
                                <div className="input-with-unit">
                                    <input type="number" name="sugar_level" required placeholder="e.g. 100" value={formData.sugar_level} onChange={handleFormChange} />
                                    <span className="unit">mg/dL</span>
                                </div>
                            </div>

                            <div className="form-group pd-form-group">
                                <label className="form-label">Blood Pressure Level</label>
                                <input type="text" name="blood_pressure" required className="input-field" placeholder="e.g. 120/80" value={formData.blood_pressure} onChange={handleFormChange} />
                            </div>

                            <div className="form-group pd-form-group">
                                <label className="form-label">Allergic Tablets</label>
                                <input type="text" name="allergic_tablets" required className="input-field" placeholder="e.g. Penicillin (comma separated)" value={formData.allergic_tablets} onChange={handleFormChange} />
                            </div>

                            <div className="form-group pd-form-group">
                                <label className="form-label">Scan Date</label>
                                <input type="date" name="scan_date" required className="input-field" value={formData.scan_date} onChange={handleFormChange} />
                            </div>

                            <div className="form-group pd-form-group file-upload-group">
                                <label className="form-label">Scan Reports (Max 2MB)</label>
                                <div className="file-input-wrapper">
                                    <input type="file" name="scan_report" required accept="image/*,.pdf" className="file-input" onChange={handleFormChange} />
                                </div>
                                {formData.scan_report && <small className="file-preview">Selected: {formData.scan_report.name}</small>}
                            </div>
                        </div>
                    </div>

                    <div className="form-footer">
                        <button disabled={isSaving} type="submit" className="primary-button save-button">
                            {isSaving ? 'Saving...' : 'Submit Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PatientDashboard;
