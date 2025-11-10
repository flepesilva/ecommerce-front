# API Documentation - E-Commerce Backend

**Framework**: NestJS 11.0.1
**Database**: PostgreSQL
**API Version**: 1.0
**Base URL**: `http://localhost:3000/api` (Development)
**Documentation**: `http://localhost:3000/api/docs` (Swagger/OpenAPI)

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
   - [Authentication Endpoints](#authentication-endpoints)
   - [User Management](#user-management)
   - [Products](#products)
   - [Categories](#categories)
   - [Cart](#cart)
   - [Addresses](#addresses)
   - [Orders](#orders)
4. [Data Models & DTOs](#data-models--dtos)
5. [Error Handling](#error-handling)
6. [CORS & Security](#cors--security)
7. [Rate Limiting](#rate-limiting)
8. [Response Formats](#response-formats)

---

## Quick Start

### Base Configuration

```bash
# Environment variables needed
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=ecommerce

PORT=3000
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Optional OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Payment (Webpay)
WEBPAY_COMMERCE_CODE=your_commerce_code
WEBPAY_API_KEY=your_api_key
WEBPAY_ENVIRONMENT=INTEGRATION (or PRODUCTION)

# Email Service
MAILJET_PUBLIC_KEY=your_mailjet_key
MAILJET_SECRET_KEY=your_mailjet_secret

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### Starting the Server

```bash
npm install
npm run start:dev  # Development
npm run start      # Production
npm run migration:generate  # Generate migrations
npm run migration:run       # Run migrations
```

---

## Authentication

### Overview

The API uses **JWT-based authentication** with **HTTP-only cookies** for secure token storage.

- **Access Token**: Valid for 15 minutes, stored in `jwt` cookie
- **Refresh Token**: Valid for 7 days, stored in `refresh` cookie
- **Token Storage**: HTTP-only cookies (secure, not accessible via JavaScript)
- **Automatic**: Cookies are automatically sent with every request (when `withCredentials: true` or `credentials: 'include'` is set)
- **Important**: Tokens are **NOT** sent via `Authorization` header - they use cookies exclusively
- **Security**: Cookies cannot be accessed or modified by JavaScript, preventing XSS attacks

### How Cookies Work

1. **Login**: User sends credentials → Backend validates → Backend sets `jwt` and `refresh` cookies in response
2. **Automatic Sending**: Browser automatically sends cookies on all subsequent requests (if configured with `withCredentials: true` in Axios or `credentials: 'include'` in Fetch)
3. **No Manual Headers**: You do NOT need to add `Authorization` headers manually
4. **Token Refresh**: When access token expires, call `POST /auth/refresh` to get a new access token in a cookie
5. **Logout**: Call `POST /auth/logout` to clear cookies

### Roles

```typescript
enum Role {
  ADMIN = 'admin',
  USER = 'user'
}
```

- **ADMIN**: Can manage products, categories, users
- **USER**: Can create orders, manage cart and addresses

### Authentication Methods

#### 1. Local Authentication (Email/Password)
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 201 Created
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user",
  "avatarUrl": null
}

Cookies (set automatically):
- jwt: <access_token> (15 min expiration)
- refresh: <refresh_token> (7 days expiration)
```

#### 2. Google OAuth
```
GET /auth/google
// Redirects to Google login

GET /auth/google/callback?code=...
// Google callback handler, returns tokens in cookies
```

#### 3. Token Refresh
```
POST /auth/refresh
Cookie: refresh=<refresh_token>

Response: 200 OK
{
  "accessToken": "eyJhbGc..."
}
```

#### 4. Get Current User
```
GET /auth/profile
(Cookies automatically sent)

Response: 200 OK
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user",
  "avatarUrl": null
}
```

#### 5. Logout
```
POST /auth/logout
(Cookies automatically sent)

Response: 200 OK
{ "message": "Logged out successfully" }
```

### Password Management

#### Request Password Reset
```
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}

Response: 200 OK
{
  "message": "Password reset email sent"
}
```

#### Reset Password
```
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "newpassword123"
}

Response: 200 OK
{
  "message": "Password reset successfully"
}
```

---

## API Endpoints

### Authentication Endpoints

#### Register
```
POST /auth/register
Content-Type: application/json

Request:
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Response: 201 Created
{
  "id": "uuid",
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "user",
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "message": "User registered and logged in successfully"
}

Errors:
- 400 Bad Request: Validation errors
- 409 Conflict: Email already exists
- 422 Unprocessable Entity: Passwords don't match
```

---

### User Management

#### Get All Users (Admin Only)
```
GET /users
(Cookies automatically sent)

Query Parameters:
- skip: number (default: 0)
- take: number (default: 10)

Response: 200 OK
[
  {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "user",
    "avatarUrl": "https://s3.amazonaws.com/...",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
]
```

#### Get User by ID (Admin Only)
```
GET /users/:id
(Cookies automatically sent)

Response: 200 OK
{
  "id": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "role": "user",
  "avatarUrl": "https://s3.amazonaws.com/...",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00Z"
}

Errors:
- 404 Not Found: User doesn't exist
```

#### Create User (Admin Only)
```
POST /users
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "user"
}

Response: 201 Created
{
  "id": "new_uuid",
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "role": "user",
  "isActive": true
}

Errors:
- 409 Conflict: Email already exists
```

#### Update User (Admin Only)
```
PATCH /users/:id
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@example.com",
  "role": "admin"
}

Response: 200 OK
{
  "id": "uuid",
  "firstName": "John",
  "lastName": "Smith",
  "email": "john.smith@example.com",
  "role": "admin"
}
```

#### Delete User (Admin Only)
```
DELETE /users/:id
(Cookies automatically sent)

Response: 200 OK
{ "message": "User deleted successfully" }

Errors:
- 404 Not Found: User doesn't exist
```

#### Upload Avatar
```
PATCH /users/:id/avatar
(Cookies automatically sent)
Content-Type: multipart/form-data

Form Data:
- file: <image_file> (PNG, JPG, JPEG, GIF up to 5MB)

Response: 200 OK
{
  "id": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "avatarUrl": "https://s3.amazonaws.com/bucket/avatars/uuid.jpg"
}

Errors:
- 400 Bad Request: Invalid file type
- 413 Payload Too Large: File too large
```

---

### Products

#### Get All Products (Paginated & Filterable)
```
GET /products
Authorization: Not Required

Query Parameters:
- search: string (searches name and description)
- categoryId: string (UUID)
- minPrice: number
- maxPrice: number
- inStock: boolean (true to filter only in-stock items)
- skip: number (default: 0)
- take: number (default: 10, max: 100)

Example:
GET /products?search=laptop&minPrice=500&maxPrice=2000&inStock=true&skip=0&take=10

Response: 200 OK
{
  "data": [
    {
      "id": "uuid",
      "name": "Gaming Laptop",
      "description": "High-performance gaming laptop",
      "sku": "GLAP-001",
      "price": 1299.99,
      "stock": 15,
      "slug": "gaming-laptop",
      "mainImage": "https://s3.amazonaws.com/...",
      "images": [
        "https://s3.amazonaws.com/...",
        "https://s3.amazonaws.com/..."
      ],
      "active": true,
      "categories": [
        {
          "id": "uuid",
          "name": "Electronics",
          "description": "Electronic devices"
        }
      ],
      "createdAt": "2024-01-10T08:00:00Z"
    }
  ],
  "total": 150,
  "skip": 0,
  "take": 10
}
```

#### Get Product by ID
```
GET /products/:id
Authorization: Not Required

Response: 200 OK
{
  "id": "uuid",
  "name": "Gaming Laptop",
  "description": "High-performance gaming laptop",
  "sku": "GLAP-001",
  "price": 1299.99,
  "stock": 15,
  "slug": "gaming-laptop",
  "mainImage": "https://s3.amazonaws.com/...",
  "images": [
    "https://s3.amazonaws.com/...",
    "https://s3.amazonaws.com/..."
  ],
  "active": true,
  "categories": [
    {
      "id": "uuid",
      "name": "Electronics"
    }
  ],
  "createdAt": "2024-01-10T08:00:00Z"
}

Errors:
- 404 Not Found: Product not found
```

#### Create Product (Admin Only)
```
POST /products
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "name": "Gaming Laptop",
  "description": "High-performance gaming laptop with RTX 4060",
  "sku": "GLAP-001",
  "price": 1299.99,
  "stock": 15,
  "slug": "gaming-laptop",
  "mainImage": "https://s3.amazonaws.com/products/main.jpg",
  "images": [
    "https://s3.amazonaws.com/products/angle1.jpg",
    "https://s3.amazonaws.com/products/angle2.jpg"
  ],
  "active": true
}

Response: 201 Created
{
  "id": "new_uuid",
  "name": "Gaming Laptop",
  "sku": "GLAP-001",
  "price": 1299.99,
  "stock": 15
}

Errors:
- 409 Conflict: SKU already exists
```

#### Update Product (Admin Only)
```
PATCH /products/:id
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "price": 1199.99,
  "stock": 10,
  "description": "Updated description"
}

Response: 200 OK
{
  "id": "uuid",
  "name": "Gaming Laptop",
  "price": 1199.99,
  "stock": 10
}

Errors:
- 404 Not Found: Product not found
```

#### Delete Product (Admin Only)
```
DELETE /products/:id
(Cookies automatically sent)

Response: 200 OK
{ "message": "Product deleted successfully" }

Errors:
- 404 Not Found: Product not found
```

#### Add Categories to Product (Admin Only)
```
POST /products/:id/categories
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "categoryIds": ["uuid1", "uuid2", "uuid3"]
}

Response: 200 OK
{
  "id": "uuid",
  "name": "Gaming Laptop",
  "categories": [
    { "id": "uuid1", "name": "Electronics" },
    { "id": "uuid2", "name": "Computers" },
    { "id": "uuid3", "name": "Laptops" }
  ]
}
```

#### Remove Category from Product (Admin Only)
```
DELETE /products/:id/categories/:categoryId
(Cookies automatically sent)

Response: 200 OK
{ "message": "Category removed from product" }
```

---

### Categories

#### Get All Active Categories
```
GET /categories
Authorization: Not Required

Response: 200 OK
[
  {
    "id": "uuid",
    "name": "Electronics",
    "description": "Electronic devices and gadgets",
    "active": true,
    "createdAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "uuid",
    "name": "Computers",
    "description": "Laptops and desktops",
    "active": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### Get Category by ID
```
GET /categories/:id
Authorization: Not Required

Response: 200 OK
{
  "id": "uuid",
  "name": "Electronics",
  "description": "Electronic devices and gadgets",
  "active": true,
  "createdAt": "2024-01-01T00:00:00Z"
}

Errors:
- 404 Not Found: Category not found
```

#### Create Category (Admin Only)
```
POST /categories
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "name": "Accessories",
  "description": "Computer and phone accessories",
  "active": true
}

Response: 201 Created
{
  "id": "new_uuid",
  "name": "Accessories",
  "description": "Computer and phone accessories",
  "active": true
}

Errors:
- 409 Conflict: Category name already exists
```

#### Update Category (Admin Only)
```
PATCH /categories/:id
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "name": "Tech Accessories",
  "active": true
}

Response: 200 OK
{
  "id": "uuid",
  "name": "Tech Accessories",
  "description": "Computer and phone accessories",
  "active": true
}
```

#### Delete Category (Admin Only)
```
DELETE /categories/:id
(Cookies automatically sent)

Response: 200 OK
{ "message": "Category deleted successfully" }
```

---

### Cart

#### Get Current User's Cart
```
GET /cart
(Cookies automatically sent)

Response: 200 OK
{
  "id": "uuid",
  "userId": "uuid",
  "items": [
    {
      "id": "item_uuid",
      "productId": "product_uuid",
      "productName": "Gaming Laptop",
      "quantity": 1,
      "price": 1299.99,
      "mainImage": "https://s3.amazonaws.com/...",
      "totalPrice": 1299.99
    },
    {
      "id": "item_uuid",
      "productId": "product_uuid",
      "productName": "Wireless Mouse",
      "quantity": 2,
      "price": 49.99,
      "mainImage": "https://s3.amazonaws.com/...",
      "totalPrice": 99.98
    }
  ],
  "totalItems": 3,
  "totalAmount": 1399.97,
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}

Errors:
- 401 Unauthorized: No token provided
```

#### Add Item to Cart
```
POST /cart/items
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "productId": "product_uuid",
  "quantity": 1
}

Response: 201 Created
{
  "id": "item_uuid",
  "cartId": "cart_uuid",
  "productId": "product_uuid",
  "quantity": 1,
  "price": 1299.99
}

Errors:
- 404 Not Found: Product not found
- 400 Bad Request: Product out of stock
- 400 Bad Request: Insufficient stock for requested quantity
```

#### Update Cart Item Quantity
```
PATCH /cart/items/:itemId
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "quantity": 2
}

Response: 200 OK
{
  "id": "item_uuid",
  "cartId": "cart_uuid",
  "productId": "product_uuid",
  "quantity": 2,
  "price": 1299.99
}

Errors:
- 404 Not Found: Cart item not found
- 400 Bad Request: Invalid quantity
- 400 Bad Request: Insufficient stock
```

#### Remove Item from Cart
```
DELETE /cart/items/:itemId
(Cookies automatically sent)

Response: 200 OK
{ "message": "Item removed from cart" }

Errors:
- 404 Not Found: Cart item not found
```

#### Clear Entire Cart
```
DELETE /cart
(Cookies automatically sent)

Response: 200 OK
{ "message": "Cart cleared successfully" }
```

#### Get Cart Total
```
GET /cart/total
(Cookies automatically sent)

Response: 200 OK
{
  "totalItems": 3,
  "totalAmount": 1399.97,
  "currency": "CLP"
}
```

---

### Addresses

#### Get All User Addresses
```
GET /addresses
(Cookies automatically sent)

Response: 200 OK
[
  {
    "id": "uuid",
    "userId": "uuid",
    "streetAddress": "Calle Principal 123",
    "city": "Santiago",
    "country": "Chile",
    "state": "Metropolitana",
    "postalCode": "8320000",
    "apartmentNumber": "Apto 5B",
    "addressType": "HOME",
    "phone": "+56912345678",
    "instructions": "Ring twice at the door",
    "isDefault": true,
    "createdAt": "2024-01-10T08:00:00Z"
  }
]
```

#### Get Specific Address
```
GET /addresses/:id
(Cookies automatically sent)

Response: 200 OK
{
  "id": "uuid",
  "userId": "uuid",
  "streetAddress": "Calle Principal 123",
  "city": "Santiago",
  "country": "Chile",
  "state": "Metropolitana",
  "postalCode": "8320000",
  "apartmentNumber": "Apto 5B",
  "addressType": "HOME",
  "phone": "+56912345678",
  "instructions": "Ring twice at the door",
  "isDefault": true,
  "createdAt": "2024-01-10T08:00:00Z"
}

Errors:
- 404 Not Found: Address not found
```

#### Create New Address
```
POST /addresses
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "streetAddress": "Calle Nueva 456",
  "city": "Valparaíso",
  "country": "Chile",
  "state": "Valparaíso",
  "postalCode": "2360000",
  "apartmentNumber": "Casa 12",
  "addressType": "WORK",
  "phone": "+56987654321",
  "instructions": "Use back entrance"
}

Response: 201 Created
{
  "id": "new_uuid",
  "userId": "user_uuid",
  "streetAddress": "Calle Nueva 456",
  "city": "Valparaíso",
  "country": "Chile",
  "state": "Valparaíso",
  "postalCode": "2360000",
  "apartmentNumber": "Casa 12",
  "addressType": "WORK",
  "phone": "+56987654321",
  "instructions": "Use back entrance",
  "isDefault": false,
  "createdAt": "2024-01-15T14:30:00Z"
}
```

#### Update Address
```
PATCH /addresses/:id
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "phone": "+56912345678",
  "instructions": "New delivery instructions"
}

Response: 200 OK
{
  "id": "uuid",
  "streetAddress": "Calle Nueva 456",
  "city": "Valparaíso",
  "phone": "+56912345678",
  "instructions": "New delivery instructions"
}
```

#### Delete Address
```
DELETE /addresses/:id
(Cookies automatically sent)

Response: 200 OK
{ "message": "Address deleted successfully" }

Errors:
- 404 Not Found: Address not found
```

#### Set Default Address
```
PATCH /addresses/:id/default
(Cookies automatically sent)

Response: 200 OK
{
  "id": "uuid",
  "streetAddress": "Calle Nueva 456",
  "isDefault": true
}

Errors:
- 404 Not Found: Address not found
```

---

### Orders

#### Create Order
```
POST /orders
(Cookies automatically sent)
Content-Type: application/json

Request:
{
  "items": [
    {
      "productId": "product_uuid_1",
      "quantity": 1
    },
    {
      "productId": "product_uuid_2",
      "quantity": 2
    }
  ],
  "shippingAddressId": "address_uuid"
}

Response: 201 Created
{
  "id": "order_uuid",
  "orderNumber": "ORD-20240115-001",
  "userId": "user_uuid",
  "totalAmount": 1399.97,
  "status": "PENDING",
  "paymentStatus": "PENDING",
  "paymentProvider": "webpay",
  "items": [
    {
      "id": "orderitem_uuid",
      "productId": "product_uuid_1",
      "productName": "Gaming Laptop",
      "quantity": 1,
      "price": 1299.99
    },
    {
      "id": "orderitem_uuid",
      "productId": "product_uuid_2",
      "productName": "Wireless Mouse",
      "quantity": 2,
      "price": 49.99
    }
  ],
  "shippingAddress": {
    "streetAddress": "Calle Principal 123",
    "city": "Santiago",
    "country": "Chile"
  },
  "createdAt": "2024-01-15T15:00:00Z"
}

Errors:
- 400 Bad Request: Cart is empty
- 404 Not Found: Shipping address not found
- 400 Bad Request: Insufficient stock for product
- 422 Unprocessable Entity: Invalid items
```

#### Get All User Orders
```
GET /orders
(Cookies automatically sent)

Query Parameters:
- skip: number (default: 0)
- take: number (default: 10)
- status: string (PENDING, COMPLETED, CANCELLED)

Response: 200 OK
{
  "data": [
    {
      "id": "order_uuid",
      "orderNumber": "ORD-20240115-001",
      "userId": "user_uuid",
      "totalAmount": 1399.97,
      "status": "COMPLETED",
      "paymentStatus": "AUTHORIZED",
      "paymentProvider": "webpay",
      "items": [
        {
          "id": "orderitem_uuid",
          "productId": "product_uuid",
          "productName": "Gaming Laptop",
          "quantity": 1,
          "price": 1299.99
        }
      ],
      "createdAt": "2024-01-15T15:00:00Z",
      "paidAt": "2024-01-15T15:15:00Z"
    }
  ],
  "total": 25,
  "skip": 0,
  "take": 10
}
```

#### Get Order Details
```
GET /orders/:id
(Cookies automatically sent)

Response: 200 OK
{
  "id": "order_uuid",
  "orderNumber": "ORD-20240115-001",
  "userId": "user_uuid",
  "buyOrder": "unique_buy_order_id",
  "totalAmount": 1399.97,
  "status": "COMPLETED",
  "paymentStatus": "AUTHORIZED",
  "paymentProvider": "webpay",
  "token": "webpay_transaction_token",
  "items": [
    {
      "id": "orderitem_uuid",
      "productId": "product_uuid",
      "productName": "Gaming Laptop",
      "quantity": 1,
      "price": 1299.99
    }
  ],
  "shippingAddress": {
    "id": "address_uuid",
    "streetAddress": "Calle Principal 123",
    "city": "Santiago",
    "state": "Metropolitana",
    "country": "Chile",
    "postalCode": "8320000",
    "apartmentNumber": "Apto 5B"
  },
  "paymentData": {
    "response_code": "0",
    "status": "AUTHORIZED",
    "vci": "TSY",
    "amount": 139997,
    "authorization_code": "123456",
    "card_detail": {
      "card_number": "****3333"
    },
    "transaction_date": "2024-01-15T15:15:00Z",
    "accounting_date": "2024-01-15"
  },
  "createdAt": "2024-01-15T15:00:00Z",
  "paidAt": "2024-01-15T15:15:00Z"
}

Errors:
- 404 Not Found: Order not found
- 403 Forbidden: Order belongs to another user
```

#### Get Order & Payment Status
```
GET /orders/:id/status
(Cookies automatically sent)

Response: 200 OK
{
  "orderId": "order_uuid",
  "orderNumber": "ORD-20240115-001",
  "orderStatus": "COMPLETED",
  "paymentStatus": "AUTHORIZED",
  "paymentProvider": "webpay",
  "totalAmount": 1399.97,
  "paymentDetails": {
    "authorizationCode": "123456",
    "transactionDate": "2024-01-15T15:15:00Z",
    "accountingDate": "2024-01-15",
    "cardNumber": "****3333"
  },
  "createdAt": "2024-01-15T15:00:00Z",
  "paidAt": "2024-01-15T15:15:00Z"
}
```

#### Initiate Payment (Webpay)
```
POST /orders/:id/payment
(Cookies automatically sent)

Response: 200 OK
{
  "token": "webpay_transaction_token",
  "redirectUrl": "https://webpay.transbank.cl/webpay/...",
  "message": "Proceed to Webpay form with the provided token and redirect URL"
}

Errors:
- 404 Not Found: Order not found
- 400 Bad Request: Order cannot be paid (already paid or cancelled)
- 400 Bad Request: Insufficient inventory
```

#### Confirm Payment After Webpay
```
POST /orders/confirm-payment?token_ws=webpay_response_token
(Cookies automatically sent)

Query Parameters:
- token_ws: string (required, Webpay response token from redirect)

Response: 200 OK
{
  "message": "Payment confirmed successfully",
  "orderId": 123,
  "paymentStatus": "AUTHORIZED",
  "paymentData": {
    "response_code": "0",
    "authorization_code": "123456",
    "transaction_date": "2024-01-15T15:15:00Z",
    "amount": 139997,
    "vci": "TSY",
    "status": "AUTHORIZED",
    "card_detail": {
      "card_number": "****3333"
    }
  }
}

Errors:
- 400 Bad Request: Invalid token
- 400 Bad Request: Payment was rejected
- 404 Not Found: Order not found
- 400 Bad Request: Payment already processed
```

#### Cancel Order
```
PATCH /orders/:id/cancel
(Cookies automatically sent)

Response: 200 OK
{
  "id": "order_uuid",
  "orderNumber": "ORD-20240115-001",
  "status": "CANCELLED",
  "message": "Order cancelled successfully"
}

Errors:
- 404 Not Found: Order not found
- 400 Bad Request: Order cannot be cancelled (already paid or cancelled)
- 403 Forbidden: Order belongs to another user
```

#### Download Receipt as PDF
```
GET /orders/:id/receipt
(Cookies automatically sent)
Accept: application/pdf

Response: 200 OK
[PDF File Content]
Content-Type: application/pdf
Content-Disposition: attachment; filename="receipt-ORD-20240115-001.pdf"

Errors:
- 404 Not Found: Order not found
- 403 Forbidden: Order belongs to another user
```

---

## Data Models & DTOs

### User Entity
```typescript
{
  id: string (UUID)
  firstName: string
  lastName: string
  email: string (unique)
  password: string (hashed with bcrypt)
  role: 'admin' | 'user'
  avatarUrl: string | null
  isActive: boolean
  isOAuthUser: boolean
  createdAt: Date
  updatedAt: Date

  // Relations
  cart: Cart
  addresses: Address[]
  orders: Order[]
}
```

### Product Entity
```typescript
{
  id: string (UUID)
  name: string (max 150 chars)
  description: string
  sku: string (unique, max 100 chars)
  price: decimal (10,2)
  stock: integer (default: 0)
  slug: string (unique, max 170 chars)
  mainImage: string (max 500 chars)
  images: string[] (array of image URLs)
  active: boolean (default: true)
  createdAt: Date
  updatedAt: Date

  // Relations
  categories: Category[]
  cartItems: CartItem[]
  orderItems: OrderItem[]
}
```

### Category Entity
```typescript
{
  id: string (UUID)
  name: string (unique)
  description: string
  active: boolean (default: true)
  createdAt: Date
  updatedAt: Date

  // Relations
  products: Product[]
}
```

### Cart Entity
```typescript
{
  id: string (UUID)
  userId: string (unique, FK)
  createdAt: Date
  updatedAt: Date

  // Relations
  user: User
  items: CartItem[]
}
```

### CartItem Entity
```typescript
{
  id: string (UUID)
  cartId: string (FK, indexed)
  productId: string (FK, indexed)
  quantity: integer
  price: decimal (10,2) (price at add time)
  createdAt: Date
  updatedAt: Date

  // Relations
  cart: Cart
  product: Product
}
```

### Order Entity
```typescript
{
  id: string (UUID)
  userId: string (FK, indexed)
  orderNumber: string (unique identifier for display)
  buyOrder: string (unique, for Webpay)
  totalAmount: decimal (10,2)
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED'
  paymentStatus: 'PENDING' | 'AUTHORIZED' | 'REJECTED'
  paymentProvider: string (default: 'webpay')
  paymentData: JSON (full Webpay response)
  token: string (unique, Webpay transaction token)

  // Shipping address fields
  shippingAddressId: string (FK, optional)
  shippingStreetAddress: string
  shippingCity: string
  shippingCountry: string
  shippingState: string (optional)
  shippingPostalCode: string (optional)
  shippingApartmentNumber: string (optional)

  createdAt: Date
  updatedAt: Date
  paidAt: Date (when payment confirmed)
  cancelledAt: Date (when order cancelled)

  // Relations
  user: User
  items: OrderItem[]
}
```

### OrderItem Entity
```typescript
{
  id: string (UUID)
  orderId: string (FK, indexed)
  productId: string (FK, indexed)
  quantity: integer
  price: decimal (10,2) (snapshot at order time)
  createdAt: Date
  updatedAt: Date

  // Relations
  order: Order
  product: Product
}
```

### Address Entity
```typescript
{
  id: string (UUID)
  userId: string (FK, indexed)
  streetAddress: string
  city: string
  country: string
  state: string (optional, e.g., province)
  postalCode: string (optional)
  apartmentNumber: string (optional)
  addressType: 'HOME' | 'WORK'
  phone: string (optional)
  instructions: string (optional, delivery notes)
  isDefault: boolean (default: false)
  createdAt: Date
  updatedAt: Date

  // Relations
  user: User
}
```

---

## Error Handling

### Error Response Format

All errors follow a standardized JSON format:

```json
{
  "statusCode": 400,
  "message": "Error message or array of messages",
  "error": "BadRequest | Unauthorized | Forbidden | NotFound | Conflict | etc",
  "timestamp": "2024-01-15T15:30:00.000Z",
  "path": "/api/endpoint"
}
```

### Common HTTP Status Codes

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | No token provided or invalid token |
| 403 | Forbidden | Token valid but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists (duplicate email, SKU, etc) |
| 422 | Unprocessable Entity | Semantic error (passwords don't match, etc) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Validation Errors

When validation fails, the error message contains an array of validation errors:

```json
{
  "statusCode": 400,
  "message": [
    "firstName must be a string",
    "email must be an email",
    "password must be at least 6 characters"
  ],
  "error": "BadRequest"
}
```

---

## CORS & Security

### CORS Configuration

- **Allowed Origins**: `http://localhost:5173` (configurable via `FRONTEND_URL` env var)
- **Allowed Methods**: GET, POST, PUT, PATCH, DELETE, OPTIONS
- **Allowed Headers**: Content-Type, Authorization
- **Credentials**: Enabled (cookies included in cross-origin requests)
- **Max Age**: 86400 seconds

### Security Headers

- HTTP-only cookies (tokens cannot be accessed via JavaScript)
- Secure flag on cookies (HTTPS only in production)
- CORS prevents cross-origin data theft
- Rate limiting on authentication endpoints
- Password hashing with bcrypt
- Refresh tokens hashed with argon2

### Token Storage

Tokens are stored in **HTTP-only cookies** for security:
- `jwt`: Access token (15 minutes)
- `refresh`: Refresh token (7 days)

**Note**: Cookies are the only authentication method. Authorization headers are not used.

---

## Rate Limiting

### Login Endpoint Rate Limiting

The `/auth/login` endpoint is rate-limited to prevent brute force attacks:

- **Limit**: 5 requests per 15 minutes per IP
- **Returns**: 429 Too Many Requests when limit exceeded

```json
{
  "statusCode": 429,
  "message": "Too many requests, please try again later",
  "error": "TooManyRequests"
}
```

---

## Response Formats

### Success Response

```json
{
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Success"
}
```

### Paginated Response

```json
{
  "data": [
    { "id": "uuid", "name": "Product 1" },
    { "id": "uuid", "name": "Product 2" }
  ],
  "total": 150,
  "skip": 0,
  "take": 10,
  "hasMore": true
}
```

### Error Response

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "BadRequest",
  "timestamp": "2024-01-15T15:30:00.000Z",
  "path": "/api/endpoint"
}
```

---

## Frontend Integration Tips

### 1. Authentication Flow

```typescript
// Login
POST /auth/login
// Tokens automatically stored in cookies

// Refresh when needed
POST /auth/refresh
// New access token returned

// All protected requests
// Cookies automatically sent if using withCredentials: true (Axios) or credentials: 'include' (Fetch)
```

### 2. Axios Configuration Example

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true, // CRITICAL: Enable HTTP-only cookie authentication
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for token refresh
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      try {
        await api.post('/auth/refresh');
        return api.request(error.config);
      } catch {
        // Redirect to login
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 3. Fetch Configuration Example

```typescript
const options = {
  method: 'GET',
  credentials: 'include', // Include cookies
  headers: {
    'Content-Type': 'application/json',
  },
};

const response = await fetch('http://localhost:3000/api/auth/profile', options);
```

### 4. File Upload Example

```typescript
// For avatar upload
const formData = new FormData();
formData.append('file', fileInput.files[0]);

await fetch('http://localhost:3000/api/users/:id/avatar', {
  method: 'PATCH',
  credentials: 'include',
  body: formData,
  // Do NOT set Content-Type header - browser will set it with boundary
});
```

### 5. Handling Cart Operations

```typescript
// Add item to cart
POST /cart/items
{ "productId": "uuid", "quantity": 1 }

// Update quantity
PATCH /cart/items/:itemId
{ "quantity": 2 }

// Get cart
GET /cart
// Returns cart with items and total

// Checkout
POST /orders
{
  "items": [{ "productId": "uuid", "quantity": 1 }],
  "shippingAddressId": "uuid"
}
```

### 6. Order Payment Flow

```typescript
// 1. Create order
POST /orders
// Response includes order ID

// 2. Initiate payment
POST /orders/:id/payment
// Response includes Webpay token and redirect URL
// Redirect to token + URL from response

// 3. After Webpay redirects back to your app (with token_ws as query param)
POST /orders/confirm-payment?token_ws=webpay_token
// Payment confirmed
```

---

## Environment Setup for Frontend Developers

```bash
# .env.local (for React/Next.js)
VITE_API_BASE_URL=http://localhost:3000/api
VITE_FRONTEND_URL=http://localhost:5173
```

```typescript
// API client setup
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});
```

---

## Support & Documentation

- **Local API Docs**: `http://localhost:3000/api/docs` (Swagger UI)
- **GitHub**: [Repository URL]
- **Issues**: Report bugs in the GitHub issues section

---

**Last Updated**: January 2024
**Version**: 1.0
**Backend Framework**: NestJS 11.0.1
**Database**: PostgreSQL
