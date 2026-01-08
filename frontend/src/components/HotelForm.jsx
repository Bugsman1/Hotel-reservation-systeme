import React, { useState } from 'react';
import api from '../api';

function HotelForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        nom: '',
        ville: ''
    });
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await api.post('hotels/', {
                nom: formData.nom,
                ville: formData.ville
            });

            setMessage({ type: 'success', text: 'Hôtel créé avec succès!' });
            setFormData({
                nom: '',
                ville: ''
            });

            if (onSuccess) {
                setTimeout(() => onSuccess(), 1500);
            }
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || error.message || 'Échec de la création de l\'hôtel.'
            });
        }
        setLoading(false);
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div className="form-section">
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Nom de l'hôtel</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.nom}
                                onChange={e => setFormData({ ...formData, nom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Ville</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.ville}
                                onChange={e => setFormData({ ...formData, ville: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                </div>

                {message && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                        {message.text}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '1rem' }}
                >
                    {loading ? 'Création...' : 'Créer l\'hôtel'}
                </button>
            </form>
        </div>
    );
}

export default HotelForm;
