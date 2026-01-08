import React, { useState } from 'react';
import axios from 'axios';

function Login({ onLoginSuccess }) {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const response = await axios.post('http://localhost:8000/api/token/', {
                username: formData.username,
                password: formData.password
            });

            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);

            setMessage({ type: 'success', text: 'Connexion réussie!' });

            if (onLoginSuccess) {
                setTimeout(() => onLoginSuccess(), 500);
            }
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.detail || 'Nom d\'utilisateur ou mot de passe incorrect.'
            });
        }
        setLoading(false);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await axios.post('http://localhost:8000/api/register/', {
                username: formData.username,
                password: formData.password
            });

            setMessage({ type: 'success', text: 'Compte créé avec succès! Vous pouvez maintenant vous connecter.' });
            setShowRegister(false);
            setFormData({ username: '', password: '' });
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.username?.[0] || error.response?.data?.error || 'Échec de la création du compte.'
            });
        }
        setLoading(false);
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            padding: '2rem'
        }}>
            <div style={{
                background: '#ffffff',
                borderRadius: '8px',
                padding: '3rem',
                maxWidth: '400px',
                width: '100%',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb'
            }}>
                <h1 style={{
                    textAlign: 'center',
                    marginBottom: '0.5rem',
                    fontSize: '2rem',
                    color: '#000000',
                    fontWeight: '600'
                }}>
                    Gestion Hôtelière
                </h1>
                <p style={{
                    textAlign: 'center',
                    color: '#6b7280',
                    marginBottom: '2rem',
                    fontSize: '0.95rem'
                }}>
                    {showRegister ? 'Créer un compte' : 'Connexion'}
                </p>

                {message && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={showRegister ? handleRegister : handleLogin}>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label className="form-label" style={{ color: '#374151' }}>Nom d'utilisateur</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.username}
                            onChange={e => setFormData({ ...formData, username: e.target.value })}
                            required
                            autoFocus
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label className="form-label" style={{ color: '#374151' }}>Mot de passe</label>
                        <input
                            type="password"
                            className="form-input"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary"
                        style={{ width: '100%', marginBottom: '1rem' }}
                    >
                        {loading ? 'Chargement...' : (showRegister ? 'Créer un compte' : 'Se connecter')}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <button
                        onClick={() => {
                            setShowRegister(!showRegister);
                            setMessage(null);
                            setFormData({ username: '', password: '' });
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#000000',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            fontSize: '0.9rem'
                        }}
                    >
                        {showRegister ? 'Déjà un compte? Se connecter' : 'Créer un compte'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Login;
