# Wishlist App for Shopify

A simple and clean Shopify wishlist app that allows customers to save their favorite products and merchants to track wishlist activity.

## Features

- **Dashboard**: View all wishlist items with customer name, product name, and date added
- **Settings**: Configure app name, description, and email notifications
- **Theme Extension**: Beautiful wishlist button for product pages
- **Real-time Tracking**: Automatically records customer information when products are added

## Project Structure

```
wishlist-app/
├── app/
│   ├── routes/
│   │   ├── app._index.jsx          # Dashboard - Shows all wishlist items
│   │   ├── app.settings.jsx        # Settings page
│   │   ├── api.wishlist.jsx        # API endpoint for wishlist operations
│   │   └── app.jsx                 # Main app layout with navigation
│   ├── db.server.js                # Database connection
│   └── shopify.server.js           # Shopify authentication
├── extensions/
│   └── wishlist-icon/              # Theme extension for storefront
│       └── blocks/
│           └── wishlist-icon.liquid
├── prisma/
│   └── schema.prisma               # Database schema
└── package.json
```

## Database Schema

### Wishlist Table
- `id`: Auto-incrementing ID
- `shop`: Shop domain
- `customerName`: Customer name (optional)
- `customerEmail`: Customer email (optional)
- `customerId`: Shopify customer ID (optional)
- `productName`: Product name
- `productId`: Shopify product ID
- `productImage`: Product image URL (optional)
- `createdAt`: Timestamp when added

### Settings Table
- `id`: Auto-incrementing ID
- `shop`: Shop domain (unique)
- `appName`: App display name
- `appDescription`: App description
- `emailNotifications`: Boolean for email notifications
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
npx prisma generate
npx prisma migrate dev
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Deploy Theme Extension
After starting the app, the theme extension will be available in the merchant's theme editor under "App blocks" > "Wishlist Button".

## How It Works

### Dashboard (app._index.jsx)
The dashboard displays all wishlist items in a clean table format:
- Shows customer name (or "Guest" if not logged in)
- Displays product name with image
- Shows date and time when added
- Provides overview statistics

### Settings (app.settings.jsx)
Simple settings page where merchants can:
- Set app name and description
- Toggle email notifications
- View current settings summary

### API Endpoint (api.wishlist.jsx)
Handles wishlist operations:
- `POST`: Add product to wishlist
- `DELETE`: Remove product from wishlist

**Required fields for POST:**
- `shop`: Shop domain
- `productName`: Product name
- `productId`: Product ID

**Optional fields:**
- `customerName`, `customerEmail`, `customerId`
- `productImage`

### Theme Extension
The wishlist button can be added to any theme section via the theme editor. It features:
- Multiple icon styles (heart, star, bookmark, plus)
- Customizable colors, sizes, and text
- Optional counter showing how many people wishlisted
- Automatic customer and product data collection

## API Usage

### Add to Wishlist
```javascript
fetch('/apps/api/wishlist', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    shop: 'mystore.myshopify.com',
    productName: 'Cool Product',
    productId: '12345678',
    productImage: 'https://...',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    customerId: '98765'
  })
})
```

### Remove from Wishlist
```javascript
fetch('/apps/api/wishlist', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    shop: 'mystore.myshopify.com',
    productId: '12345678',
    customerId: '98765' // optional
  })
})
```

## Tech Stack

- **Framework**: React Router v7
- **UI Components**: Shopify Polaris Web Components
- **Database**: SQLite with Prisma ORM
- **Authentication**: Shopify App Bridge
- **Theme Extension**: Liquid

## Development

The app uses:
- React Router for routing and data loading
- Shopify App Bridge for embedded app functionality
- Prisma for database operations
- Shopify Theme Extensions for storefront integration

## Customization

### Changing the Dashboard Layout
Edit `app/routes/app._index.jsx` to modify the dashboard appearance.

### Adding More Settings
1. Update the Prisma schema in `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name your_migration_name`
3. Update `app/routes/app.settings.jsx` to include new fields

### Customizing the Wishlist Button
Use the theme editor to customize:
- Icon style and color
- Button text and appearance
- Border and padding
- Counter display

## Support

For issues or questions, refer to:
- [Shopify App Development Docs](https://shopify.dev/docs/apps)
- [React Router Docs](https://reactrouter.com/)
- [Prisma Docs](https://www.prisma.io/docs)

## License

MIT
