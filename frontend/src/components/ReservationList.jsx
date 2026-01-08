import React, { useState, useEffect } from 'react';
import api from '../api';

function ReservationList() {
    const [reservations, setReservations] = useState([]);
    const [filteredReservations, setFilteredReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [paymentMode, setPaymentMode] = useState('CASH');
    const [processingPayment, setProcessingPayment] = useState(false);

    useEffect(() => {
        fetchReservations();
        const interval = setInterval(fetchReservations, 5000);

        // Listen for reservation creation events
        const handleReservationCreated = () => {
            fetchReservations();
        };
        window.addEventListener('reservationCreated', handleReservationCreated);

        return () => {
            clearInterval(interval);
            window.removeEventListener('reservationCreated', handleReservationCreated);
        };
    }, []);

    useEffect(() => {
        filterReservations();
    }, [reservations, searchTerm, statusFilter]);

    const fetchReservations = async () => {
        try {
            const res = await api.get('reservations/');
            setReservations(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching reservations", error);
            setLoading(false);
        }
    };

    const filterReservations = () => {
        let filtered = reservations;

        // Filter by status
        if (statusFilter !== 'ALL') {
            filtered = filtered.filter(r => r.STATUT === statusFilter);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(r =>
                r.CLIENT_NAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.ROOM_NUMBER.toString().includes(searchTerm) ||
                r.ID_RESERVATION.toString().includes(searchTerm)
            );
        }

        setFilteredReservations(filtered);
    };

    const handlePayment = async () => {
        if (!selectedReservation) return;

        setProcessingPayment(true);
        try {
            await api.post('paiements/', {
                reservation_id: selectedReservation.ID_RESERVATION,
                mode: paymentMode
            });
            setShowPaymentModal(false);
            setSelectedReservation(null);
            fetchReservations();
        } catch (error) {
            alert('Erreur: ' + (error.response?.data?.error || 'Échec du paiement'));
        }
        setProcessingPayment(false);
    };

    const handleCancel = async (reservationId) => {
        if (!confirm('Voulez-vous vraiment annuler cette réservation?')) return;

        try {
            await api.post(`reservations/${reservationId}/cancel/`);
            fetchReservations();
        } catch (error) {
            alert('Erreur: ' + (error.response?.data?.error || 'Échec de l\'annulation'));
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            'CONFIRMEE': 'badge-success',
            'EN_ATTENTE': 'badge-warning',
            'ANNULEE': 'badge-danger',
            'TERMINEE': 'badge-info'
        };
        return badges[status] || 'badge-info';
    };

    if (loading && reservations.length === 0) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div>
            {/* Search and Filter Bar */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Rechercher par client, chambre ou ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ flex: 1, minWidth: '250px' }}
                />
                <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{ minWidth: '150px' }}
                >
                    <option value="ALL">Tous les statuts</option>
                    <option value="EN_ATTENTE">En attente</option>
                    <option value="CONFIRMEE">Confirmée</option>
                    <option value="ANNULEE">Annulée</option>
                    <option value="TERMINEE">Terminée</option>
                </select>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Client</th>
                            <th>Chambre</th>
                            <th>Arrivée</th>
                            <th>Départ</th>
                            <th>Statut</th>
                            <th>Paiement</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredReservations.map(r => (
                            <tr key={r.ID_RESERVATION}>
                                <td>#{r.ID_RESERVATION}</td>
                                <td>{r.CLIENT_NAME}</td>
                                <td>Chambre {r.ROOM_NUMBER}</td>
                                <td>{new Date(r.DATE_DEBUT).toLocaleDateString('fr-FR')}</td>
                                <td>{new Date(r.DATE_FIN).toLocaleDateString('fr-FR')}</td>
                                <td>
                                    <span className={`badge ${getStatusBadge(r.STATUT)}`}>
                                        {r.STATUT}
                                    </span>
                                </td>
                                <td>
                                    {r.TOTAL_PAID ? (
                                        <span className="badge badge-success">
                                            {r.TOTAL_PAID} MRU
                                        </span>
                                    ) : (
                                        <span className="badge badge-warning">En attente</span>
                                    )}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {!r.TOTAL_PAID && r.STATUT === 'EN_ATTENTE' && (
                                            <button
                                                className="btn-action btn-action-success"
                                                onClick={() => {
                                                    setSelectedReservation(r);
                                                    setShowPaymentModal(true);
                                                }}
                                                title="Payer"
                                            >
                                                Payer
                                            </button>
                                        )}
                                        {r.STATUT !== 'ANNULEE' && r.STATUT !== 'TERMINEE' && (
                                            <button
                                                className="btn-action btn-action-danger"
                                                onClick={() => handleCancel(r.ID_RESERVATION)}
                                                title="Annuler"
                                            >
                                                Annuler
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredReservations.length === 0 && (
                            <tr>
                                <td colSpan="8" className="empty-state">
                                    {searchTerm || statusFilter !== 'ALL'
                                        ? 'Aucune réservation trouvée avec ces critères.'
                                        : 'Aucune réservation. Cliquez sur "Nouvelle Réservation" pour en créer une.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && selectedReservation && (
                <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">Traiter le Paiement</h3>
                            <button className="modal-close" onClick={() => setShowPaymentModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div style={{ marginBottom: '1.5rem' }}>
                                <p><strong>Réservation:</strong> #{selectedReservation.ID_RESERVATION}</p>
                                <p><strong>Client:</strong> {selectedReservation.CLIENT_NAME}</p>
                                <p><strong>Chambre:</strong> {selectedReservation.ROOM_NUMBER}</p>
                            </div>

                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Mode de Paiement</label>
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

                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={handlePayment}
                                disabled={processingPayment}
                            >
                                {processingPayment ? 'Traitement...' : 'Confirmer le Paiement'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ReservationList;
