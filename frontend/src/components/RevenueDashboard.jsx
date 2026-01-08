import React, { useState, useEffect } from 'react';
import api from '../api';

function RevenueDashboard() {
    const [revenues, setRevenues] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRevenues();
    }, []);

    const fetchRevenues = async () => {
        try {
            const res = await api.get('revenus/');
            setRevenues(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching revenues", error);
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    const totalRevenue = revenues.reduce((acc, curr) => acc + (curr.TOTAL || 0), 0);

    return (
        <div>
            {/* Stats Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                <div className="stat-card">
                    <div className="stat-label">Revenu Total</div>
                    <div className="stat-value">{totalRevenue.toLocaleString('fr-FR')} MRU</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Hôtels Actifs</div>
                    <div className="stat-value">{revenues.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Revenu Moyen</div>
                    <div className="stat-value">
                        {revenues.length > 0 ? Math.round(totalRevenue / revenues.length).toLocaleString('fr-FR') : 0} MRU
                    </div>
                </div>
            </div>

            {/* Revenue Table */}
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Hôtel</th>
                            <th style={{ textAlign: 'right' }}>Revenu (MRU)</th>
                            <th style={{ textAlign: 'right' }}>% du Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {revenues.map((r, idx) => (
                            <tr key={idx}>
                                <td><strong>{r.NOM}</strong></td>
                                <td style={{ textAlign: 'right', fontWeight: '600' }}>
                                    {(r.TOTAL || 0).toLocaleString('fr-FR')}
                                </td>
                                <td style={{ textAlign: 'right', color: '#666' }}>
                                    {totalRevenue > 0 ? ((r.TOTAL / totalRevenue) * 100).toFixed(1) : 0}%
                                </td>
                            </tr>
                        ))}
                        {revenues.length === 0 && (
                            <tr>
                                <td colSpan="3" className="empty-state">
                                    Aucune donnée de revenu disponible.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default RevenueDashboard;
