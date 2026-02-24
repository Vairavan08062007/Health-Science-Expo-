import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            // In a real app with RBAC, we might want to fetch the user profile here
            // to ensure the role in state matches the server.
            // For now, we rely on the decoded token or just basic validation if available.
            // If we had a /auth/me endpoint we would use it. 
            // We'll reuse patients/me as it returns the user profile.
            api.get('/patients/me')
                .then(res => {
                    setUser(res.data);
                })
                .catch(() => {
                    localStorage.removeItem('token');
                    setToken(null);
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [token]);

    const login = async (email, password) => {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        try {
            const res = await api.post('/auth/login', formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            // Response: { access_token, token_type, role }
            const { access_token, role, name } = res.data;

            localStorage.setItem('token', access_token);
            localStorage.setItem('role', role);
            if (name) localStorage.setItem('userName', name);

            setToken(access_token);
            // Optionally set user here if backend returns user info, 
            // otherwise rely on useEffect to fetch user details.
            return { success: true, role };
        } catch (error) {
            console.error("Login failed", error);
            return { success: false, error };
        }
    };

    const register = async (userData) => {
        try {
            // Backend expects: { email, name, password, role, ... }
            await api.post('/auth/signup', userData);
            return true;
        } catch (error) {
            console.error("Registration failed", error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setToken(null);
        setUser(null);
        // If using react-router, navigation might be handled in components
        // or we can expose a way to trigger redirect
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, register, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
