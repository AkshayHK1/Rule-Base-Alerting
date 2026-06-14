# Data Access Audit & Insider Threat Detection - Rule-Based Alerting Engine

A full-stack application for monitoring enterprise data access events and detecting suspicious activities using configurable JSON-based rules.

## Technology Stack

### Backend
- Python Flask REST API
- SQLite (or PostgreSQL optionally)
- SQLAlchemy ORM
- Flask-JWT-Extended for authentication
- bcrypt for password hashing

### Frontend
- React.js
- Bootstrap
- Axios
- Recharts
- React Router

## Database Tables
- users
- access_events
- rules
- exceptions
- alerts
- reports

## Features

1. **User Management**
   - Login system with JWT
   - User roles: Admin, Security Analyst, Employee

2. **Access Event Monitoring**
   - Store detailed access event logs
   - Track user, timestamp, resource, action, sensitivity, rowcount, IP address

3. **Rule-Based Alerting Engine**
   - JSON-based rules stored in database
   - Dynamic rule creation/editing
   - Enable/disable rules

4. **Exception Management**
   - Allow business exceptions (department, rule, day, resource, user)

5. **Alert Management**
   - View and investigate alerts
   - Update alert status and notes

6. **Dashboard**
   - Statistics and visualizations
   - Charts: daily trends, severity distribution, department alerts
   - High-risk users

7. **Daily Reports**
   - Generate and export reports in PDF and Excel formats

## Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create a virtual environment and activate it:
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a PostgreSQL database and update the DATABASE_URL in `.env`

5. Run the application:
```bash
python run.py
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## Usage

### Default Test Accounts
- Username: `admin`, Password: `admin123` (Role: Admin)
- Username: `analyst`, Password: `analyst123` (Role: Security Analyst)
- Username: `john`, Password: `employee123` (Role: Employee)

### Sample Data
To generate 100 sample access events:
```bash
cd backend
python sample_data.py
```

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── access_event.py
│   │   │   ├── rule.py
│   │   │   ├── exception.py
│   │   │   ├── alert.py
│   │   │   └── report.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── events.py
│   │   │   ├── rules.py
│   │   │   ├── exceptions.py
│   │   │   ├── alerts.py
│   │   │   ├── reports.py
│   │   │   └── users.py
│   │   └── utils/
│   │       └── rule_engine.py
│   ├── run.py
│   ├── sample_data.py
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Alerts.jsx
    │   │   ├── Rules.jsx
    │   │   ├── Exceptions.jsx
    │   │   ├── Users.jsx
    │   │   ├── Reports.jsx
    │   │   └── Profile.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── api.js
    ├── package.json
    └── vite.config.js
```

## API Documentation

### Authentication
- `POST /api/login` - Login and get JWT token

### Events
- `GET /api/events` - Get all access events
- `POST /api/events` - Create a new access event

### Rules
- `GET /api/rules` - Get all rules
- `POST /api/rules` - Create a new rule
- `PUT /api/rules/:id` - Update a rule
- `DELETE /api/rules/:id` - Delete a rule

### Exceptions
- `GET /api/exceptions` - Get all exceptions
- `POST /api/exceptions` - Create a new exception
- `DELETE /api/exceptions/:id` - Delete an exception

### Alerts
- `GET /api/alerts` - Get all alerts
- `PUT /api/alerts/:id` - Update an alert

### Reports
- `POST /api/reports/daily` - Generate a daily report
- `GET /api/reports` - Get all reports
- `GET /api/reports/:id/excel` - Download report as Excel
- `GET /api/reports/:id/pdf` - Download report as PDF

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `PUT /api/users/:id` - Update a user
- `DELETE /api/users/:id` - Delete a user

## License
MIT
