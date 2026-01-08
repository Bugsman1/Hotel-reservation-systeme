import React, { useState } from 'react';
import api from '../api';

function ClientForm({ onClientAdded }) {
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: ''
    });
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            await api.post('clients/', formData);
            setMessage({ type: 'success', text: '✓ Client added successfully!' });
            setFormData({ nom: '', prenom: '', email: '', telephone: '' });
            if (onClientAdded) onClientAdded();
        } catch (error) {
            setMessage({
                type: 'error',
                text: '✗ ' + (error.response?.data?.error || 'Failed to add client.')
            });
        }
        setLoading(false);
    };

    return (
        <div className="form-card">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '600' }}>Add New Client</h3>
            {message && (
                <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                    {message.text}
                </div>
            )}
            <form onSubmit={handleSubmit}>
                <div className="form-grid">
                    <div className="form-group">
                        <label className="form-label">First Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.prenom}
                            onChange={e => setFormData({ ...formData, prenom: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Last Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.nom}
                            onChange={e => setFormData({ ...formData, nom: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Phone</label>
                        <input
                            type="tel"
                            className="form-input"
                            value={formData.telephone}
                            onChange={e => setFormData({ ...formData, telephone: e.target.value })}
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                >
                    {loading ? 'Adding...' : 'Add Client'}
                </button>
            </form>
        </div>
    );
}

export default ClientForm;
