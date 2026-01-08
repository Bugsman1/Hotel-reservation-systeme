import React, { useState, useEffect } from 'react';
import api from '../api';

function PaymentForm() {
    const [reservations, setReservations] = useState([]);
    const [selectedRes, setSelectedRes] = useState('');
    const [mode, setMode] = useState('CASH');
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchPendingReservations();
    }, []);

    const fetchPendingReservations = async () => {
        try {
            const res = await api.get('reservations/');
            const pending = res.data.filter(r => !r.TOTAL_PAID && r.STATUT !== 'ANNULEE');
            setReservations(pending);
        } catch (error) {
            console.error("Error fetching reservations", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            await api.post('paiements/', {
                reservation_id: selectedRes,
                mode: mode
            });
            setMessage({ type: 'success', text: '✓ Payment processed successfully!' });
            setSelectedRes('');
            fetchPendingReservations();
        } catch (error) {
            setMessage({
                type: 'error',
                text: '✗ ' + (error.response?.data?.error || 'Payment failed.')
            });
        }
        setLoading(false);
    };

    return (
        <div className="form-card payment-card">
            {message && (
                <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                    {message.text}
                </div>
            )}

            {reservations.length === 0 ? (
                <div className="empty-state">
                    No unpaid reservations available.
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Select Reservation</label>
                        <select
                            className="form-select"
                            value={selectedRes}
                            onChange={e => setSelectedRes(e.target.value)}
                            required
                        >
                            <option value="">-- Choose Reservation --</option>
                            {reservations.map(r => (
                                <option key={r.ID_RESERVATION} value={r.ID_RESERVATION}>
                                    #{r.ID_RESERVATION} - {r.CLIENT_NAME} ({new Date(r.DATE_DEBUT).toLocaleDateString()}) - Room {r.ROOM_NUMBER}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label className="form-label">Payment Mode</label>
                        <div className="payment-modes">
                            {['CASH', 'CARTE', 'VIREMENT'].map(m => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => setMode(m)}
                                    className={`mode-btn ${mode === m ? 'active' : ''}`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !selectedRes}
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                    >
                        {loading ? 'Processing...' : 'Confirm Payment'}
                    </button>
                </form>
            )}
        </div>
    );
}

export default PaymentForm;
