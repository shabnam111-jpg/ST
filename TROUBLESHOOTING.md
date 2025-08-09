# 🔧 Student-Teacher System - Troubleshooting Guide

## Problem: Website appears gray/unstyled (CSS not loading)

### Quick Diagnosis Steps:

1. **First, check if CSS Test page works:**
   - Open: `http://localhost:3000/css-test.html`
   - If this page shows colors and styling, then CSS works
   - If this page is also gray, then the server isn't running properly

2. **Manual Server Startup:**
   ```cmd
   cd "c:\Users\shabn\OneDrive\Desktop\ST"
   set NODE_ENV=development
   set SKIP_FIREBASE_INIT=true
   npm install
   node server.js
   ```

3. **If you see errors, try these solutions:**

### Common Issues & Solutions:

#### Issue 1: "Cannot find module" errors
**Solution:** Install dependencies
```cmd
npm install express cors helmet jsonwebtoken bcryptjs express-rate-limit multer path
```

#### Issue 2: Port already in use
**Solution:** Use different port
```cmd
set PORT=3001
node server.js
```
Then visit: `http://localhost:3001`

#### Issue 3: Firebase errors (even with SKIP_FIREBASE_INIT=true)
**Solution:** Comment out Firebase imports in server.js
- Open server.js
- Add `//` before any Firebase-related lines

#### Issue 4: CSS files not found
**Solution:** Verify file structure:
```
ST/
├── server.js
├── package.json
├── public/
│   ├── index.html
│   ├── contact.html
│   ├── css-test.html
│   ├── css/
│   │   ├── bootstrap.min.css
│   │   └── styles.css
│   └── js/
│       ├── bootstrap.bundle.min.js
│       ├── typewriter.js
│       └── notifications.js
```

### Alternative Quick Fix:

If server won't start, you can test CSS by opening HTML files directly:

1. **Open file directly in browser:**
   - Right-click on `public/css-test.html`
   - Choose "Open with" → Your web browser
   - If this shows styling, then CSS files are fine

2. **For main website to work, you NEED the server running**
   - The server serves the CSS and JS files
   - Without server, browsers can't load the files due to security restrictions

### Server Health Check:

Once server is running, test these URLs:
- Main site: `http://localhost:3000`
- CSS test: `http://localhost:3000/css-test.html`
- Server health: `http://localhost:3000/api/health`
- CSS file direct: `http://localhost:3000/css/styles.css`
- Bootstrap file: `http://localhost:3000/css/bootstrap.min.css`

### Expected Server Output:
```
Student-Teacher Appointment System Server
✓ Express server configured
✓ Security middleware configured  
✓ Static files configured
✓ Routes configured
✓ Development mode: Firebase skipped
✓ Server running on http://localhost:3000
```

### If Nothing Works:

Create minimal test server:

1. Create `test-server.js`:
```javascript
const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.static('public'));

app.listen(PORT, () => {
    console.log(`Test server running on http://localhost:${PORT}`);
});
```

2. Run: `node test-server.js`

3. Visit: `http://localhost:3000/css-test.html`

---

## 🎯 Next Steps:

1. Try manual server startup commands above
2. If server starts, visit CSS test page
3. If CSS test shows styling, then main site should work too
4. If you still see issues, share the error messages you get

## 📞 Need Help?

Share these details:
- What error messages you see
- Whether CSS test page works
- Which URLs you tried
- Any console errors (press F12 in browser)
