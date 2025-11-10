# E-Commerce Backend Documentation

Complete documentation for the e-commerce backend system and frontend integration.

## Documentation Files

### 1. **API_DOCUMENTATION.md** (32 KB)
Complete API reference for all endpoints and operations.

**Contents:**
- Quick start & environment setup
- Authentication methods (local, Google OAuth, refresh tokens)
- All API endpoints with request/response examples:
  - Authentication endpoints (login, register, profile, logout)
  - User management (CRUD operations)
  - Products (search, filtering, admin operations)
  - Categories (CRUD operations)
  - Cart (add/remove items, manage quantities)
  - Addresses (user shipping addresses)
  - Orders (creation, payment, status tracking)
- Data models and entity structures
- Error handling and HTTP status codes
- CORS and security configuration
- Rate limiting details
- Frontend integration examples (Axios, Fetch)
- Troubleshooting guide

**Use this for:**
- Understanding all available endpoints
- Making API requests from the frontend
- Validating request/response formats
- Setting up error handling
- Integrating with the backend

---

### 2. **FRONTEND_DEVELOPMENT_GUIDE.md** (28 KB)
Complete guide for building the React frontend.

**Contents:**
- Project setup (Vite or Create React App)
- API client configuration (Axios interceptors, error handling)
- Authentication implementation (auth store, protected routes)
- State management strategy (Zustand stores)
- Component structure and hierarchy
- Data flow examples for common operations:
  - Login flow
  - Add to cart flow
  - Order checkout flow
- Form validation (React Hook Form + Zod)
- Error handling patterns and hooks
- Performance optimization techniques
- Development workflow
- Common integration patterns
- Troubleshooting guide

**Use this for:**
- Setting up the React project
- Implementing authentication
- Managing application state
- Building components
- Handling API calls and errors
- Optimization strategies

---

### 3. **QUICK_REFERENCE.md** (12 KB)
Quick lookup guide for common operations.

**Contents:**
- Base URL and authentication info
- API endpoint quick reference:
  - Authentication quick endpoints
  - Product endpoints
  - Cart endpoints
  - Order endpoints
  - User management endpoints
- HTTP status codes
- Common error messages
- Axios usage examples
- Common workflows/flows
- Database entities reference
- Environment variables needed
- Rate limiting info
- cURL examples for testing
- Common response structures
- Quick troubleshooting table

**Use this for:**
- Quick endpoint lookup
- Understanding response formats
- Testing API endpoints
- Common workflows
- Troubleshooting

---

### 4. **SYSTEM_ARCHITECTURE.md** (32 KB)
Detailed system architecture and design documentation.

**Contents:**
- Architecture overview and tech stack
- Architecture diagram (ASCII)
- Core modules breakdown:
  - Auth module
  - User module
  - Products module
  - Categories module
  - Cart module
  - Address module
  - Order module
  - Payment module (Webpay)
  - Storage module (AWS S3)
  - Mail module
  - Queue module (BullMQ + Redis)
  - Config module
- Authentication system (flows, guards, OAuth)
- Database design (ERD, indices, integrity)
- API layer (request pipeline, validation)
- Business logic layer
- Data access layer (TypeORM)
- External integrations:
  - AWS S3 (cloud storage)
  - Webpay Plus (payments)
  - Mailjet (email)
  - Redis + BullMQ (job queue)
- Deployment & DevOps
- Security measures
- Performance optimization
- Error handling strategy
- Testing strategy
- Deployment checklist

**Use this for:**
- Understanding system design
- Understanding module responsibilities
- Learning the authentication flow
- Database schema understanding
- Integration details
- Scaling and deployment

---

## Quick Start

### For Frontend Developers

1. **Read first**: `FRONTEND_DEVELOPMENT_GUIDE.md`
   - Learn how to set up the React project
   - Understand API client configuration
   - Learn state management approach

2. **Reference**: `API_DOCUMENTATION.md`
   - Check endpoint specifications
   - See request/response formats
   - Follow integration examples

3. **Quick lookup**: `QUICK_REFERENCE.md`
   - Fast endpoint lookup
   - Common workflows
   - Troubleshooting

### For Backend Developers

1. **Read first**: `SYSTEM_ARCHITECTURE.md`
   - Understand system design
   - Learn module organization
   - Review security measures

2. **Reference**: `API_DOCUMENTATION.md`
   - Understand endpoint specifications
   - Review error handling
   - Check validation rules

