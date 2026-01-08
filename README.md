# Hotel Reservation System

A comprehensive hotel management and reservation system built with Django REST Framework and React. This application provides a complete solution for managing hotels, rooms, reservations, clients, and revenue tracking with Oracle database integration.

## Features

### Authentication & Security
- JWT-based authentication system
- User registration and login
- Secure token management with refresh tokens
- Protected API endpoints

### Hotel Management
- Create and manage multiple hotels
- View hotel details and locations
- Track hotels by city

### Room Management
- Add and manage rooms for each hotel
- Room types: Simple, Double, Suite
- Room pricing and availability tracking
- Room number assignment

### Reservation System
- Create new reservations
- Check room availability by date range
- Manage reservation status (Confirmed, Cancelled, Completed)
- Client information management
- Automatic total price calculation

### Client Management
- Client database with contact information
- Track client reservation history
- Email and phone number storage

### Revenue Dashboard
- Real-time revenue tracking
- Revenue analytics by hotel
- Revenue breakdown by room type
- Date-based revenue filtering

### Availability Checker
- Real-time room availability search
- Filter by hotel, room type, and date range
- Visual availability status

## Tech Stack

### Backend
- **Framework:** Django 6.0
- **API:** Django REST Framework
- **Database:** Oracle Database (with SQLite for authentication)
- **Authentication:** JWT (djangorestframework-simplejwt)
- **CORS:** django-cors-headers

### Frontend
- **Framework:** React 19.2.0
- **Build Tool:** Vite 7.2.4
- **HTTP Client:** Axios
- **Routing:** React Router DOM
- **Styling:** TailwindCSS 4.1.18
- **UI:** Custom CSS with modern design

## Prerequisites

Before you begin, ensure you have the following installed:
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn
- Oracle Database (XE or higher)
- Oracle Instant Client

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Hotel_reservation_oracle.git
cd hotel-reservation-oracle
```

### 2. Backend Setup

#### Create Virtual Environment

```bash
cd backend
python -m venv venv
```

#### Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

#### Install Dependencies

```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers cx_Oracle
```

#### Configure Oracle Database

1. Create an Oracle database user:

```sql
CREATE USER hotel_user IDENTIFIED BY Hotel123;
GRANT CONNECT, RESOURCE TO hotel_user;
GRANT CREATE SESSION TO hotel_user;
GRANT UNLIMITED TABLESPACE TO hotel_user;
```

2. Update database settings in `backend/hotel_project/settings.py` if needed:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    },
    'oracle': {
        'ENGINE': 'django.db.backends.oracle',
        'NAME': 'localhost:1521/XEPDB1',
        'USER': 'hotel_user',
        'PASSWORD': 'Hotel123',
    }
}
```

#### Run Migrations

```bash
python manage.py migrate
```

#### Create Superuser

```bash
python manage.py createsuperuser
```

#### Load Sample Data (Optional)

```bash
# Connect to Oracle and run the sample_data.sql file
sqlplus hotel_user/Hotel123@localhost:1521/XEPDB1 @../sample_data.sql
```

Or use the populate script:

```bash
python populate_data.py
```

#### Start Backend Server

```bash
python manage.py runserver
```

The backend will be available at `http://localhost:8000`

### 3. Frontend Setup

#### Navigate to Frontend Directory

```bash
cd ../frontend
```

#### Install Dependencies

```bash
npm install
```

#### Configure API Endpoint

Update the API base URL in `frontend/src/api.js` if needed:

```javascript
const API_URL = 'http://localhost:8000/api';
```

#### Start Development Server

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Project Structure

```
hotel-reservation-oracle/
├── backend/
│   ├── hotel_api/
│   │   ├── migrations/
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   └── views_auth.py
│   ├── hotel_project/
│   │   ├── __init__.py
│   │   ├── asgi.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── manage.py
│   ├── populate_data.py
│   └── db.sqlite3
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AvailabilityChecker.jsx
│   │   │   ├── ClientList.jsx
│   │   │   ├── HotelForm.jsx
│   │   │   ├── HotelList.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ReservationForm.jsx
│   │   │   ├── ReservationList.jsx
│   │   │   ├── RevenueDashboard.jsx
│   │   │   ├── RoomForm.jsx
│   │   │   └── RoomList.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── sample_data.sql
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/register/` - Register new user
- `POST /api/token/` - Obtain JWT token
- `POST /api/token/refresh/` - Refresh JWT token

### Hotels
- `GET /api/hotels/` - List all hotels
- `POST /api/hotels/` - Create new hotel
- `GET /api/hotels/{id}/` - Get hotel details
- `PUT /api/hotels/{id}/` - Update hotel
- `DELETE /api/hotels/{id}/` - Delete hotel

### Rooms
- `GET /api/chambres/` - List all rooms
- `POST /api/chambres/` - Create new room
- `GET /api/chambres/{id}/` - Get room details
- `PUT /api/chambres/{id}/` - Update room
- `DELETE /api/chambres/{id}/` - Delete room
- `GET /api/chambres/disponibles/` - Check room availability

### Reservations
- `GET /api/reservations/` - List all reservations
- `POST /api/reservations/` - Create new reservation
- `GET /api/reservations/{id}/` - Get reservation details
- `PUT /api/reservations/{id}/` - Update reservation
- `DELETE /api/reservations/{id}/` - Delete reservation

### Clients
- `GET /api/clients/` - List all clients
- `POST /api/clients/` - Create new client
- `GET /api/clients/{id}/` - Get client details
- `PUT /api/clients/{id}/` - Update client
- `DELETE /api/clients/{id}/` - Delete client

### Revenue
- `GET /api/revenus/` - Get revenue statistics

## Usage

### Creating a Reservation

1. Navigate to the **Reservations** tab
2. Click **+ Nouvelle Réservation**
3. Select a hotel and room
4. Enter client information
5. Choose check-in and check-out dates
6. Submit the form

### Checking Room Availability

1. Navigate to the **Disponibilité** tab
2. Select a hotel
3. Choose room type (optional)
4. Select date range
5. Click **Vérifier** to see available rooms

### Managing Hotels and Rooms

1. Navigate to **Hôtels** or **Chambres** tab
2. View existing entries
3. Add new hotels/rooms using the form
4. Edit or delete existing entries

### Viewing Revenue

1. Navigate to the **Revenus** tab
2. View total revenue statistics
3. Filter by hotel or date range
4. Analyze revenue by room type

## Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
DATABASE_NAME=localhost:1521/XEPDB1
DATABASE_USER=hotel_user
DATABASE_PASSWORD=Hotel123
```

### CORS Settings

Update `ALLOWED_HOSTS` and CORS settings in `settings.py` for production:

```python
ALLOWED_HOSTS = ['yourdomain.com']
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",
]
```

## Testing

### Backend Tests

```bash
cd backend
python manage.py test
```

### Frontend Tests

```bash
cd frontend
npm run test
```

## Building for Production

### Frontend Build

```bash
cd frontend
npm run build
```

The production-ready files will be in the `dist/` directory.

### Backend Deployment

1. Set `DEBUG = False` in settings.py
2. Configure static files collection
3. Set up a production WSGI server (Gunicorn, uWSGI)
4. Configure reverse proxy (Nginx, Apache)

## Roadmap

- Add payment integration
- Implement email notifications
- Add multi-language support
- Create mobile application
- Add reporting and analytics dashboard
- Implement booking calendar view
- Add customer reviews and ratings
- Integrate with third-party booking platforms
