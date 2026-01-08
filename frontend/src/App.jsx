import React, { useState, useEffect } from 'react';
import ReservationForm from './components/ReservationForm';
import ReservationList from './components/ReservationList';
import RevenueDashboard from './components/RevenueDashboard';
import ClientList from './components/ClientList';
import RoomList from './components/RoomList';
import RoomForm from './components/RoomForm';
import HotelList from './components/HotelList';
import HotelForm from './components/HotelForm';
import AvailabilityChecker from './components/AvailabilityChecker';
import Login from './components/Login';
import './index.css';

function App() {
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [currentView, setCurrentView] = useState('reservations');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1>Gestion Hôtelière</h1>
          <p>Système de Réservation</p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleLogout}
          style={{
            marginLeft: 'auto',
            padding: '0.5rem 1rem',
            display: 'flex',
            alignItems: 'center'
          }}
          title="Déconnexion"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </header>

      <div className="dashboard">
        <div className="dashboard-header">
          <h2 className="dashboard-title">
            {currentView === 'reservations' && 'Réservations'}
            {currentView === 'revenue' && 'Revenus'}
            {currentView === 'clients' && 'Clients'}
            {currentView === 'rooms' && 'Chambres'}
            {currentView === 'hotels' && 'Hôtels'}
            {currentView === 'availability' && 'Disponibilité'}
          </h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              className={currentView === 'reservations' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('reservations')}
            >
              Réservations
            </button>
            <button
              className={currentView === 'availability' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('availability')}
            >
              Disponibilité
            </button>
            <button
              className={currentView === 'hotels' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('hotels')}
            >
              Hôtels
            </button>
            <button
              className={currentView === 'rooms' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('rooms')}
            >
              Chambres
            </button>
            <button
              className={currentView === 'clients' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('clients')}
            >
              Clients
            </button>
            <button
              className={currentView === 'revenue' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setCurrentView('revenue')}
            >
              Revenus
            </button>
            {currentView === 'reservations' && (
              <button
                className="btn btn-primary"
                onClick={() => setShowReservationModal(true)}
              >
                + Nouvelle Réservation
              </button>
            )}
          </div>
        </div>

        {currentView === 'reservations' && <ReservationList />}
        {currentView === 'revenue' && <RevenueDashboard />}
        {currentView === 'clients' && <ClientList />}
        {currentView === 'rooms' && <RoomList onAddRoom={() => setShowRoomModal(true)} />}
        {currentView === 'hotels' && <HotelList onAddHotel={() => setShowHotelModal(true)} />}
        {currentView === 'availability' && <AvailabilityChecker />}
      </div>

      {showReservationModal && (
        <div className="modal-overlay" onClick={() => setShowReservationModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Nouvelle Réservation</h3>
              <button
                className="modal-close"
                onClick={() => setShowReservationModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <ReservationForm onSuccess={() => setShowReservationModal(false)} />
            </div>
          </div>
        </div>
      )}

      {showRoomModal && (
        <div className="modal-overlay" onClick={() => setShowRoomModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Nouvelle Chambre</h3>
              <button
                className="modal-close"
                onClick={() => setShowRoomModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <RoomForm onSuccess={() => {
                setShowRoomModal(false);
                window.location.reload();
              }} />
            </div>
          </div>
        </div>
      )}

      {showHotelModal && (
        <div className="modal-overlay" onClick={() => setShowHotelModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Nouvel Hôtel</h3>
              <button
                className="modal-close"
                onClick={() => setShowHotelModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <HotelForm onSuccess={() => {
                setShowHotelModal(false);
                window.location.reload();
              }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