3. **Quick lookup**: `QUICK_REFERENCE.md`
   - Fast endpoint lookup
   - Common operations
   - Status codes

---

## Key Information

### Base URL
```
http://localhost:3000/api
```

### Swagger Documentation
```
http://localhost:3000/api/docs
```

### Authentication
- **Type**: JWT with HTTP-only cookies
- **Access Token**: 15 minutes
- **Refresh Token**: 7 days
- **Methods**: Local (email/password), Google OAuth

### Main Technologies
- **Backend**: NestJS 11.0.1
- **Database**: PostgreSQL
- **Frontend**: React (Vite recommended)
- **Auth**: JWT with Passport.js
- **Payments**: Webpay Plus (Chilean payment gateway)
- **Storage**: AWS S3
- **Email**: Mailjet
- **Job Queue**: BullMQ + Redis

---

## Development Setup

### Backend Setup
```bash
npm install
npm run start:dev
# Runs on http://localhost:3000
```

### Database Setup
```bash
# Configure PostgreSQL in .env
# Run migrations
npm run migration:run
```

### Environment Variables
Create `.env.local`:
```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=ecommerce

PORT=3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_secret
# ... other vars in API_DOCUMENTATION.md
```

### Frontend Setup
```bash
npm create vite@latest app-ecommerce-frontend -- --template react
cd app-ecommerce-frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Module Overview

| Module | Responsibility | Key Entities |
|--------|-----------------|--------------|
| **Auth** | User authentication & JWT tokens | - |
| **User** | User profiles & avatar upload | User |
| **Products** | Product catalog management | Product |
| **Categories** | Product categorization | Category |
| **Cart** | Shopping cart management | Cart, CartItem |
| **Address** | Shipping addresses | Address |
| **Order** | Order management & payment | Order, OrderItem |
| **Payment** | Payment processing | - (Webpay integration) |
| **Storage** | Cloud file storage | - (AWS S3) |
| **Mail** | Email service | - (Mailjet) |
| **Queue** | Background jobs | - (BullMQ) |
| **Config** | Configuration management | - |

---

## Common Workflows

### User Registration & Login
```
POST /auth/register → Logs in automatically
GET /auth/profile → Verify authentication
POST /auth/logout → Logout
POST /auth/login → Login again
POST /auth/refresh → Get new token
```

### Shopping
```
GET /products → Browse products
POST /cart/items → Add to cart
GET /cart → View cart
POST /orders → Create order
POST /orders/:id/payment → Initiate payment
POST /orders/confirm-payment?token_ws=... → Confirm payment (with query param)
```

### Order Management
```
GET /orders → Get user's orders
GET /orders/:id → Get order details
GET /orders/:id/status → Check payment status
PATCH /orders/:id/cancel → Cancel order
GET /orders/:id/receipt → Download receipt
```

---

## API Endpoint Summary

### Public Endpoints (No Auth Required)
- `GET /products` - List products with filters
- `GET /products/:id` - Get product details
- `GET /categories` - List categories
- `GET /categories/:id` - Get category details
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password
- `GET /auth/google` - Google OAuth
- `GET /auth/google/callback` - Google callback

### Protected Endpoints (Require JWT)
- `GET /auth/profile` - Get current user
- `POST /auth/logout` - Logout
- `POST /auth/refresh` - Refresh token
- `GET /cart` - Get user's cart
- `POST /cart/items` - Add to cart
- `PATCH /cart/items/:id` - Update cart item
- `DELETE /cart/items/:id` - Remove from cart
- `DELETE /cart` - Clear cart
- `GET /addresses` - Get user's addresses
- `POST /addresses` - Create address
- `PATCH /addresses/:id` - Update address
- `DELETE /addresses/:id` - Delete address
- `PATCH /addresses/:id/default` - Set default address
- `POST /orders` - Create order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get order details
- `GET /orders/:id/status` - Get payment status
- `POST /orders/:id/payment` - Initiate payment
- `POST /orders/confirm-payment?token_ws=...` - Confirm payment (with query param)
- `PATCH /orders/:id/cancel` - Cancel order
- `GET /orders/:id/receipt` - Download receipt
- `PATCH /users/:id/avatar` - Upload avatar

### Admin Endpoints (Require JWT + Admin Role)
- `GET /users` - List users
- `GET /users/:id` - Get user details
- `POST /users` - Create user
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `POST /products` - Create product
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `POST /categories` - Create category
- `PATCH /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category

---

## Error Handling

All errors follow a standardized format:

