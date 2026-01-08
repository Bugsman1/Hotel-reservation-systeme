import React, { useState, useEffect } from 'react';
import api from '../api';

function RoomList({ onAddRoom }) {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredRooms, setFilteredRooms] = useState([]);

    useEffect(() => {
        fetchRooms();
    }, []);

    useEffect(() => {
        filterRooms();
    }, [rooms, searchTerm]);

    const fetchRooms = async () => {
        try {
            const res = await api.get('chambres/');
            setRooms(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching rooms", error);
            setLoading(false);
        }
    };

    const filterRooms = () => {
        if (searchTerm) {
            const filtered = rooms.filter(r =>
                r.NUMERO.toString().includes(searchTerm) ||
                r.TYPE.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.HOTEL_NOM.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredRooms(filtered);
        } else {
            setFilteredRooms(rooms);
        }
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div>
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Rechercher par numéro, type ou hôtel..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ flex: 1, maxWidth: '400px' }}
                />
                <button className="btn btn-primary" onClick={onAddRoom}>
                    + Nouvelle Chambre
                </button>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Numéro</th>
                            <th>Type</th>
                            <th>Prix/Nuit (MRU)</th>
                            <th>Hôtel</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRooms.map(r => (
                            <tr key={r.ID_CHAMBRE}>
                                <td>#{r.ID_CHAMBRE}</td>
                                <td>{r.NUMERO}</td>
                                <td>{r.TYPE}</td>
                                <td>{r.PRIX_NUIT}</td>
                                <td>{r.HOTEL_NOM}</td>
                            </tr>
                        ))}
                        {filteredRooms.length === 0 && (
                            <tr>
                                <td colSpan="5" className="empty-state">
                                    {searchTerm
                                        ? 'Aucune chambre trouvée avec ces critères.'
                                        : 'Aucune chambre dans la base de données.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ marginTop: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                Total: {filteredRooms.length} chambre{filteredRooms.length > 1 ? 's' : ''}
            </div>
        </div>
    );
}

export default RoomList;
