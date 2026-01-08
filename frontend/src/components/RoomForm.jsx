import React, { useState, useEffect } from 'react';
import api from '../api';

function RoomForm({ onSuccess }) {
    const [hotels, setHotels] = useState([]);
    const [formData, setFormData] = useState({
        id_hotel: '',
        numero: '',
        type: '',
        prix_nuit: ''
    });
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchHotels();
    }, []);

    const fetchHotels = async () => {
        try {
            const res = await api.get('hotels/');
            setHotels(res.data);
        } catch (error) {
            console.error("Error fetching hotels", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await api.post('chambres/', {
                id_hotel: formData.id_hotel,
                numero: formData.numero,
                type: formData.type,
                prix_nuit: formData.prix_nuit
            });

            setMessage({ type: 'success', text: 'Chambre créée avec succès!' });
            setFormData({
                id_hotel: '',
                numero: '',
                type: '',
                prix_nuit: ''
            });

            if (onSuccess) {
                setTimeout(() => onSuccess(), 1500);
            }
        } catch (error) {
            let errorMessage = error.response?.data?.error || error.message || 'Échec de la création de la chambre.';

            // Check for specific Oracle errors and provide friendly messages
            if (errorMessage.includes('ORA-02290') || errorMessage.includes('check constraint')) {
                errorMessage = 'Type de chambre invalide. Veuillez sélectionner Simple, Double ou Suite.';
            } else if (errorMessage.includes('ORA-00001') || errorMessage.includes('unique constraint')) {
                errorMessage = 'Ce numéro de chambre existe déjà pour cet hôtel.';
            } else if (errorMessage.includes('ORA-02291') || errorMessage.includes('integrity constraint')) {
                errorMessage = 'Hôtel invalide. Veuillez sélectionner un hôtel valide.';
            }

            setMessage({
                type: 'error',
                text: errorMessage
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
                            <label className="form-label">Hôtel</label>
                            <select
                                className="form-select"
                                value={formData.id_hotel}
                                onChange={e => setFormData({ ...formData, id_hotel: e.target.value })}
                                required
                            >
                                <option value="">Sélectionner un hôtel</option>
                                {hotels.map(h => (
                                    <option key={h.ID_HOTEL} value={h.ID_HOTEL}>
                                        {h.NOM} - {h.VILLE}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Numéro de Chambre</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.numero}
                                onChange={e => setFormData({ ...formData, numero: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Type</label>
                            <select
                                className="form-select"
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                                required
                            >
                                <option value="">Sélectionner un type</option>
                                <option value="SIMPLE">Simple</option>
                                <option value="DOUBLE">Double</option>
                                <option value="SUITE">Suite</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Prix par Nuit (MRU)</label>
                            <input
                                type="number"
                                className="form-input"
                                value={formData.prix_nuit}
                                onChange={e => setFormData({ ...formData, prix_nuit: e.target.value })}
                                required
                                min="0"
                                step="0.01"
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
                    {loading ? 'Création...' : 'Créer la Chambre'}
                </button>
            </form>
        </div>
    );
}

export default RoomForm;
