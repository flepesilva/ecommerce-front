# System Architecture - E-Commerce Backend

Complete architectural overview of the backend system.

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Diagram](#architecture-diagram)
4. [Core Modules](#core-modules)
5. [Authentication System](#authentication-system)
6. [Database Design](#database-design)
7. [API Layer](#api-layer)
8. [Business Logic Layer](#business-logic-layer)
9. [Data Access Layer](#data-access-layer)
10. [External Integrations](#external-integrations)
11. [Deployment & DevOps](#deployment--devops)

---

## Overview

### Project Type
- **Framework**: NestJS (Node.js/TypeScript)
- **Architecture**: Modular monolithic architecture
- **Pattern**: MVC-like with Controllers, Services, Entities
- **Database**: PostgreSQL
- **API Style**: RESTful
- **Authentication**: JWT (with refresh tokens)
- **Authorization**: Role-based (RBAC)

### Key Characteristics
- Modular design with feature-based modules
- Separation of concerns (Controllers, Services, Repositories)
- Global error handling and validation
- Rate limiting for security
- Comprehensive logging capability
- Support for async operations (queues)
- Cloud storage integration (AWS S3)
- Payment gateway integration (Webpay)
- Email service integration (Mailjet)

---

## Technology Stack

### Backend Framework
- **NestJS 11.0.1** - Progressive Node.js framework
- **Express.js** - HTTP server (used by NestJS)
- **TypeScript** - Type-safe development

### Database & ORM
- **PostgreSQL** - Relational database
- **TypeORM** - Object-Relational Mapping
- **Migrations** - Database version control

### Authentication & Security
- **Passport.js** - Authentication library
- **JWT (jsonwebtoken)** - Token generation
- **bcrypt** - Password hashing
- **argon2** - Enhanced password hashing
- **express-rate-limit** - Rate limiting

### External Services
- **AWS SDK** - Cloud storage (S3)
- **Transbank SDK** - Webpay payment integration
- **Mailjet SDK** - Email service
- **Bull** - Job queue
- **Redis** - Cache & queue broker

### Validation & Serialization
- **class-validator** - DTO validation
- **class-transformer** - Object transformation

### Development Tools
- **TypeScript** - Language
- **Prettier** - Code formatting
- **ESLint** - Linting
- **Jest** - Testing framework

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     HTTP Clients (React)                      │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      CORS Middleware                          │
│                  (origin: localhost:5173)                     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              Controllers & Route Handlers                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐      │
│  │Auth      │ │Products  │ │Cart      │ │Orders     │      │
│  │Controller│ │Controller│ │Controller│ │Controller │ ...  │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘      │
└──────────────────────────────┬──────────────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
    ┌────────────┐        ┌────────────┐      ┌─────────────┐
    │Guards      │        │Pipes       │      │Interceptors │
    ├────────────┤        ├────────────┤      ├─────────────┤
    │JwtGuard    │        │Validation  │      │Error        │
    │RolesGuard  │        │Transform   │      │Response     │
    │RateLimit   │        │Custom      │      │Logging      │
    └────────────┘        └────────────┘      └─────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              Services & Business Logic                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐      │
│  │Auth      │ │Products  │ │Cart      │ │Orders     │ ...  │
│  │Service   │ │Service   │ │Service   │ │Service    │      │
│  └──────────┘ └──────────┘ └──────────┘ └────────────┘      │
└──────────────────────────────┬──────────────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
    ┌────────────┐        ┌────────────┐      ┌─────────────┐
    │Repositories│        │Email       │      │Payment      │
    │(TypeORM)   │        │Service     │      │Strategy     │
    │            │        │            │      │             │
    └────────────┘        └────────────┘      └─────────────┘
         │                       │                   │
         │                       │                   │
         ▼                       ▼                   ▼
    ┌─────────────────┐ ┌──────────────┐   ┌─────────────┐
    │   PostgreSQL    │ │  Mailjet     │   │  Webpay     │
    │    Database     │ │  (Email)     │   │ (Payments)  │
    └─────────────────┘ └──────────────┘   └─────────────┘
         │
         ├─ AWS S3 (File Storage)
         ├─ BullMQ + Redis (Job Queue)
         └─ Caching
```

---

## Core Modules

### Module Organization

Each module follows a consistent structure:

```
module/
├── controllers/           # HTTP request handlers
├── services/             # Business logic
├── entities/             # Database models
├── dtos/                 # Data transfer objects
├── guards/               # Authorization guards (if any)
├── strategies/           # Authentication strategies (auth module)
├── module.ts             # Module definition
└── constants.ts          # Module-specific constants
```

### 1. Auth Module (`src/auth/`)

**Responsibilities:**
- User authentication (local & OAuth)
- JWT token generation and validation
- Password reset workflow
- Session management

**Key Files:**
- `auth.controller.ts` - Login, register, refresh endpoints
- `auth.service.ts` - Authentication logic
- `strategies/` - Passport strategies (JWT, Local, Google)
- `guards/` - Authentication guards

**Exported Entities:**
- None (uses User from user module)

**External Dependencies:**
- Google OAuth API
- Email service (for password reset)

---

### 2. User Module (`src/user/`)

**Responsibilities:**
- User profile management
- User CRUD operations (admin)
- Avatar upload to S3
- Role-based access control

**Key Files:**
- `user.controller.ts` - User CRUD endpoints
- `user.service.ts` - User management logic
- `user.entity.ts` - User database model

**Exported Entities:**
- `User` - User database entity with fields:
  - id, firstName, lastName, email, password
  - role, avatarUrl, isActive, isOAuthUser
  - hashedRefreshToken (for refresh token validation)

**External Dependencies:**
- AWS S3 for avatar storage
- bcrypt for password hashing

---

### 3. Products Module (`src/products/`)

**Responsibilities:**
- Product catalog management
- Product search and filtering
- Category association
- Admin product CRUD

**Key Files:**
- `products.controller.ts` - Product endpoints
- `products.service.ts` - Product business logic
- `products.entity.ts` - Product database model

**Exported Entities:**
- `Product` - Product model with fields:
  - id, name, description, sku, price
  - stock, slug, mainImage, images, active
  - categories (ManyToMany relationship)

**Features:**
- Full-text search on name and description
- Filter by price range, category, stock status
- Slug-based URL-friendly identifiers
- Image storage (S3 URLs)

---

### 4. Categories Module (`src/categories/`)

**Responsibilities:**
- Category management
- Product categorization
- Category filtering

**Key Files:**
- `categories.controller.ts` - Category endpoints
- `categories.service.ts` - Category logic
- `categories.entity.ts` - Category database model

**Exported Entities:**
- `Category` - Category model with fields:
  - id, name, description, active
  - products (ManyToMany relationship)

---

### 5. Cart Module (`src/cart/`)

**Responsibilities:**
- Shopping cart management
- Cart item operations
- Cart total calculations
- Cart persistence

**Key Files:**
- `cart.controller.ts` - Cart endpoints
- `services/cart.service.ts` - Cart business logic
- `entities/cart.entity.ts` - Cart model
- `entities/cart-item.entity.ts` - Cart item model

**Exported Entities:**
- `Cart` - User's shopping cart
- `CartItem` - Individual items in cart

**Features:**
- One cart per user
- Real-time quantity and total updates
- Price snapshot at add-time (helps with consistency)

---

### 6. Address Module (`src/address/`)

**Responsibilities:**
- User address management
- Default address handling
- Address types (HOME, WORK)
- Shipping address support

**Key Files:**
- `address.controller.ts` - Address endpoints
- `address.service.ts` - Address logic
- `address.entity.ts` - Address model

**Exported Entities:**
- `Address` - User address with fields:
  - id, userId, streetAddress, city, country
  - state, postalCode, apartmentNumber, addressType
  - phone, instructions, isDefault

---

### 7. Order Module (`src/order/`)

**Responsibilities:**
- Order creation from cart
- Order management
- Order status tracking
- Payment integration
- Receipt generation

**Key Files:**
- `order.controller.ts` - Order endpoints
- `order.service.ts` - Order business logic
- `services/receipt.service.ts` - PDF receipt generation
- `entities/order.entity.ts` - Order model
- `entities/order-item.entity.ts` - Order item model

**Exported Entities:**
- `Order` - Order model with comprehensive fields
- `OrderItem` - Individual products in order

**Features:**
- Order number generation for customer reference
- Webpay integration for payment processing
- Stock management (decrements on order creation)
- Comprehensive payment data storage (JSON)
- Order status tracking (PENDING, COMPLETED, CANCELLED)
- Payment status tracking (PENDING, AUTHORIZED, REJECTED)
- PDF receipt generation

---

### 8. Payment Module (`src/payment/`)

**Responsibilities:**
- Payment processing strategy implementation
- Webpay Plus integration
- Transaction management

**Key Files:**
- `strategies/webpay.strategy.ts` - Webpay implementation
- `factories/payment-strategy.factory.ts` - Strategy factory pattern

**Features:**
- Pluggable payment provider system
- Webpay Plus support (Chilean payment gateway)
- Transaction token generation
- Payment confirmation
- Refund/nullify operations

---

### 9. Storage Module (`src/storage/`)

**Responsibilities:**
- AWS S3 file uploads
- URL generation
- File management

**Key Files:**
- `storage.service.ts` - S3 operations

**Features:**
- Avatar uploads
- Product image storage
- Automatic URL generation
- File cleanup (if needed)

---

### 10. Mail Module (`src/mail/`)

**Responsibilities:**
- Email sending
- Email templates
- Email queue integration

**Key Files:**
- `mail.service.ts` - Email operations
- `templates/` - HTML email templates

**Emails Sent:**
- Welcome email on registration
- Password reset email
- Order confirmation email
- Payment confirmation email

**Uses:**
- Mailjet for email delivery
- Handlebars for template rendering
- Queue system for async sending

---

### 11. Queue Module (`src/queue/`)

**Responsibilities:**
- Background job processing
- Async task handling
- Email queue management

**Key Files:**
- `queue.module.ts` - Queue configuration
- Job processors for each queue

**Features:**
- BullMQ for job management
- Redis for message broker
- Retry logic for failed jobs
- Email queue for async sending

---

### 12. Config Module (`src/config/`)

**Responsibilities:**
- Environment-based configuration
- Database configuration
- Service configuration

**Key Files:**
- `db.config.ts` - TypeORM configuration
- `jwt.config.ts` - JWT settings
- `auth.config.ts` - Auth configuration

**Pattern:**
- ConfigService from @nestjs/config
- registerAs() for typed config sections
- Environment variables with defaults

---

## Authentication System

### Authentication Flow Diagram

```
┌─────────────┐
│   Login     │
└──────┬──────┘
       │
       ▼
┌──────────────────────────┐
│ LocalAuthGuard Validates │
│ Email & Password         │
└──────┬───────────────────┘
       │
       ├─ Valid: Generate tokens
       │
       ├─ Invalid: Return 401
       │
       ▼
┌──────────────────────────┐
│ JwtService Generates:    │
│ - Access Token (15 min)  │
│ - Refresh Token (7 days) │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Store in HTTP-only       │
│ Cookies (Secure flag)    │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Return User Data &       │
│ Token Info               │
└──────────────────────────┘
```

### Token Strategy

**JWT Tokens:**
- **Algorithm**: HS256
- **Access Token**: 15 minutes expiration
- **Refresh Token**: 7 days expiration
- **Storage**: HTTP-only cookies (secure)
- **Claims**: user id, email, role

**Refresh Flow:**
1. Access token expires
2. Frontend sends POST /auth/refresh with refresh token
3. Backend validates refresh token
4. New access token generated and returned in cookie
5. Original request retried

### Guards Hierarchy

```
Global Guards (Applied to all routes unless @Public())
    ↓
JwtAuthGuard (Validates JWT token)
    ├─ Valid token → Extract user → Attach to request
    ├─ Invalid token → 401 Unauthorized
    └─ @Public() decorator → Skip

Endpoint-level Guards
    ├─ RolesGuard (Check user role)
    │  ├─ User has required role → Allow
    │  └─ User lacks role → 403 Forbidden
    │
    ├─ RateLimitingGuard
    │  ├─ Within limit → Allow
    │  └─ Exceeded limit → 429 Too Many Requests
    │
    └─ Custom Guards (as needed)
```

### OAuth Integration (Google)

```
┌──────────────┐
│ Frontend     │
│ Redirects to │
│ /auth/google │
└──────┬───────┘
       │
       ▼
┌──────────────────────────┐
│ GoogleAuthGuard          │
│ Redirects to Google      │
│ Login Page               │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ User Logs in with        │
│ Google Credentials       │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Google Redirects to      │
│ /auth/google/callback    │
│ with authorization code  │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Backend Exchanges code   │
│ for Google tokens        │
└──────┬───────────────────┘
       │
       ├─ User exists → Login
       │
       └─ User doesn't exist → Create + Login
              ↓
┌──────────────────────────┐
│ Set JWT tokens in        │
│ cookies                  │
└──────┬───────────────────┘
       │
       ▼
┌──────────────────────────┐
│ Redirect to Frontend     │
│ (User logged in)         │
└──────────────────────────┘
```

---

## Database Design

### Entity Relationship Diagram

```
┌─────────────────┐
│     User        │
├─────────────────┤
│ id (PK)         │
│ email (UNIQUE)  │
│ password        │
│ firstName       │
│ lastName        │
│ role            │
│ avatarUrl       │
│ isActive        │
│ isOAuthUser     │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌─────────┐  ┌──────────────┐
│  Cart   │  │  Address     │
└────┬────┘  └────┬─────────┘
     │            │
     ▼            ▼
┌──────────┐  One to Many
│ CartItem │  (1 User : N Addresses)
└──────────┘

                Also:
                User 1 : N Orders
                User 1 : 1 Cart
```

```
┌─────────────────┐
│    Product      │
├─────────────────┤
│ id (PK)         │
│ name            │
│ sku (UNIQUE)    │
│ price           │
│ stock           │
│ slug (UNIQUE)   │
│ mainImage       │
│ images          │
│ active          │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
    Many to Many
         │
         ▼
┌─────────────────┐
│    Category     │
├─────────────────┤
│ id (PK)         │
│ name (UNIQUE)   │
│ description     │
│ active          │
└────────┬────────┘
```

```
┌─────────────────┐
│     Order       │
├─────────────────┤
│ id (PK)         │
│ userId (FK)     │
│ orderNumber     │
│ buyOrder        │
│ totalAmount     │
│ status          │
│ paymentStatus   │
│ paymentData     │
│ token           │
│ shippingAddr... │
│ createdAt       │
│ paidAt          │
│ cancelledAt     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   OrderItem     │
├─────────────────┤
│ id (PK)         │
│ orderId (FK)    │
│ productId (FK)  │
│ quantity        │
│ price (snapshot)│
└─────────────────┘
```

### Database Indices

```typescript
// For performance optimization

User
  - email (UNIQUE INDEX)

Product
  - sku (UNIQUE INDEX)
  - slug (UNIQUE INDEX)
  - idx_product_active

Category
  - name (UNIQUE INDEX)

Order
  - idx_order_user_id (on userId)
  - idx_order_buy_order (UNIQUE on buyOrder)
  - idx_order_created_at (for sorting/filtering)

OrderItem
  - idx_orderitem_order_id
  - idx_orderitem_product_id

Address
  - idx_address_user_id
  - idx_address_user_default (composite: userId, isDefault)

Cart
  - idx_cart_user_id (UNIQUE)

CartItem
  - idx_cartitem_cart_id
  - idx_cartitem_product_id
```

### Data Integrity

- **Foreign Keys**: All relationships have FK constraints
- **Cascading**: User deletion cascades to Cart, Address, Order
- **Uniqueness**: Email, SKU, Slug, Product-Category pairs
- **Not Null**: Required fields have NOT NULL constraints
- **Defaults**: Status fields have sensible defaults

---

## API Layer

### Request Handling Pipeline

```
HTTP Request
    ↓
CORS Middleware
    ↓
Cookie Parser
    ↓
Global Pipes (ValidationPipe)
    - Validates DTO
    - Transforms data
    - Strips unknown properties
    ↓
Route Handler (Controller)
    ↓
Guards (JWT, Roles, Rate Limit)
    - Check authentication
    - Check authorization
    - Check rate limits
    ↓
Route Handler Executes
    - Calls service methods
    ↓
Interceptors
    - Transform response
    - Add metadata
    ↓
Exception Filter
    - Catch errors
    - Format error response
    ↓
HTTP Response
```

### Response Format

**Success Response:**
```json
{
  "statusCode": 200,
  "data": { ... },
  "message": "Success"
}
```

**Error Response:**
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "BadRequest",
  "timestamp": "2024-01-15T10:30:00Z",
  "path": "/api/endpoint"
}
```

### Validation Strategy

- **Global ValidationPipe** applies to all requests
- **DTOs** define expected data structure
- **class-validator** decorators enforce rules
- **class-transformer** handles type casting
- **Custom validators** for complex rules

Example:
```typescript
class CreateProductDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsInt()
  @Min(0)
  stock: number;
}
```

---

## Business Logic Layer

### Service Architecture

Each service handles:
- **CRUD Operations**: Create, Read, Update, Delete
- **Business Rules**: Validation, constraints, workflows
- **Relationships**: Managing data relationships
- **External Integration**: Calls to APIs, storage, email, etc.

### Transaction Management

Critical operations wrapped in transactions:
- Order creation (decrements stock, creates order items)
- Payment confirmation (updates order status, stock)
- Cart operations (consistency across cart items)

### Caching Strategy

- **Browser Cache**: Static assets (images)
- **HTTP Cache Headers**: For GET requests
- **Redis Cache** (optional): For expensive queries

---

## Data Access Layer

### Repository Pattern (TypeORM)

```typescript
// Service uses repositories
constructor(
  private readonly productRepository: Repository<Product>,
  private readonly orderRepository: Repository<Order>,
) {}

// Queries through repository
const product = await this.productRepository.findOne({
  where: { id: productId },
});

const orders = await this.orderRepository.find({
  where: { userId },
  relations: ['items', 'items.product'],
});
```

### Query Optimization

- **Eager Loading**: Load relationships in single query
- **Lazy Loading**: Load on-demand (careful with N+1)
- **Selective Columns**: Only fetch needed fields
- **Pagination**: Limit results size
- **Indices**: On frequently queried columns

### Soft Deletes (Not currently used, but recommended)

```typescript
@DeleteDateColumn()
deletedAt: Date;

// Queries automatically exclude soft-deleted rows
```

---

## External Integrations

### 1. AWS S3 (Cloud Storage)

**Use Cases:**
- Avatar uploads
- Product images
- User-generated content

**Flow:**
```
User uploads file
    ↓
Backend validates file
    ↓
Upload to S3
    ↓
Generate public URL
    ↓
Store URL in database
    ↓
Return URL to frontend
```

**Configuration:**
```typescript
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=bucket-name
```

### 2. Webpay Plus (Payment Gateway)

**Integration Type**: Server-to-server + Client redirect

**Flow:**
```
1. Order created
2. Backend requests transaction with Webpay
   → Webpay returns token
3. Frontend redirects to Webpay form with token
4. User completes payment
5. Webpay redirects to frontend with response token
6. Frontend sends token to backend
7. Backend confirms transaction with Webpay
8. Order updated with payment status
```

**Key Fields:**
- Commerce Code
- API Key
- Environment (INTEGRATION/PRODUCTION)

**Transaction Types:**
- Authorization (immediate)
- Capture
- Refund/Nullify

### 3. Mailjet (Email Service)

**Use Cases:**
- Welcome email
- Password reset email
- Order confirmation
- Payment confirmation

**Architecture:**
```
Application
    ↓
Mail Service
    ↓
Email Queue (BullMQ)
    ↓
Queue Processor
    ↓
Mailjet API
    ↓
SMTP Server
    ↓
User Inbox
```

**Templates:**
- Handlebars-based
- HTML templates with variables
- Responsive design

### 4. Redis + BullMQ (Job Queue)

**Use Cases:**
- Background email sending
- Heavy computations
- Scheduled tasks

**Benefits:**
- Async task processing
- Retry on failure
- Job persistence
- Worker scaling

---

## Deployment & DevOps

### Environment-Based Configuration

```
Development
├─ POSTGRES_DB: localhost:5432
├─ FRONTEND_URL: http://localhost:5173
└─ NODE_ENV: development

Staging
├─ POSTGRES_DB: staging-db.example.com
├─ FRONTEND_URL: https://staging.example.com
└─ NODE_ENV: production

Production
├─ POSTGRES_DB: prod-db.example.com
├─ FRONTEND_URL: https://example.com
└─ NODE_ENV: production
```

### Database Migrations

```bash
npm run migration:generate -- src/migrations/CreateInitial
npm run migration:run
npm run migration:revert
```

### Docker Deployment (Recommended)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### Scaling Considerations

**Stateless Design:**
- Services are stateless
- Auth state in JWT tokens
- Session state in database/cache

**Database:**
- Connection pooling
- Read replicas for scalability
- Backup strategy

**Queue System:**
- Multiple workers for job processing
- Redis high availability
- Job retry strategy

**Cache:**
- Redis for distributed cache
- Cache invalidation strategy
- TTL for cached items

### Monitoring & Logging

**Metrics to Track:**
- Request response times
- Error rates
- Database query performance
- Queue job status

**Logs:**
- Application logs
- Access logs
- Error logs
- Database query logs

---

## Security Measures

### Authentication
- HTTP-only cookies for token storage
- Secure flag in production
- SameSite policy to prevent CSRF

### Authorization
- JWT validation on protected routes
- Role-based access control
- Resource ownership verification

### Input Validation
- DTO-based validation
- Type checking with TypeScript
- XSS prevention through sanitization

### SQL Injection Prevention
- TypeORM parameterized queries
- Prepared statements

### Rate Limiting
- 5 requests per 15 minutes on login
- Prevents brute force attacks

### CORS
- Specific origin allowlist
- Credentials enabled for same-origin requests

### Password Security
- bcrypt hashing (cost factor: 10+)
- No plain text storage
- Password reset tokens

### Secrets Management
- Environment variables
- Never commit secrets
- Use .env.local for local development

---

## Performance Optimization

### Database
- Indices on frequently queried columns
- Eager loading of relationships
- Pagination for large result sets
- Connection pooling

### Caching
- HTTP cache headers
- Browser caching for static assets
- Optional Redis caching

### API
- Pagination (skip/take)
- Filtering to reduce data
- Response filtering (only needed fields)
- Compression with gzip

### Frontend Communication
- Batch requests when possible
- Debounce search queries
- Cancel previous requests when new ones made

---

## Error Handling Strategy

### Global Error Filter

```typescript
// Catches all exceptions and formats response
try {
  // Controller logic
} catch (error) {
  // GlobalExceptionFilter formats response
  // Returns standardized error JSON
}
```

### Error Types

```
BadRequestException (400)
UnauthorizedException (401)
ForbiddenException (403)
NotFoundException (404)
ConflictException (409)
UnprocessableEntityException (422)
TooManyRequestsException (429)
InternalServerErrorException (500)
```

---

## Testing Strategy

### Unit Tests
- Test services in isolation
- Mock dependencies
- Cover business logic

### Integration Tests
- Test module interactions
- Mock external services
- Test full request/response flow

### E2E Tests
- Test complete user workflows
- Against test database
- Test all endpoints

---

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificate installed
- [ ] CORS origins updated
- [ ] Payment gateway credentials set
- [ ] AWS S3 credentials configured
- [ ] Email service credentials set
- [ ] Redis configured and running
- [ ] Database backups scheduled
- [ ] Logging configured
- [ ] Monitoring set up
- [ ] CI/CD pipeline configured

---

## Summary

This architecture provides:
- **Modularity**: Feature-based modules
- **Scalability**: Stateless services, async processing
- **Security**: JWT auth, rate limiting, input validation
- **Maintainability**: Clear separation of concerns
- **Extensibility**: Easy to add new features/integrations
- **Performance**: Optimized queries, caching

The system is designed to handle typical e-commerce operations while maintaining code quality and security best practices.

---

Last Updated: January 2024
