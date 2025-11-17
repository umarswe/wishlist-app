# App Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CUSTOMER                                  │
│                     (Storefront)                                 │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ Clicks wishlist button
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   THEME EXTENSION                                │
│              (Shopify Theme App Block)                           │
│                                                                  │
│  • Liquid template renders button                               │
│  • JavaScript captures click event                              │
│  • Collects product + customer data                             │
│  • Makes fetch() call to API                                    │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ POST /apps/api/wishlist
             │ { shop, productName, productId, customer... }
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API ENDPOINT                                  │
│               (app/routes/api.wishlist.jsx)                      │
│                                                                  │
│  • Validates request data                                       │
│  • Checks for duplicates                                        │
│  • Writes to database                                           │
│  • Returns success/error                                        │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ Prisma ORM
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE                                    │
│                    (SQLite + Prisma)                             │
│                                                                  │
│  ┌──────────────────┐        ┌──────────────────┐              │
│  │  Wishlist Table  │        │  Settings Table  │              │
│  │                  │        │                  │              │
│  │  • shop          │        │  • shop          │              │
│  │  • customerName  │        │  • appName       │              │
│  │  • productName   │        │  • appDesc       │              │
│  │  • productId     │        │  • emailNotif    │              │
│  │  • createdAt     │        │                  │              │
│  └──────────────────┘        └──────────────────┘              │
└────────────▲────────────────────────▲───────────────────────────┘
             │                        │
             │ Read                   │ Read/Write
             │                        │
┌────────────┴─────────────┬──────────┴──────────────────────────┐
│      DASHBOARD           │         SETTINGS                     │
│  (app._index.jsx)        │    (app.settings.jsx)                │
│                          │                                      │
│  • Loads wishlist items  │  • Loads current settings            │
│  • Displays in table     │  • Shows form                        │
│  • Shows statistics      │  • Saves to database                 │
└──────────────────────────┴──────────────────────────────────────┘
             ▲
             │ Rendered by
             │
┌────────────┴──────────────────────────────────────────────────┐
│                      APP LAYOUT                                │
│                   (app/routes/app.jsx)                         │
│                                                                │
│  • Shopify App Bridge integration                             │
│  • Navigation (Dashboard / Settings)                          │
│  • Renders child routes via <Outlet />                        │
└────────────────────────────────────────────────────────────────┘
```

---

## Request Flow Details

### 1. Customer Adds Product to Wishlist

```
┌──────────┐      ┌─────────────┐      ┌──────────┐      ┌──────────┐
│ Customer │─────▶│   Theme     │─────▶│   API    │─────▶│ Database │
│  Clicks  │      │  Extension  │      │ Endpoint │      │          │
└──────────┘      └─────────────┘      └──────────┘      └──────────┘
                        │                     │                 │
                        │ 1. Collects data    │                 │
                        │                     │                 │
                        │ 2. fetch() POST     │                 │
                        │────────────────────▶│                 │
                        │                     │ 3. Validate     │
                        │                     │ 4. Check dups   │
                        │                     │                 │
                        │                     │ 5. INSERT       │
                        │                     │────────────────▶│
                        │                     │                 │
                        │                     │ 6. Return row   │
                        │                     │◀────────────────│
                        │                     │                 │
                        │ 7. JSON response    │                 │
                        │◀────────────────────│                 │
                        │                     │                 │
                        │ 8. Update UI        │                 │
```

### 2. Merchant Views Dashboard

```
┌──────────┐      ┌─────────────┐      ┌──────────┐
│ Merchant │─────▶│  Dashboard  │─────▶│ Database │
│  Visits  │      │   Route     │      │          │
│   /app   │      │             │      │          │
└──────────┘      └─────────────┘      └──────────┘
                        │                     │
                        │ 1. loader()         │
                        │                     │
                        │ 2. SELECT *         │
                        │    FROM Wishlist    │
                        │────────────────────▶│
                        │                     │
                        │ 3. Return rows      │
                        │◀────────────────────│
                        │                     │
                        │ 4. Render table     │
                        │    with data        │
