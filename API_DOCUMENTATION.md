# VendorWoo API Documentation - Phase 1

## Base URL

```
http://localhost:3001/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the `Authorization` header:

```
Authorization: Bearer <your-access-token>
```

Tokens expire after 7 days. Use the refresh endpoint to get a new access token.

---

## Health Check Endpoints

### GET /health
Check if the API is running.

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "VendorWoo API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development"
}
```

### GET /health/detailed
Detailed health check including all services.

**Response:** `200 OK`
```json
{
  "success": true,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "development",
  "services": {
    "api": {
      "status": "up",
      "uptime": 3600.5
    },
    "database": {
      "status": "connected",
      "type": "MySQL"
    },
    "email": {
      "status": "configured"
    }
  }
}
```

---

## Authentication Endpoints

### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "role": "BUYER"
}
```

**Query Parameters:**
- `role` (optional): `BUYER`, `SUPPLIER`, or `ADMIN` (defaults to `BUYER`)

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Registration successful. Please check your email for verification.",
  "data": {
    "id": "clu3h9z1z0000qz8z8z8z8z8z",
    "email": "user@example.com",
    "role": "BUYER"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Email or password missing/invalid
- `409 Conflict`: Email already exists

---

### POST /auth/login

Authenticate user and receive tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clu3h9z1z0000qz8z8z8z8z8z",
      "email": "user@example.com",
      "role": "BUYER"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNsdTNoOXoxejAwMDBxejh6OHo4ejh6OHoiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJyb2xlIjoiQlVZRVIiLCJpYXQiOjE3MDUzMjAwMDAsImV4cCI6MTcwNTkyNDgwMH0.abc123...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNsdTNoOXoxejAwMDBxejh6OHo4ejh6OHoiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJyb2xlIjoiQlVZRVIiLCJpYXQiOjE3MDUzMjAwMDAsImV4cCI6MTcwODMyMDAwMH0.xyz789...",
    "expiresIn": "7d"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Email or password missing
- `401 Unauthorized`: Invalid credentials

**Note:** Refresh token is also set as HTTP-only cookie for security.

---

### POST /auth/refresh-token

Get a new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "7d"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Refresh token missing
- `401 Unauthorized`: Invalid or expired refresh token

---

### POST /auth/forgot-password

Request a password reset email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "If an account exists, a password reset link has been sent to your email."
}
```

**Note:** This endpoint doesn't reveal if an email exists (security best practice).

---

### POST /auth/reset-password

Reset password using a valid reset token.

**Request Body:**
```json
{
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "newPassword": "newSecurePassword456"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password has been reset successfully."
}
```

**Error Responses:**
- `400 Bad Request`: Token or password missing/invalid
- `400 Bad Request`: Token expired
- `400 Bad Request`: Password too short

---

### GET /auth/verify-email/:userId

Verify user email address (placeholder for Phase 1).

**Path Parameters:**
- `userId` (required): User ID to verify

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Note:** Full implementation with token-based verification coming in Phase 2.

---

## Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "message": "Optional success message",
  "data": {}
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

In development, errors may include a `stack` trace for debugging.

---

## Status Codes

| Code | Meaning |
|------|---------|
| `200` | OK - Request successful |
| `201` | Created - Resource created |
| `400` | Bad Request - Invalid input |
| `401` | Unauthorized - Authentication required/invalid |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `409` | Conflict - Resource already exists |
| `500` | Server Error - Internal error |
| `503` | Service Unavailable - Service down |

---

## Rate Limiting

Phase 1 does not implement rate limiting. This will be added in production.

---

## CORS

Frontend URLs allowed:
- `http://localhost:3000` (development)
- URLs specified in `FRONTEND_URL` environment variable

---

## Error Handling

### Common Errors

**Invalid JWT:**
```json
{
  "success": false,
  "message": "Invalid token",
  "statusCode": 401
}
```

**Missing Required Field:**
```json
{
  "success": false,
  "message": "Email and password are required",
  "statusCode": 400
}
```

**Server Error:**
```json
{
  "success": false,
  "message": "Internal Server Error",
  "statusCode": 500
}
```

---

## Example cURL Commands

### Register
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"BUYER"}'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Refresh Token
```bash
curl -X POST http://localhost:3001/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<your-refresh-token>"}'
```

### Health Check
```bash
curl http://localhost:3001/api/health/detailed
```

---

## Next Phase (Phase 2)

The following endpoints will be added:

**Buyer Endpoints:**
- `POST /buyer/profile` - Create buyer profile
- `GET /buyer/profile` - Get buyer profile
- `POST /buyer/rfq` - Create RFQ
- `GET /buyer/rfqs` - List buyer RFQs
- `GET /buyer/rfqs/:id` - Get RFQ details
- `POST /buyer/rfqs/:id/submit` - Submit RFQ
- `GET /buyer/quotes` - List quotes for buyer's RFQs
- `POST /buyer/quotes/:id/select` - Select a quote

**Supplier Endpoints:**
- `POST /supplier/profile` - Create supplier profile
- `GET /supplier/profile` - Get supplier profile
- `GET /supplier/rfqs` - List available RFQs
- `POST /supplier/quotes` - Submit quote
- `GET /supplier/quotes` - List submitted quotes

**Admin Endpoints:**
- `GET /admin/dashboard` - Admin dashboard metrics
- `GET /admin/rfqs` - List all RFQs
- `POST /admin/rfqs/:id/assign` - Assign suppliers to RFQ
- `GET /admin/suppliers` - List all suppliers
- `POST /admin/suppliers/:id/approve` - Approve supplier

---

## Questions?

Contact support or check the PHASE_1_SETUP.md guide for more information.
