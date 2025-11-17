# Quick Start Guide

## Your Wishlist App is Ready! 🎉

I've rebuilt your wishlist app from scratch with a clean, simple architecture. Here's everything you need to know:

## What's Included

### 1. **Dashboard** (`/app`)
Shows all wishlist items in a clean table with:
- Customer name (or "Guest")
- Product name and image
- Date added
- Quick statistics

### 2. **Settings Page** (`/app/settings`)
Simple settings including:
- App name
- App description
- Email notification toggle

### 3. **API Endpoint** (`/apps/api/wishlist`)
- `POST` - Add items to wishlist
- `DELETE` - Remove items from wishlist

### 4. **Theme Extension** (Wishlist Button)
A beautiful, customizable button customers can use to add products to their wishlist.

## Getting Started

### Step 1: Start the Development Server
```bash
npm run dev
```

This will:
- Start your app server
- Connect to Shopify
- Make the app available in your development store

### Step 2: Install the App
1. Follow the URL provided by the CLI
2. Log in to your Shopify Partner account
3. Select your development store
4. Install the app

### Step 3: Add the Wishlist Button to Your Theme
1. In your Shopify admin, go to **Online Store → Themes**
2. Click **Customize** on your active theme
3. Navigate to a product page
4. Click **Add block** or **Add section**
5. Under **Apps**, find **Wishlist Button**
6. Add it where you want (usually near the "Add to Cart" button)
7. Customize the appearance in the theme editor
8. Click **Save**

### Step 4: Test It Out
1. Visit a product page on your store
2. Click the wishlist button
3. Go back to your app at `/app`
4. You should see the product appear in the dashboard!

## Database Structure

Your database has been set up with two tables:

**Wishlist**
- Stores each wishlist item
- Records customer info (name, email, ID)
- Tracks product details (name, ID, image)
- Timestamps when added

**Settings**
- One row per shop
- Stores app configuration
- App name, description, preferences

## Customization Ideas

### Dashboard
Want to add filters or sorting? Edit `app/routes/app._index.jsx`

### Settings
Need more options? Edit `app/routes/app.settings.jsx` and update the database schema

### Wishlist Button
All customization can be done in the theme editor! No code needed.

### Styling
The app uses Shopify Polaris web components (`<s-*>`) which automatically match Shopify's design system.

## Common Tasks

### View Database Content
```bash
npx prisma studio
```

### Reset Database
```bash
npx prisma migrate reset
```

### Create a New Migration
After editing `prisma/schema.prisma`:
```bash
npx prisma migrate dev --name description_of_changes
```

### Deploy to Production
```bash
npm run deploy
```

## Troubleshooting

### Wishlist button not appearing?
- Make sure you've deployed the extension with `npm run deploy`
- Check that you've added it in the theme editor
- Verify the theme supports app blocks (Shopify 2.0+ themes)

### Data not showing in dashboard?
- Check browser console for errors
- Verify the API endpoint is accessible at `/apps/api/wishlist`
- Check that the shop domain matches between extension and database

### Database errors?
```bash
npx prisma generate
npx prisma migrate dev
```

## Next Steps

1. **Test thoroughly** - Add various products, test with/without customer login
2. **Customize the UI** - Make it match your brand
3. **Add features** - Email notifications, export data, etc.
4. **Deploy** - When ready, use `npm run deploy`

## Key Files Reference

```
app/routes/app._index.jsx      # Main dashboard
app/routes/app.settings.jsx    # Settings page
app/routes/api.wishlist.jsx    # API logic
extensions/wishlist-icon/      # Theme extension
prisma/schema.prisma           # Database schema
```

## Need Help?

- Check the main README.md for detailed documentation
- Review the Shopify App Development docs
- The code is well-commented - read through it!

---

**Happy building! 🚀**

