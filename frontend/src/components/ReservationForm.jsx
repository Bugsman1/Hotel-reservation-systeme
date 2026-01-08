import React, { useState, useEffect } from 'react';
import api from '../api';

function ReservationForm({ onSuccess }) {
    const [rooms, setRooms] = useState([]);
    const [formData, setFormData] = useState({
        client_nom: '',
        client_prenom: '',
        client_email: '',
        client_telephone: '',
        room_id: '',
        start_date: '',
        end_date: ''
    });
    const [payNow, setPayNow] = useState(false);
    const [paymentMode, setPaymentMode] = useState('CASH');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const res = await api.get('chambres/');
            setRooms(res.data);
        } catch (error) {
            console.error("Error fetching rooms", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            // Step 1: Check if client already exists
            const clientsRes = await api.get('clients/');
            let newClient = clientsRes.data.find(c => c.EMAIL === formData.client_email);
            let clientCreated = false;

            // Step 2: Create client only if doesn't exist
            if (!newClient) {
                await api.post('clients/', {
                    nom: formData.client_nom,
                    prenom: formData.client_prenom,
                    email: formData.client_email,
                    telephone: formData.client_telephone
                });
                clientCreated = true;

                // Fetch again to get the newly created client
                const updatedClientsRes = await api.get('clients/');
                newClient = updatedClientsRes.data.find(c => c.EMAIL === formData.client_email);
            }

            if (!newClient) {
                throw new Error('Client non trouvé');
            }

            // Step 3: Create the reservation
            try {
                await api.post('reservations/', {
                    client_id: newClient.ID_CLIENT,
                    room_id: formData.room_id,
                    start_date: formData.start_date,
                    end_date: formData.end_date
                });
            } catch (reservationError) {
                // If reservation fails and we just created the client, delete it
                if (clientCreated) {
                    try {
                        await api.delete(`clients/${newClient.ID_CLIENT}/`);
                    } catch (deleteError) {
                        console.error('Failed to delete client after reservation error:', deleteError);
                    }
                }
                throw reservationError;
            }

            // Step 4: If payment is requested, get the reservation and process payment
            if (payNow) {
                const reservationsRes = await api.get('reservations/');
                const newReservation = reservationsRes.data.find(r =>
                    r.CLIENT_NAME.includes(formData.client_nom) &&
                    r.ROOM_NUMBER.toString() === rooms.find(room => room.ID_CHAMBRE.toString() === formData.room_id)?.NUMERO
                );

                if (newReservation) {
                    await api.post('paiements/', {
                        reservation_id: newReservation.ID_RESERVATION,
                        mode: paymentMode
                    });
                    setMessage({ type: 'success', text: 'Réservation créée et payée avec succès!' });
                } else {
                    setMessage({ type: 'success', text: 'Réservation créée avec succès!' });
                }
            } else {
                setMessage({ type: 'success', text: 'Réservation créée avec succès!' });
            }

            setFormData({
                client_nom: '',
                client_prenom: '',
                client_email: '',
                client_telephone: '',
                room_id: '',
                start_date: '',
                end_date: ''
            });
            setPayNow(false);

            // Trigger a refresh of the reservation list
            window.dispatchEvent(new Event('reservationCreated'));

            if (onSuccess) {
                setTimeout(() => onSuccess(), 1500);
            }
        } catch (error) {
            let errorMessage = error.response?.data?.error || error.message || 'Échec de la création de la réservation.';

            // Check if it's a room availability error
            if (errorMessage.includes('Chambre déjà réservée') || errorMessage.includes('TRG_DISPO')) {
                errorMessage = 'Cette chambre est déjà réservée pour ces dates. Veuillez choisir une autre chambre ou d\'autres dates.';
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
                    <div className="form-section-title">Informations Client</div>
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Prénom</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.client_prenom}
                                onChange={e => setFormData({ ...formData, client_prenom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Nom</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.client_nom}
                                onChange={e => setFormData({ ...formData, client_nom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-input"
                                value={formData.client_email}
                                onChange={e => setFormData({ ...formData, client_email: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Téléphone</label>
                            <input
                                type="tel"
                                className="form-input"
                                value={formData.client_telephone}
                                onChange={e => setFormData({ ...formData, client_telephone: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <div className="form-section-title">Détails de la Réservation</div>
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Chambre</label>
                            <select
                                className="form-select"
                                value={formData.room_id}
                                onChange={e => setFormData({ ...formData, room_id: e.target.value })}
                                required
                            >
                                <option value="">Sélectionner une chambre</option>
                                {rooms.map(r => (
                                    <option key={r.ID_CHAMBRE} value={r.ID_CHAMBRE}>
                                        Chambre {r.NUMERO} ({r.TYPE}) - {r.PRIX_NUIT} MRU
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Arrivée</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.start_date}
                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Départ</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.end_date}
                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={payNow}
                                onChange={e => setPayNow(e.target.checked)}
                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                            <span style={{ fontWeight: '600' }}>Payer maintenant</span>
                        </label>
                    </div>

                    {payNow && (
                        <div>
                            <div className="form-section-title">Mode de Paiement</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                                {['CASH', 'CARTE', 'VIREMENT'].map(mode => (
                                    <button
                                        key={mode}
                                        type="button"
                                        onClick={() => setPaymentMode(mode)}
                                        className={paymentMode === mode ? 'btn btn-primary' : 'btn btn-secondary'}
                                        style={{ padding: '0.75rem' }}
                                    >
                                        {mode}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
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
                    {loading ? 'Création...' : (payNow ? 'Créer et Payer' : 'Créer la Réservation')}
                </button>
            </form>
        </div>
    );
}

export default ReservationForm;
