import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import MyBookings from './MyBookings.jsx';
import Rooms from './Rooms.jsx';
import './styles.css';

const TITLES = {
  rooms: 'Phòng họp',
  book: 'Đặt phòng họp',
  my: 'Lịch của tôi',
};

const DEFAULT_COLLEAGUES = ['Nam', 'Hà', 'Lan', 'Minh', 'Tú'];

function App() {
  const [screen, setScreen] = useState('rooms');
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [currentUser, setCurrentUser] = useState('Nam');
  const [colleagues, setColleagues] = useState(DEFAULT_COLLEAGUES);

  useEffect(() => {
    fetch('/api/colleagues')
      .then((response) => (response.ok ? response.json() : DEFAULT_COLLEAGUES))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setColleagues(data);
      })
      .catch(() => {});
  }, []);

  const handleBookRoom = (roomId) => {
    setSelectedRoomId(roomId ?? null);
    setScreen('book');
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>{TITLES[screen]}</h1>
        <div className="app-header-controls">
          <nav className="app-nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={screen === 'rooms' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={screen === 'book' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('book')}
            >
              Đặt phòng
            </button>
            <button
              type="button"
              className={screen === 'my' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setScreen('my')}
            >
              Lịch của tôi
            </button>
          </nav>
          <label className="user-switcher">
            <span>Người dùng</span>
            <select
              aria-label="Chọn người dùng hiện tại"
              value={currentUser}
              onChange={(event) => setCurrentUser(event.target.value)}
            >
              {colleagues.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
      {screen === 'book' && <BookingForm initialRoomId={selectedRoomId} currentUser={currentUser} />}
      {screen === 'my' && (
        <MyBookings
          currentUser={currentUser}
          colleagues={colleagues}
          onBookRoom={() => handleBookRoom()}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
