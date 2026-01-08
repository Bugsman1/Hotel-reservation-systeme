import React, { useState, useEffect } from 'react';
import api from '../api';

function ClientList() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredClients, setFilteredClients] = useState([]);

    useEffect(() => {
        fetchClients();
    }, []);

    useEffect(() => {
        filterClients();
    }, [clients, searchTerm]);

    const fetchClients = async () => {
        try {
            const res = await api.get('clients/');
            setClients(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching clients", error);
            setLoading(false);
        }
    };

    const filterClients = () => {
        if (searchTerm) {
            const filtered = clients.filter(c =>
                c.NOM.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.PRENOM.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.EMAIL.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (c.TELEPHONE && c.TELEPHONE.includes(searchTerm))
            );
            setFilteredClients(filtered);
        } else {
            setFilteredClients(clients);
        }
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Rechercher par nom, email ou téléphone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', maxWidth: '400px' }}
                />
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Prénom</th>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Téléphone</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.map(c => (
                            <tr key={c.ID_CLIENT}>
                                <td>#{c.ID_CLIENT}</td>
                                <td>{c.PRENOM}</td>
                                <td>{c.NOM}</td>
                                <td>{c.EMAIL}</td>
                                <td>{c.TELEPHONE || '-'}</td>
                            </tr>
                        ))}
                        {filteredClients.length === 0 && (
                            <tr>
                                <td colSpan="5" className="empty-state">
                                    {searchTerm
                                        ? 'Aucun client trouvé avec ces critères.'
                                        : 'Aucun client dans la base de données.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ marginTop: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
                Total: {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''}
            </div>
        </div>
    );
}

export default ClientList;
