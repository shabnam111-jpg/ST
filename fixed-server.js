const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware to log all requests
const admin = require('firebase-admin');
const bodyParser = require('body-parser');
app.use(bodyParser.json());

// Initialize Firebase Admin if not already
if (!admin.apps.length) {
    const serviceAccount = require('./src/config/firebase.js');
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}
const db = admin.firestore();

// Middleware to check JWT (simple version)
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });
    const token = authHeader.split(' ')[1];
    admin.auth().verifyIdToken(token)
        .then(decoded => {
            req.user = decoded;
            next();
        })
        .catch(() => res.status(403).json({ error: 'Invalid token' }));
}

// PUT /auth/profile - update user profile
app.put('/auth/profile', authenticateToken, async (req, res) => {
    try {
        const { firstName, lastName, email, phone, grade } = req.body;
        const uid = req.user.uid;
        if (!uid) return res.status(400).json({ success: false, message: 'User not found' });
        const userRef = db.collection('users').doc(uid);
        await userRef.set({ firstName, lastName, email, phone, grade }, { merge: true });
        const updatedUser = (await userRef.get()).data();
        res.json({ success: true, user: updatedUser });
    } catch (err) {
        console.error('Profile update error:', err);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
});
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Serve static files with proper headers
app.use(express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, path) => {
        if (path.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css');
        }
        if (path.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript');
        }
        if (path.endsWith('.svg')) {
            res.setHeader('Content-Type', 'image/svg+xml');
        }
    }
}));

// Handle favicon requests specifically
app.get('/favicon.ico', (req, res) => {
    console.log('📄 Favicon requested');
    const faviconPath = path.join(__dirname, 'public', 'favicon.svg');
    if (require('fs').existsSync(faviconPath)) {
        res.setHeader('Content-Type', 'image/svg+xml');
        res.sendFile(faviconPath);
    } else {
        console.log('⚠️  Favicon not found, sending empty response');
        res.status(204).end();
    }
});

// Handle missing files gracefully
app.use((req, res, next) => {
    // Log 404s for debugging
    console.log(`❌ 404 - File not found: ${req.url}`);
    res.status(404).json({
        error: 'File not found',
        path: req.url,
        message: 'The requested resource was not found on this server.'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        server: 'Fixed Student Teacher Server',
        port: PORT,
        staticPath: path.join(__dirname, 'public')
    });
});

// Default route
app.get('/', (req, res) => {
    console.log('Serving index.html from:', path.join(__dirname, 'public', 'index.html'));
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Test CSS route
app.get('/test-css', (req, res) => {
    const cssPath = path.join(__dirname, 'public', 'css', 'styles.css');
    console.log('CSS file path:', cssPath);
    res.sendFile(cssPath);
});

app.listen(PORT, () => {
    console.log('\n🎉 ================================');
    console.log('✅ FIXED SERVER STARTED!');
    console.log('📍 URL: http://localhost:' + PORT);
    console.log('🎨 CSS Test: http://localhost:' + PORT + '/test-css');
    console.log('💚 Health: http://localhost:' + PORT + '/api/health');
    console.log('🎉 ================================\n');
    
    // Test if files exist
    const fs = require('fs');
    const publicDir = path.join(__dirname, 'public');
    const cssDir = path.join(publicDir, 'css');
    const stylesPath = path.join(cssDir, 'styles.css');
    const indexPath = path.join(publicDir, 'index.html');
    
    console.log('📂 File Check:');
    console.log('✅ Public dir exists:', fs.existsSync(publicDir));
    console.log('✅ CSS dir exists:', fs.existsSync(cssDir));
    console.log('✅ styles.css exists:', fs.existsSync(stylesPath));
    console.log('✅ index.html exists:', fs.existsSync(indexPath));
    console.log('\n🌐 Your website should now work perfectly!\n');
});

process.on('uncaughtException', (err) => {
    console.error('❌ Error:', err.message);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ Promise Error:', err.message);
});
