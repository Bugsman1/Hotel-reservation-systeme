import React, { useState, useEffect } from 'react';
import api from '../api';

function HotelList({ onAddHotel }) {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredHotels, setFilteredHotels] = useState([]);

    useEffect(() => {
        fetchHotels();
    }, []);

    useEffect(() => {
        filterHotels();
    }, [hotels, searchTerm]);

    const fetchHotels = async () => {
        try {
            const res = await api.get('hotels/');
            setHotels(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching hotels", error);
            setLoading(false);
        }
    };

    const filterHotels = () => {
        if (searchTerm) {
            const filtered = hotels.filter(h =>
                h.NOM.toLowerCase().includes(searchTerm.toLowerCase()) ||
                h.VILLE.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredHotels(filtered);
        } else {
            setFilteredHotels(hotels);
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
                    placeholder="Rechercher par nom ou ville..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ flex: 1, maxWidth: '400px' }}
                />
                <button className="btn btn-primary" onClick={onAddHotel}>
                    + Nouvel Hôtel
                </button>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nom</th>
                            <th>Ville</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredHotels.map(h => (
                            <tr key={h.ID_HOTEL}>
                                <td>#{h.ID_HOTEL}</td>
                                <td>{h.NOM}</td>
                                <td>{h.VILLE}</td>
                            </tr>
                        ))}
                        {filteredHotels.length === 0 && (
                            <tr>
                                <td colSpan="3" className="empty-state">
                                    {searchTerm
                                        ? 'Aucun hôtel trouvé avec ces critères.'
                                        : 'Aucun hôtel dans la base de données.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ marginTop: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                Total: {filteredHotels.length} hôtel{filteredHotels.length > 1 ? 's' : ''}
            </div>
        </div>
    );
}

export default HotelList;
