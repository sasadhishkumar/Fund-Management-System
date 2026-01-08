# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### POST /auth/login
Login user and get JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "username": "admin",
      "role": "admin"
    }
  }
}
```

### GET /auth/me
Get current user information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "admin",
      "role": "admin",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### POST /auth/logout
Logout user (client-side token removal).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Logout successful. Please remove token from client."
}
```

---

## Transaction Endpoints

### GET /transactions
Get all transactions with pagination and filters.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (number, default: 1) - Page number
- `limit` (number, default: 10) - Items per page
- `type` (string) - Filter by transaction type (add, topup, debit)
- `startDate` (string) - Filter from date
- `endDate` (string) - Filter to date
- `search` (string) - Search in description

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "transaction_type": "add",
        "amount": "1000.00",
        "description": "Initial fund",
        "current_balance": "1000.00",
        "created_by": "uuid",
        "created_at": "2024-01-01T00:00:00.000Z",
        "creator": {
          "id": "uuid",
          "username": "admin",
          "role": "admin"
        }
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "pages": 5,
      "limit": 10
    }
  }
}
```

### GET /transactions/:id
Get single transaction by ID.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "uuid",
      "transaction_type": "add",
      "amount": "1000.00",
      "description": "Initial fund",
      "current_balance": "1000.00",
      "created_by": "uuid",
      "created_at": "2024-01-01T00:00:00.000Z",
      "creator": {
        "id": "uuid",
        "username": "admin",
        "role": "admin"
      }
    }
  }
}
```

### POST /transactions
Create new transaction (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "transaction_type": "add",
  "amount": 1000,
  "description": "Initial fund deposit"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "transaction": {
      "id": "uuid",
      "transaction_type": "add",
      "amount": "1000.00",
      "description": "Initial fund deposit",
      "current_balance": "1000.00",
      "created_by": "uuid",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### PUT /transactions/:id
Update transaction (Admin only). Only description can be updated.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": {
    "transaction": {
      "id": "uuid",
      "description": "Updated description"
    }
  }
}
```

### DELETE /transactions/:id
Delete transaction (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

---

## Fund Endpoints

### GET /fund/balance
Get current fund balance.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 5000.00,
    "last_updated": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET /fund/stats
Get fund statistics.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "current_balance": 5000.00,
    "total_transactions": 25,
    "total_added": 10000.00,
    "total_debited": 5000.00,
    "last_updated": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## User Endpoints (Admin Only)

### GET /users
Get all users.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "username": "admin",
        "role": "admin",
        "created_at": "2024-01-01T00:00:00.000Z",
        "updated_at": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### GET /users/:id
Get single user by ID.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "admin",
      "role": "admin",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### POST /users
Create new user.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "username": "newuser",
  "password": "password123",
  "role": "viewer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "newuser",
      "role": "viewer"
    }
  }
}
```

### PUT /users/:id
Update user.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "username": "updateduser",
  "password": "newpassword123",
  "role": "admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "user": {
      "id": "uuid",
      "username": "updateduser",
      "role": "admin"
    }
  }
}
```

### DELETE /users/:id
Delete user.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

## Error Responses

All endpoints may return error responses in this format:

```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Optional array of validation errors"]
}
```

### Common HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or validation error
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- Login endpoint: 5 requests per 15 minutes per IP
