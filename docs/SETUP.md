# Setup Guide

This guide will help you set up and run the Team Fund Manager application.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** (comes with Node.js) or **yarn**

## Step 1: Clone or Download the Project

```bash
# If you have the project in a git repository
git clone <repository-url>
cd moneytracker

# Or if you have the project folder
cd moneytracker
```

## Step 2: PostgreSQL Database Setup

### Option A: Using psql Command Line

1. Open PostgreSQL command line:
```bash
psql -U postgres
```

2. Create the database:
```sql
CREATE DATABASE team_fund_db;
```

3. Exit psql:
```sql
\q
```

### Option B: Using pgAdmin

1. Open pgAdmin
2. Right-click on "Databases"
3. Select "Create" → "Database"
4. Enter name: `team_fund_db`
5. Click "Save"

## Step 3: Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` file with your database credentials:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=team_fund_db
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD

JWT_SECRET=team_fund_secret_key_2024_change_in_production
JWT_EXPIRE=24h

CORS_ORIGIN=http://localhost:3000
```

5. Run database migrations:
```bash
npm run migrate
```

6. Seed default users:
```bash
npm run seed
```

This will create two default users:
- Admin: username=`admin`, password=`admin123`
- Viewer: username=`viewer`, password=`viewer123`

7. Start the backend server:
```bash
npm run dev
```

You should see:
```
✅ Database connection established successfully.
✅ Database models synchronized
🚀 Server running on port 5000 in development mode
```

## Step 4: Frontend Setup

1. Open a new terminal and navigate to frontend directory:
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

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

## Step 5: Access the Application

1. Open your browser and go to: `http://localhost:3000`

2. Login with default credentials:

**Admin User:**
- Username: `admin`
- Password: `admin123`
- Access: Full control (add, topup, debit, delete transactions, manage users)

**Viewer User:**
- Username: `viewer`
- Password: `viewer123`
- Access: Read-only (view transactions and balance)

## Troubleshooting

### Database Connection Error

If you see database connection errors:

1. Verify PostgreSQL is running:
```bash
# On Windows (in Services)
# On Mac/Linux
pg_ctl status
```

2. Check database credentials in `backend/.env`

3. Ensure the database exists:
```bash
psql -U postgres -l
```

### Port Already in Use

If port 5000 or 3000 is already in use:

**Backend:**
- Edit `backend/.env` and change `PORT=5000` to another port
- Update `frontend/.env` to match: `VITE_API_URL=http://localhost:NEW_PORT/api`

**Frontend:**
- Edit `frontend/vite.config.js` and change the port number

### Module Not Found Errors

If you see module not found errors:

1. Delete node_modules and reinstall:
```bash
# In backend directory
rm -rf node_modules
npm install

# In frontend directory
rm -rf node_modules
npm install
```

### Migration Errors

If migrations fail:

1. Drop and recreate the database:
```sql
DROP DATABASE team_fund_db;
CREATE DATABASE team_fund_db;
```

2. Run migrations again:
```bash
npm run migrate
```

## Production Deployment

### Backend

1. Set environment to production in `.env`:
```env
NODE_ENV=production
```

2. Build and start:
```bash
npm start
```

### Frontend

1. Build the production bundle:
```bash
npm run build
```

2. Serve the `dist` folder using a static file server or deploy to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

### Database

For production, consider:
- Using a managed PostgreSQL service (AWS RDS, DigitalOcean, Heroku Postgres)
- Regular backups
- Connection pooling
- SSL connections

## Next Steps

1. **Change Default Passwords**: After first login, create new admin users and delete the default ones
2. **Secure JWT Secret**: Change the JWT_SECRET in production to a strong random value
3. **Enable HTTPS**: Use SSL/TLS certificates in production
4. **Set Up Monitoring**: Add logging and monitoring tools
5. **Regular Backups**: Set up automated database backups

## Additional Commands

### Backend

```bash
# Run in production mode
npm start

# Run tests
npm test

# View logs in development
npm run dev
```

### Frontend

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Support

If you encounter any issues:

1. Check the console logs in the browser (F12 → Console)
2. Check the backend terminal for error messages
3. Review the setup steps above
4. Check the PostgreSQL logs

For additional help, refer to:
- [API Documentation](./API.md)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [React Documentation](https://react.dev/)
- [Express Documentation](https://expressjs.com/)
