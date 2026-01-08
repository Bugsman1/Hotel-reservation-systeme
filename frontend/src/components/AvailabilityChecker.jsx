import React, { useState } from 'react';
import api from '../api';

function AvailabilityChecker() {
    const [selectedDate, setSelectedDate] = useState('');
    const [availableRooms, setAvailableRooms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [message, setMessage] = useState(null);

    const handleCheckAvailability = async () => {
        if (!selectedDate) {
            setMessage({ type: 'error', text: 'Veuillez sélectionner une date.' });
            return;
        }

        setLoading(true);
        setMessage(null);
        setSearched(false);

        try {
            const res = await api.get(`availability/?date=${selectedDate}`);
            setAvailableRooms(res.data);
            setSearched(true);
            setLoading(false);
        } catch (error) {
            console.error("Error checking availability", error);
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Erreur lors de la vérification de disponibilité.'
            });
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div>
            <div style={{
                marginBottom: '2rem',
                padding: '1.5rem',
                background: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
            }}>
                <h3 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>
                    Vérifier la disponibilité des chambres
                </h3>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: 1, maxWidth: '300px', marginBottom: 0 }}>
                        <label className="form-label">Sélectionner une date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={handleCheckAvailability}
                        disabled={loading}
                    >
                        {loading ? 'Vérification...' : 'Vérifier disponibilité'}
                    </button>
                </div>
                {message && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '1rem', marginBottom: 0 }}>
                        {message.text}
                    </div>
                )}
            </div>

            {searched && (
                <div>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>
                        Chambres disponibles le {formatDate(selectedDate)}
                    </h3>

                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Numéro</th>
                                    <th>Type</th>
                                    <th>Prix/Nuit</th>
                                    <th>Hôtel</th>
                                </tr>
                            </thead>
                            <tbody>
                                {availableRooms.map(room => (
                                    <tr key={room.ID_CHAMBRE}>
                                        <td>#{room.NUMERO}</td>
                                        <td>
                                            <span className={`badge badge-${room.TYPE.toLowerCase()}`}>
                                                {room.TYPE}
                                            </span>
                                        </td>
                                        <td>{room.PRIX_NUIT} MRU</td>
                                        <td>{room.HOTEL_NOM}</td>
                                    </tr>
                                ))}
                                {availableRooms.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="empty-state">
                                            Aucune chambre disponible pour cette date.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ marginTop: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                        {availableRooms.length > 0 ? (
                            <>Total: {availableRooms.length} chambre{availableRooms.length > 1 ? 's' : ''} disponible{availableRooms.length > 1 ? 's' : ''}</>
                        ) : (
                            <>Toutes les chambres sont réservées pour cette date.</>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AvailabilityChecker;