```

### 3. Merchant Updates Settings

```
┌──────────┐      ┌─────────────┐      ┌──────────┐
│ Merchant │─────▶│  Settings   │─────▶│ Database │
│  Saves   │      │   Route     │      │          │
└──────────┘      └─────────────┘      └──────────┘
                        │                     │
                        │ 1. Submit form      │
                        │                     │
                        │ 2. action()         │
                        │                     │
                        │ 3. UPSERT           │
                        │    Settings         │
                        │────────────────────▶│
                        │                     │
                        │ 4. Success          │
                        │◀────────────────────│
                        │                     │
                        │ 5. Show toast       │
```

---

## Component Hierarchy

```
<AppProvider> (app.jsx)
│
├── <s-app-nav>
│   ├── Dashboard link
│   └── Settings link
│
└── <Outlet> (Renders child routes)
    │
    ├── Dashboard (app._index.jsx)
    │   ├── <s-page heading="Dashboard">
    │   ├── Overview section
    │   │   └── Stats boxes
    │   ├── Wishlist items table
    │   │   ├── Customer column
    │   │   ├── Product column
    │   │   └── Date column
    │   └── Sidebar
    │       ├── Quick info
    │       └── Quick actions
    │
    └── Settings (app.settings.jsx)
        ├── <s-page heading="Settings">
        ├── App configuration section
        │   ├── App name input
        │   └── Description textarea
        ├── Notification settings
        │   └── Email checkbox
        └── Sidebar
            ├── Settings summary
            └── Help resources
