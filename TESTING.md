# Testing Your Wishlist App

## Quick Test Checklist

Use this checklist to ensure everything works correctly.

## ✅ Pre-Testing Setup

- [ ] Database migrated: `npx prisma migrate dev`
- [ ] Dev server running: `npm run dev`
- [ ] App installed on development store
- [ ] Theme extension added to product page

## 🧪 Test Scenarios

### Test 1: Dashboard Initial Load
**Steps:**
1. Navigate to `/app` (Dashboard)
2. Should see "No wishlist items yet" message
3. Check that statistics show "0" items
4. Verify navigation shows "Dashboard" and "Settings"

**Expected Result:** ✅ Empty state displays correctly

---

### Test 2: Settings Configuration
**Steps:**
1. Click "Settings" in navigation
2. Change app name to "My Test Wishlist"
3. Change description
4. Toggle email notifications
5. Click "Save Settings"
6. Check for success toast

**Expected Result:** ✅ Settings save and show success message

---

### Test 3: Add Item to Wishlist (Guest User)
**Steps:**
1. Open your store in new tab (not logged in)
2. Navigate to a product page
3. Find the wishlist button (you added in theme editor)
4. Click the wishlist button
5. Check browser console for "Wishlist updated" message
6. Go back to dashboard at `/app`

**Expected Result:** 
- ✅ Product appears in dashboard
- ✅ Shows "Guest" as customer name
- ✅ Shows product name and image
- ✅ Shows current date/time

---

### Test 4: Add Item to Wishlist (Logged In Customer)
**Steps:**
1. Log in to your store as a customer
2. Navigate to a product page
3. Click wishlist button
4. Return to app dashboard

**Expected Result:**
- ✅ Product appears with customer name
- ✅ Customer email shown below name
- ✅ Product details correct

---

### Test 5: Multiple Items
**Steps:**
1. Add 3-5 different products to wishlist
2. Check dashboard updates
3. Verify all items show correctly
4. Check they're sorted by date (newest first)

**Expected Result:** ✅ All items display in correct order

---

### Test 6: Duplicate Prevention
**Steps:**
1. Add a product to wishlist
2. Try to add the same product again
3. Check browser console

**Expected Result:** 
- ✅ API returns "Product already in wishlist"
- ✅ No duplicate entry created

---

### Test 7: Remove from Wishlist
**Steps:**
1. On product page with wishlisted item
2. Click wishlist button again (to remove)
3. Check dashboard

**Expected Result:** ✅ Item removed from database

---

### Test 8: Settings Persistence
**Steps:**
1. Set app name to "Test App"
2. Navigate away to Dashboard
3. Return to Settings

**Expected Result:** ✅ Settings are saved and display correctly

---

### Test 9: Theme Extension Customization
**Steps:**
1. Go to theme editor
2. Select the wishlist button block
3. Change icon style to "Star"
4. Change button color
5. Toggle "Show Counter" on
6. Save and preview

**Expected Result:** ✅ All customizations apply correctly

---

### Test 10: API Direct Testing
**Using curl or Postman:**

**Add to wishlist:**
```bash
curl -X POST https://yourstore.myshopify.com/apps/api/wishlist \
  -H "Content-Type: application/json" \
  -d '{
    "shop": "yourstore.myshopify.com",
    "productName": "Test Product",
    "productId": "12345",
    "customerName": "John Doe",
    "customerEmail": "john@test.com"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product added to wishlist",
  "data": { ... }
}
```

**Remove from wishlist:**
```bash
curl -X DELETE https://yourstore.myshopify.com/apps/api/wishlist \
  -H "Content-Type: application/json" \
  -d '{
    "shop": "yourstore.myshopify.com",
    "productId": "12345"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product removed from wishlist"
}
```

---

## 🐛 Common Issues & Solutions

### Issue: Wishlist button not visible
**Solution:**
- Check theme supports app blocks (Shopify 2.0+)
- Verify extension is deployed
- Re-add block in theme editor

### Issue: API returns 500 error
**Solution:**
- Check database connection
- Run `npx prisma generate`
- Check server logs for details

### Issue: Customer info not showing
**Solution:**
- Ensure customer is logged in on storefront
- Check Liquid template is accessing `{{ customer }}` object
- Verify customer object has required permissions

### Issue: Dashboard shows old data
**Solution:**
- Hard refresh browser (Cmd/Ctrl + Shift + R)
- Check if using correct shop domain
- Verify database has recent entries: `npx prisma studio`

### Issue: Settings not saving
**Solution:**
- Check browser console for errors
- Verify form submission
- Check database permissions
- Ensure unique shop constraint

---

## 📊 Database Inspection

### View All Data
```bash
npx prisma studio
```
Then open: http://localhost:5555

### Check Wishlist Count
Open Prisma Studio → Wishlist table → See all entries

### Check Settings
Open Prisma Studio → Settings table → See current settings

---

## 🔍 Debugging Tips

### Enable Verbose Logging
In your routes, add:
```javascript
console.log('Debug info:', { shop, productId, data });
```

### Check Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Click wishlist button
4. Check the `/apps/api/wishlist` request
5. View request payload and response

### Database Queries
In your server files:
```javascript
const result = await db.wishlist.findMany();
console.log('Wishlist items:', result);
```

---

## ✨ Advanced Testing

### Load Testing
Add 50+ items to test dashboard performance:
```javascript
// Run in Node.js
for (let i = 0; i < 50; i++) {
  await fetch('http://localhost/apps/api/wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      shop: 'test.myshopify.com',
      productName: `Product ${i}`,
      productId: `${i}`,
    })
  });
}
```

### Multi-Shop Testing
If testing multi-tenant:
1. Create multiple shops in database
2. Verify data isolation
3. Check each shop only sees their data

---

## 📝 Test Results Log

Keep track of your testing:

**Date:** _______  
**Tester:** _______  

| Test | Pass/Fail | Notes |
|------|-----------|-------|
| Dashboard loads | ⬜ | |
| Settings save | ⬜ | |
| Add to wishlist (guest) | ⬜ | |
| Add to wishlist (customer) | ⬜ | |
| Multiple items | ⬜ | |
| Duplicate prevention | ⬜ | |
| Remove from wishlist | ⬜ | |
| Settings persist | ⬜ | |
| Theme customization | ⬜ | |
| API direct test | ⬜ | |

---

## 🚀 Pre-Production Checklist

Before deploying to production:

- [ ] All tests pass
- [ ] No console errors
- [ ] Database optimized
- [ ] API handles errors gracefully
- [ ] Theme extension works on live theme
- [ ] Settings are production-ready
- [ ] Documentation is up to date
- [ ] Backup database before migration
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Performance is acceptable
- [ ] Security review complete

---

**Happy Testing! 🧪**

Remember: Good testing prevents production issues!

