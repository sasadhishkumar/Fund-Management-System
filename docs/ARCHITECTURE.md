# Team Fund Manager - Technical Architecture

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           React 18 Application (Port 3000)           │  │
│  │                                                      │  │
│  │  ├─ Login Page                                      │  │
│  │  ├─ Protected Routes                                │  │
│  │  ├─ Admin Dashboard                                 │  │
│  │  ├─ Transaction Viewer                              │  │
│  │  └─ User Management                                 │  │
│  │                                                      │  │
│  │  Components:                                        │  │
│  │  • AuthContext (JWT token management)              │  │
│  │  • ProtectedRoute (Route guards)                   │  │
│  │  • Navbar (Navigation)                             │  │
│  │  • API Service (Axios interceptors)                │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        │ HTTP/HTTPS
                        │ REST API Calls
                        │ JWT Token in Headers
                        │
┌───────────────────────▼──────────────────────────────────────┐
│                      API GATEWAY LAYER                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Express.js Server (Port 5000)                │  │
│  │                                                      │  │
│  │  Middleware Stack:                                  │  │
│  │  ┌────────────────────────────────────────────┐    │  │
│  │  │ 1. CORS                                    │    │  │
│  │  │ 2. Helmet (Security Headers)               │    │  │
│  │  │ 3. Rate Limiter                            │    │  │
│  │  │ 4. Body Parser                             │    │  │
│  │  │ 5. Morgan (Logger)                         │    │  │
│  │  │ 6. JWT Verification                        │    │  │
│  │  │ 7. RBAC Authorization                      │    │  │
│  │  │ 8. Input Validation                        │    │  │
│  │  │ 9. Error Handler                           │    │  │
│  │  └────────────────────────────────────────────┘    │  │
│  │                                                      │  │
│  │  API Routes:                                        │  │
│  │  • /api/auth/*      → authController              │  │
│  │  • /api/transactions/* → transactionController    │  │
│  │  • /api/fund/*      → fundController              │  │
│  │  • /api/users/*     → userController              │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        │ Sequelize ORM
                        │ Parameterized Queries
                        │
┌───────────────────────▼──────────────────────────────────────┐
│                     DATABASE LAYER                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │    PostgreSQL 15 (Docker Container - Port 5433)     │  │
│  │                                                      │  │
│  │  Tables:                                            │  │
│  │  ┌────────────────────────────────────────────┐    │  │
│  │  │ users                                      │    │  │
│  │  │ ├─ id (UUID, PK)                          │    │  │
│  │  │ ├─ username (Unique, NOT NULL)            │    │  │
│  │  │ ├─ password (bcrypt hashed)               │    │  │
│  │  │ ├─ role (ENUM: admin/viewer)              │    │  │
│  │  │ └─ timestamps                              │    │  │
│  │  └────────────────────────────────────────────┘    │  │
│  │                                                      │  │
│  │  ┌────────────────────────────────────────────┐    │  │
│  │  │ transactions                               │    │  │
│  │  │ ├─ id (UUID, PK)                          │    │  │
│  │  │ ├─ transaction_type (ENUM)                │    │  │
│  │  │ ├─ amount (DECIMAL)                       │    │  │
│  │  │ ├─ description (TEXT)                     │    │  │
│  │  │ ├─ current_balance (DECIMAL)              │    │  │
│  │  │ ├─ created_by (FK → users.id)            │    │  │
│  │  │ └─ timestamps                              │    │  │
│  │  └────────────────────────────────────────────┘    │  │
│  │                                                      │  │
│  │  ┌────────────────────────────────────────────┐    │  │
│  │  │ fund_summary                               │    │  │
│  │  │ ├─ id (1, PK - Singleton)                 │    │  │
│  │  │ ├─ total_balance (DECIMAL)                │    │  │
│  │  │ └─ last_updated (TIMESTAMP)               │    │  │
│  │  └────────────────────────────────────────────┘    │  │
│  │                                                      │  │
│  │  Indexes:                                           │  │
│  │  • transactions.created_at (DESC)                  │  │
│  │  • transactions.transaction_type                   │  │
│  │  • transactions.created_by                         │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Authentication Flow

```
User → Login Page
  ↓
  Enters username/password
  ↓
POST /api/auth/login
  ↓
Backend validates credentials
  ↓
bcrypt.compare(password, hashedPassword)
  ↓
Generate JWT token
  ↓
Return token + user data
  ↓
Frontend stores token in localStorage
  ↓
Redirect to dashboard
  ↓
All subsequent requests include:
Authorization: Bearer <token>
```

### 2. Transaction Creation Flow (Admin)

```
Admin → Admin Dashboard
  ↓
Fills transaction form
  ↓
POST /api/transactions
  ↓
Middleware: Verify JWT
  ↓
Middleware: Check isAdmin
  ↓
Middleware: Validate input
  ↓
Controller: Start DB transaction
  ↓
Get current fund_summary
  ↓
Calculate new balance
  ↓
Create transaction record
  ↓
Update fund_summary
  ↓
Commit DB transaction
  ↓
Return success response
  ↓
Frontend updates UI
```

### 3. View Transactions Flow (Viewer)

```
Viewer → Transaction Page
  ↓
GET /api/transactions?page=1&limit=10
  ↓
Middleware: Verify JWT
  ↓
Middleware: Check isViewerOrAdmin
  ↓
Controller: Query transactions
  ↓
Apply filters (type, date, search)
  ↓
Join with users table
  ↓
Order by created_at DESC
  ↓
Apply pagination
  ↓
Return transactions + metadata
  ↓
Frontend renders table
```

---

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────┐
│       Security Layers                    │
├─────────────────────────────────────────┤
│ 1. Password Security                     │
│    • bcrypt hashing (10 salt rounds)    │
│    • Never store plain passwords         │
│    • Password validation (min 6 chars)   │
├─────────────────────────────────────────┤
│ 2. Token Security                        │
│    • JWT with secret key                 │
│    • 24-hour expiration                  │
│    • Stored in localStorage              │
│    • Sent in Authorization header        │
├─────────────────────────────────────────┤
│ 3. Authorization                         │
│    • authenticate middleware             │
│    • isAdmin middleware                  │
│    • isViewerOrAdmin middleware          │
│    • Route-level protection              │
├─────────────────────────────────────────┤
│ 4. Input Validation                      │
│    • express-validator                   │
│    • Sanitization                        │
│    • Type checking                       │
│    • Length constraints                  │
├─────────────────────────────────────────┤
│ 5. Database Security                     │
│    • Parameterized queries (Sequelize)   │
│    • No raw SQL injection risk           │
│    • Foreign key constraints             │
│    • Transaction rollback on errors      │
├─────────────────────────────────────────┤
│ 6. HTTP Security                         │
│    • Helmet.js headers                   │
│    • CORS whitelist                      │
│    • Rate limiting (5 login/15min)       │
│    • HTTPS ready                         │
└─────────────────────────────────────────┘
```

---

## Component Architecture

### Frontend Component Tree

```
App
├── AuthProvider (Context)
│   └── Router
│       ├── Navbar
│       │   ├── Logo/Brand
│       │   ├── Navigation Links
│       │   └── User Info + Logout
│       │
│       └── Routes
│           ├── /login
│           │   └── Login
│           │       ├── Login Form
│           │       └── Error Display
│           │
│           ├── /transactions (Protected)
│           │   └── TransactionView
│           │       ├── Balance Card
│           │       ├── Stats Grid
│           │       ├── Filters
│           │       ├── Transactions Table
│           │       └── Pagination
│           │
│           ├── /admin (Protected, Admin Only)
│           │   └── AdminDashboard
│           │       ├── Balance Overview
│           │       ├── Create Transaction Form
│           │       └── Recent Transactions
│           │
│           └── /users (Protected, Admin Only)
│               └── Users
│                   ├── Create User Form
│                   └── Users Table
```

### Backend Module Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Sequelize connection
│   │
│   ├── models/
│   │   ├── User.js              # User model + hooks
│   │   ├── Transaction.js       # Transaction model
│   │   ├── FundSummary.js       # Fund summary model
│   │   └── index.js             # Associations
│   │
│   ├── controllers/
│   │   ├── authController.js    # Login, logout, me
│   │   ├── transactionController.js  # CRUD operations
│   │   ├── fundController.js    # Balance, stats
│   │   └── userController.js    # User management
│   │
│   ├── middleware/
│   │   ├── auth.js              # JWT verification, RBAC
│   │   ├── validators.js        # Input validation
│   │   └── errorHandler.js      # Error middleware
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── fundRoutes.js
│   │   └── userRoutes.js
│   │
│   └── server.js                # Express app setup
│
├── migrations/
│   └── run.js                   # Create tables
│
└── seeders/
    └── run.js                   # Default users
```

---

## Technology Justification

### Why React?
- Component reusability
- Virtual DOM performance
- Rich ecosystem
- Easy state management with Context API
- Strong community support

### Why Express.js?
- Lightweight and flexible
- Middleware architecture
- Easy routing
- Large middleware ecosystem
- Node.js ecosystem integration

### Why PostgreSQL?
- ACID compliance
- Strong data integrity
- Foreign key constraints
- Transaction support
- Scalable for growth
- JSON support for future flexibility

### Why JWT?
- Stateless authentication
- Scalable (no server-side sessions)
- Works well with SPAs
- Can be used across microservices
- Industry standard

### Why Sequelize ORM?
- Protection against SQL injection
- Easy model relationships
- Migration support
- Database agnostic (can switch DBs)
- Validation built-in

### Why Docker?
- Consistent development environment
- Easy database setup
- Version control for infrastructure
- Production parity
- Quick teardown/setup

---

## Performance Optimizations

1. **Database:**
   - Indexes on frequently queried columns
   - Connection pooling (max 5)
   - Efficient JOIN queries
   - Pagination for large datasets

2. **Backend:**
   - Rate limiting to prevent abuse
   - Caching fund summary (single record)
   - Transaction-based operations
   - Lazy loading relationships

3. **Frontend:**
   - Vite for fast builds
   - Component lazy loading ready
   - Axios interceptors (no repetitive code)
   - Context API (no prop drilling)

---

## Scalability Considerations

### Current Architecture Supports:

1. **Horizontal Scaling:**
   - Stateless API (JWT tokens)
   - No server-side sessions
   - Can add load balancer

2. **Database Scaling:**
   - PostgreSQL replication ready
   - Connection pooling configured
   - Indexed for query performance

3. **Caching Layer (Future):**
   - Redis for session management
   - Cache fund balance
   - Cache user permissions

4. **Microservices (Future):**
   - Auth service
   - Transaction service
   - Notification service
   - Reporting service

---

## Error Handling Strategy

### Three-Tier Error Handling:

1. **Client-Side:**
   - Form validation
   - User-friendly messages
   - Loading states
   - Network error handling

2. **Server-Side:**
   - Express error middleware
   - Sequelize validation errors
   - Custom error classes
   - Consistent error format

3. **Database-Level:**
   - Constraints
   - Foreign keys
   - Transaction rollbacks
   - Integrity checks

---

## Deployment Architecture (Production Ready)

```
┌─────────────────────────────────────┐
│         Load Balancer (Nginx)       │
│              HTTPS/SSL              │
└──────────┬──────────────────────────┘
           │
    ┌──────┴──────┐
    ▼             ▼
┌────────┐    ┌────────┐
│ API    │    │ API    │
│ Server │    │ Server │
│ (PM2)  │    │ (PM2)  │
└────┬───┘    └────┬───┘
     │             │
     └──────┬──────┘
            ▼
    ┌───────────────┐
    │  PostgreSQL   │
    │   (Primary)   │
    └───────┬───────┘
            │
    ┌───────┴───────┐
    ▼               ▼
┌─────────┐   ┌─────────┐
│Replica 1│   │Replica 2│
└─────────┘   └─────────┘
```

### Production Checklist:
- ✅ Environment variables
- ✅ HTTPS/SSL certificates
- ✅ Database backups
- ✅ Error logging (Winston/Bunyan)
- ✅ Monitoring (PM2/New Relic)
- ✅ Rate limiting configured
- ✅ CORS properly configured
- ✅ Security headers (Helmet)
- ✅ Database connection pooling
- ✅ API documentation (Swagger ready)