```json
{
  "statusCode": 400,
  "message": "Error message or array of messages",
  "error": "BadRequest",
  "timestamp": "2024-01-15T15:30:00.000Z",
  "path": "/api/endpoint"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `422` - Unprocessable Entity (semantic error)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

---

## Testing API Endpoints

### Using Swagger UI (Recommended)
Visit: `http://localhost:3000/api/docs`
- Interactive endpoint testing
- Request/response visualization
- Authentication support

### Using cURL
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  -c cookies.txt

# Get profile (with cookies)
curl http://localhost:3000/api/auth/profile -b cookies.txt
```

### Using Postman/Insomnia
1. Import the Swagger JSON from `/api/docs-json`
2. Configure environment variables
3. Test endpoints with authentication

---

## Database Schema

Key tables:
- `user` - User accounts with roles
- `product` - Product catalog
- `category` - Product categories
- `product_categories` - Product-Category join table
- `cart` - Shopping carts (1 per user)
- `cart_item` - Items in cart
- `address` - User shipping addresses
- `order` - User orders with payment info
- `order_item` - Products in order

All tables include timestamps (`createdAt`, `updatedAt`).
Orders also track `paidAt` and `cancelledAt`.

---

## Performance Notes

### Response Times
- Typical endpoint: <100ms
- Search with filters: <500ms
- File upload to S3: 1-5s
- Payment processing: 2-10s

### Pagination
- Default: 10 items
- Maximum: 100 items per request
- Use `skip` and `take` for pagination

### Caching
- Static assets cached in browser
- Database queries optimized with indices
- Optional Redis caching for expensive queries

---

## Security

### Token Management
- Tokens stored in HTTP-only cookies
- Secure flag enabled in production
- SameSite policy prevents CSRF
- Refresh tokens separate from access tokens

### Input Validation
- All inputs validated via DTOs
- Type checking with TypeScript
- Whitelist approach (unknown properties stripped)

### Password Security
- bcrypt hashing with cost factor 10+
- Refresh tokens hashed with argon2
- Never stored in plain text

### Rate Limiting
- Login endpoint: 5 requests per 15 minutes per IP
- Prevents brute force attacks

### CORS
- Limited to frontend origin
- Credentials enabled for same-origin
- Specific headers allowed

---

## Troubleshooting

### Common Issues

**CORS errors**
- Check `FRONTEND_URL` environment variable
- Ensure axios uses `withCredentials: true`
- Verify backend running on http://localhost:3000

**401 Unauthorized**
- Check token in cookies
- Token may be expired, refresh it
- Check authorization header format

**409 Conflict**
- Email already registered
- Product SKU already exists
- Try different email/SKU

**Payment fails**
- Check Webpay credentials
- Verify commerce code and API key
- Test in INTEGRATION environment first

---

## Next Steps

### For Frontend Developers
1. Read `FRONTEND_DEVELOPMENT_GUIDE.md` (setup & architecture)
2. Set up React project with Vite
3. Configure API client with Axios
4. Implement authentication flow
5. Build product listing page
6. Implement shopping cart
7. Integrate payment processing

### For Backend Developers
1. Review `SYSTEM_ARCHITECTURE.md`
2. Understand module organization
3. Review security measures
4. Set up local development environment
5. Run database migrations
6. Test endpoints with Swagger
7. Deploy to staging/production

---

## Support

- **API Documentation**: See `API_DOCUMENTATION.md` for detailed endpoint specs
- **Frontend Guide**: See `FRONTEND_DEVELOPMENT_GUIDE.md` for React setup
- **Quick Lookup**: Use `QUICK_REFERENCE.md` for fast endpoint lookup
- **Architecture**: Review `SYSTEM_ARCHITECTURE.md` for design details
- **Swagger UI**: `http://localhost:3000/api/docs` for interactive testing

---

## Document Versions

| Document | Size | Version | Last Updated |
|----------|------|---------|--------------|
| API_DOCUMENTATION.md | 32 KB | 1.0 | 2024-01-15 |
| FRONTEND_DEVELOPMENT_GUIDE.md | 28 KB | 1.0 | 2024-01-15 |
| QUICK_REFERENCE.md | 12 KB | 1.0 | 2024-01-15 |
| SYSTEM_ARCHITECTURE.md | 32 KB | 1.0 | 2024-01-15 |

---

**Generated**: January 2024
**Backend Version**: 1.0
**Framework**: NestJS 11.0.1
**Database**: PostgreSQL
