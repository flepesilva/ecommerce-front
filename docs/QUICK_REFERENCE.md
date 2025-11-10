# Quick Reference - E-Commerce API

Fast lookup for common operations and endpoints.

## Base Info

- **Base URL**: `http://localhost:3000/api`
- **Auth**: JWT in HTTP-only cookies (or Authorization header)
- **Swagger**: `http://localhost:3000/api/docs`

---

## Authentication Quick Reference

### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Register
```bash
POST /auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
```

### Get Profile
```bash
GET /auth/profile
(Cookies automatically sent)
```

### Logout
```bash
POST /auth/logout
(Cookies automatically sent)
```

### Refresh Token
```bash
POST /auth/refresh
```

---

## Products Quick Reference

### List Products
```bash
GET /products?search=laptop&categoryId=uuid&minPrice=500&maxPrice=2000&skip=0&take=10
```

### Get Product
```bash
GET /products/:id
```

### Create Product (Admin)
```bash
POST /products
(Cookies automatically sent)

{
  "name": "Gaming Laptop",
  "description": "...",
  "sku": "GLAP-001",
  "price": 1299.99,
  "stock": 15,
  "slug": "gaming-laptop",
  "mainImage": "url",
  "images": ["url1", "url2"],
  "active": true
}
```

### Update Product (Admin)
```bash
PATCH /products/:id
(Cookies automatically sent)

{
  "price": 1199.99,
  "stock": 10
}
```

### Delete Product (Admin)
```bash
DELETE /products/:id
(Cookies automatically sent)
```

---

## Categories Quick Reference

### List Categories
```bash
GET /categories
```

### Create Category (Admin)
```bash
POST /categories
(Cookies automatically sent)

{
  "name": "Electronics",
  "description": "Electronic devices",
  "active": true
}
```

### Update Category (Admin)
```bash
PATCH /categories/:id
(Cookies automatically sent)

{
  "name": "New Name"
}
```

### Delete Category (Admin)
```bash
DELETE /categories/:id
(Cookies automatically sent)
```

---

## Cart Quick Reference

### Get Cart
```bash
GET /cart
(Cookies automatically sent)
```

### Add to Cart
```bash
POST /cart/items
(Cookies automatically sent)

{
  "productId": "uuid",
  "quantity": 1
}
```

### Update Cart Item
```bash
PATCH /cart/items/:itemId
(Cookies automatically sent)

{
  "quantity": 2
}
```

### Remove Item
```bash
DELETE /cart/items/:itemId
(Cookies automatically sent)
```

### Clear Cart
```bash
DELETE /cart
(Cookies automatically sent)
```

### Get Cart Total
```bash
GET /cart/total
(Cookies automatically sent)
```

---

## Addresses Quick Reference

### List Addresses
```bash
GET /addresses
(Cookies automatically sent)
```

### Create Address
```bash
POST /addresses
(Cookies automatically sent)

{
  "streetAddress": "Calle Principal 123",
  "city": "Santiago",
  "country": "Chile",
  "state": "Metropolitana",
  "postalCode": "8320000",
  "apartmentNumber": "5B",
  "addressType": "HOME",
  "phone": "+56912345678",
  "instructions": "Ring twice"
}
```

### Update Address
```bash
PATCH /addresses/:id
(Cookies automatically sent)

{
  "phone": "+56987654321"
}
```

### Delete Address
```bash
DELETE /addresses/:id
(Cookies automatically sent)
```

### Set Default
```bash
PATCH /addresses/:id/default
(Cookies automatically sent)
```

---

## Orders Quick Reference

### Create Order
```bash
POST /orders
(Cookies automatically sent)

{
  "items": [
    { "productId": "uuid", "quantity": 1 }
  ],
  "shippingAddressId": "uuid"
}
```

### Get Orders
```bash
GET /orders?skip=0&take=10
(Cookies automatically sent)
```

### Get Order Details
```bash
GET /orders/:id
(Cookies automatically sent)
```

### Get Order Status
```bash
GET /orders/:id/status
(Cookies automatically sent)
```

### Initiate Payment
```bash
POST /orders/:id/payment
(Cookies automatically sent)

Response: { token, redirectUrl }
// Redirect to: redirectUrl?token=token
```

### Confirm Payment
```bash
POST /orders/confirm-payment?token_ws=webpay_token
(Cookies automatically sent)

# No body required - token_ws comes as query parameter
```

### Cancel Order
```bash
PATCH /orders/:id/cancel
(Cookies automatically sent)
```

### Download Receipt
```bash
GET /orders/:id/receipt
(Cookies automatically sent)
Accept: application/pdf
```

---

## Users Quick Reference (Admin Only)

### List Users
```bash
GET /users?skip=0&take=10
(Cookies automatically sent)
```

### Get User
```bash
GET /users/:id
(Cookies automatically sent)
```

### Create User
```bash
POST /users
(Cookies automatically sent)

{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "password123",
  "role": "user"
}
```

### Update User
```bash
PATCH /users/:id
(Cookies automatically sent)

{
  "firstName": "Jane",
  "role": "admin"
}
```

### Delete User
```bash
DELETE /users/:id
(Cookies automatically sent)
```

