# Team Fund Manager

A full-stack web application for managing team funds with role-based access control. Admin users can add, top up, debit, and delete transactions, while viewer users have read-only access to view all transactions.

## Tech Stack

- **Frontend**: React 18 with Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing

## Features

### Admin Features
- Login with admin credentials
- Add money to fund (initial deposit)
- Top up fund (add more money)
- Debit from fund
- Delete/void transactions
- View all transactions with filters
- Create and manage users
- Real-time balance tracking

### Viewer Features
- Login with viewer credentials
- View all transactions (read-only)
- See current fund balance
- Filter transactions by type and search
- View fund statistics

## Project Structure

```
moneytracker/
├── backend/              # Express backend
│   ├── src/
│   │   ├── config/      # Database configuration
│   │   ├── controllers/ # Route controllers
│   │   ├── middleware/  # Auth, validation, error handling
│   │   ├── models/      # Sequelize models
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── server.js    # Entry point
│   ├── migrations/      # Database migrations
│   └── seeders/         # Seed data
│
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API service
│   │   ├── context/     # React context (Auth)
│   │   └── App.jsx      # Main app component
│   └── index.html
│
├── database/            # Database schema
└── docs/               # Documentation
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Database Setup

1. Install PostgreSQL if not already installed
2. Create a new database:
```sql
CREATE DATABASE team_fund_db;
```

3. Update database credentials in `backend/.env`

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
npm run migrate

# Seed default users (admin/admin123, viewer/viewer123)
npm run seed

# Start backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## Default Credentials

After running the seeder, you can login with:

**Admin User:**
- Username: `admin`
- Password: `admin123`

**Viewer User:**
- Username: `viewer`
- Password: `viewer123`

## API Documentation

See [docs/API.md](docs/API.md) for complete API documentation.

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=team_fund_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRE=24h
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm run seed` - Seed default data
- `npm test` - Run tests

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication
- Role-based access control (RBAC)
- Input validation with express-validator
- SQL injection prevention (parameterized queries)
- CORS configuration
- Helmet.js for security headers
- Rate limiting on login endpoint

## Database Schema

### Users Table
- id (UUID, Primary Key)
- username (Unique, Not Null)
- password (Hashed, Not Null)
- role (ENUM: 'admin', 'viewer')
- created_at, updated_at

### Transactions Table
- id (UUID, Primary Key)
- transaction_type (ENUM: 'add', 'topup', 'debit', 'delete')
- amount (Decimal)
- description (Text)
- current_balance (Decimal)
- created_by (Foreign Key → users.id)
- created_at, updated_at

### Fund Summary Table
- id (Integer, Always 1)
- total_balance (Decimal)
- last_updated (Timestamp)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the ISC License.