```

---

## Data Models

### Wishlist Model

```typescript
interface Wishlist {
  id: number;              // Auto-increment
  shop: string;            // "mystore.myshopify.com"
  customerName?: string;   // "John Doe" or null
  customerEmail?: string;  // "john@example.com" or null
  customerId?: string;     // "12345" or null
  productName: string;     // "Cool T-Shirt"
  productId: string;       // "gid://shopify/Product/123"
  productImage?: string;   // "https://..."
  createdAt: Date;         // Auto-generated timestamp
}
```

### Settings Model

```typescript
interface Settings {
  id: number;                  // Auto-increment
  shop: string;                // Unique - "mystore.myshopify.com"
  appName: string;             // "My Wishlist App"
  appDescription: string;      // "..."
  emailNotifications: boolean; // true/false
  createdAt: Date;            // Auto-generated
  updatedAt: Date;            // Auto-updated
}
```

---

## API Specification

### POST /apps/api/wishlist
**Purpose:** Add product to wishlist

**Request Body:**
```json
{
  "shop": "mystore.myshopify.com",     // Required
  "productName": "Product Name",        // Required
  "productId": "12345",                // Required
  "productImage": "https://...",       // Optional
  "customerName": "John Doe",          // Optional
  "customerEmail": "john@test.com",    // Optional
  "customerId": "98765"                // Optional
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Product added to wishlist",
  "data": {
    "id": 1,
    "shop": "mystore.myshopify.com",
    "productName": "Product Name",
    // ... other fields
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Missing required fields: shop, productName, or productId"
}
```

**Duplicate Response (200):**
```json
{
  "success": false,
  "message": "Product already in wishlist"
}
```

### DELETE /apps/api/wishlist
**Purpose:** Remove product from wishlist

**Request Body:**
```json
{
  "shop": "mystore.myshopify.com",     // Required
  "productId": "12345",                // Required
  "customerId": "98765"                // Optional
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Product removed from wishlist"
}
```

---

## File Dependencies

```
app/routes/app._index.jsx
├── react-router (useLoaderData)
├── ../shopify.server (authenticate)
└── ../db.server (db.wishlist.findMany)

app/routes/app.settings.jsx
├── react-router (useLoaderData, useFetcher)
├── @shopify/app-bridge-react (useAppBridge)
├── ../shopify.server (authenticate)
└── ../db.server (db.settings.upsert)

app/routes/api.wishlist.jsx
└── ../db.server (db.wishlist.create/deleteMany)

app/routes/app.jsx
├── react-router (Outlet, useLoaderData)
├── @shopify/shopify-app-react-router/react (AppProvider)
└── ../shopify.server (authenticate)

extensions/wishlist-icon/blocks/wishlist-icon.liquid
├── Liquid (template syntax)
└── JavaScript (fetch API)
```

---

## Technology Stack

### Frontend
- **Framework:** React 18
- **Router:** React Router v7
- **UI:** Shopify Polaris Web Components
- **Bundler:** Vite

### Backend
- **Runtime:** Node.js 20+
- **Framework:** React Router (server)
- **ORM:** Prisma
- **Database:** SQLite

### Shopify Integration
- **App Bridge:** For embedded app
- **Theme Extensions:** For storefront
- **Admin API:** For authentication

### Development
- **Language:** JavaScript (JSX)
- **Package Manager:** npm
- **CLI:** Shopify CLI

---

## Security Considerations

### Authentication
- All admin routes protected by `authenticate.admin()`
- Shop verification in API endpoints
- Session-based authentication via Shopify

### Data Validation
- Required field checking in API
- Type validation via Prisma schema
- Duplicate prevention

### Database
- Shop isolation (multi-tenant safe)
- Proper indexing for performance
- Unique constraints on settings.shop

---

## Performance Optimizations

### Database Queries
- Indexed shop field for fast lookups
- OrderBy on createdAt (DESC) for recent items
- Limited fields in SELECT queries

### Frontend
- React Router loaders for parallel data fetching
- Optimistic UI updates in theme extension
- Minimal re-renders with proper state management

### API
- Early validation to fail fast
- Efficient duplicate checking
- JSON responses (lightweight)

---

## Scalability Notes

### Current Limitations
- SQLite (single-file database)
- No caching layer
- Synchronous API calls

### Future Improvements
- Migrate to PostgreSQL for production
- Add Redis for caching
- Implement background jobs for emails
- Add pagination to dashboard
- Index optimization for large datasets

---

## Deployment Architecture

```
┌──────────────────────────────────────┐
│        Shopify Platform              │
│  ┌──────────────────────────────┐   │
│  │     Merchant Admin           │   │
│  │  (Embedded App iframe)       │   │
│  └────────────┬─────────────────┘   │
│               │                      │
│  ┌────────────┴─────────────────┐   │
│  │      Customer Storefront     │   │
│  │   (Theme Extension Block)    │   │
│  └────────────┬─────────────────┘   │
└───────────────┼──────────────────────┘
                │
                │ HTTPS
                ▼
┌──────────────────────────────────────┐
│        Your App Server               │
│  (Hosted on your infrastructure)     │
│                                      │
│  ┌─────────────────────────────┐    │
│  │   React Router Server       │    │
│  │   • Authentication          │    │
│  │   • Route handlers          │    │
│  │   • API endpoints           │    │
│  └──────────┬──────────────────┘    │
│             │                        │
│  ┌──────────▼──────────────────┐    │
│  │   Prisma ORM                │    │
│  └──────────┬──────────────────┘    │
│             │                        │
│  ┌──────────▼──────────────────┐    │
│  │   Database (SQLite/PG)      │    │
│  └─────────────────────────────┘    │
└──────────────────────────────────────┘
```

---

## Maintenance Guide

### Regular Tasks
- Monitor database size
- Review error logs
- Check API response times
- Update dependencies

### Database Maintenance
```bash
# Backup
cp prisma/dev.sqlite prisma/backup-$(date +%Y%m%d).sqlite

# Optimize
npx prisma db push --skip-generate

# View data
npx prisma studio
```

### Monitoring Points
- API endpoint response times
- Database query performance
- Error rates in logs
- Theme extension load times

---

This architecture provides a solid foundation for a production-ready wishlist app with room for growth and optimization.