### Upload Avatar
```bash
PATCH /users/:id/avatar
(Cookies automatically sent)
Content-Type: multipart/form-data

Form: { file: <image_file> }
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - Resource created |
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - No/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate (email, SKU, etc) |
| 422 | Unprocessable - Semantic error |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |

---

## Common Error Messages

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "BadRequest"
}
```

**Common errors:**
- `"Email already exists"` - 409 Conflict
- `"Invalid credentials"` - 401 Unauthorized
- `"Insufficient stock"` - 400 Bad Request
- `"Product not found"` - 404 Not Found
- `"Passwords don't match"` - 422 Unprocessable Entity
- `"Validation failed"` - 400 Bad Request (with array of messages)

---

## Axios Usage Examples

### Basic Setup
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true, // CRITICAL: Required for HTTP-only cookie authentication
});
```

### Login & Cookies
```javascript
// Login - tokens auto-stored in cookies
const response = await api.post('/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});

// All subsequent requests automatically include cookies
const profile = await api.get('/auth/profile');
```

### Token Refresh
```javascript
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      await api.post('/auth/refresh');
      return api.request(error.config);
    }
    return Promise.reject(error);
  }
);
```

### File Upload
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

await api.patch(`/users/${userId}/avatar`, formData);
// Don't set Content-Type - let browser set it
```

---

## Common Flows

### Registration & Login Flow
```
1. POST /auth/register          → Logs in automatically
2. GET /auth/profile             → Verify user
3. POST /auth/logout             → Logout
4. POST /auth/login              → Login again
5. POST /auth/refresh            → Get new token
```

### Shopping Flow
```
1. GET /products                 → Browse products
2. POST /cart/items              → Add to cart
3. GET /cart                     → View cart
4. PATCH /cart/items/:id         → Update quantity
5. DELETE /cart/items/:id        → Remove item
6. POST /orders                           → Create order
7. POST /orders/:id/payment                → Get Webpay token
8. [Redirect to Webpay with token]
9. [Webpay redirects back with token_ws]
10. POST /orders/confirm-payment?token_ws=... → Confirm payment
11. GET /orders/:id/receipt                → Download receipt
```

### Address Management
```
1. POST /addresses               → Create address
2. GET /addresses                → List addresses
3. PATCH /addresses/:id/default  → Set default
4. PATCH /addresses/:id          → Update address
5. DELETE /addresses/:id         → Delete address
```

---

## Database Entities

| Entity | Endpoints | Key Fields |
|--------|-----------|-----------|
| **User** | `/users`, `/auth` | id, email, password, role, avatarUrl |
| **Product** | `/products` | id, name, sku, price, stock, slug |
| **Category** | `/categories` | id, name, description, active |
| **Cart** | `/cart` | id, userId, items, totalAmount |
| **CartItem** | `/cart/items` | id, cartId, productId, quantity |
| **Order** | `/orders` | id, userId, totalAmount, status, paymentStatus |
| **OrderItem** | `/orders` | id, orderId, productId, quantity |
| **Address** | `/addresses` | id, userId, streetAddress, city, isDefault |

---

## Environment Variables Needed

```env
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=ecommerce

# Server
PORT=3000

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# CORS
FRONTEND_URL=http://localhost:5173

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Webpay
WEBPAY_COMMERCE_CODE=your_code
WEBPAY_API_KEY=your_api_key

# Email
MAILJET_PUBLIC_KEY=your_key
MAILJET_SECRET_KEY=your_secret

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=your_bucket
```

---

## Rate Limiting

- **Login endpoint**: 5 requests per 15 minutes per IP
- **Returns 429** when exceeded

---

## Authentication Methods

1. **Local** (Email/Password)
   - POST /auth/login
   - POST /auth/register

2. **Google OAuth**
   - GET /auth/google
   - GET /auth/google/callback

3. **Token Management**
   - POST /auth/refresh
   - POST /auth/logout

---

## Data Type Reference

```typescript
// User Role
type Role = 'admin' | 'user'

// Order Status
type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED'

// Payment Status
type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'REJECTED'

// Address Type
type AddressType = 'HOME' | 'WORK'

// Decimal Fields (backend)
price: decimal(10,2)  // Max 99999999.99

// UUID Fields
id: string (UUID format)
```

---

## Testing Endpoints with cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  -c cookies.txt
```

### Authenticated Request
```bash
curl http://localhost:3000/api/auth/profile \
  -b cookies.txt
```

### Add to Cart
```bash
curl -X POST http://localhost:3000/api/cart/items \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"productId":"uuid","quantity":1}'
```

---

## Common Response Structures

### Success
```json
{
  "id": "uuid",
  "name": "Product Name",
  "price": 99.99
}
```

### Paginated
```json
{
  "data": [{ "id": "uuid", "name": "..." }],
  "total": 100,
  "skip": 0,
  "take": 10
}
```

### Error
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "BadRequest"
}
```

---

## Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 errors | Token expired, call POST /auth/refresh |
| CORS errors | Check FRONTEND_URL env var |
| Duplicate email | Email already registered |
| Insufficient stock | Product doesn't have enough quantity |
| 404 Not Found | Check the resource ID exists |
| File upload fails | Check file size < 5MB |
| Payment fails | Check Webpay credentials |

---

Last Updated: January 2024
