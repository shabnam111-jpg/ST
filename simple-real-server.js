// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const admin = require('firebase-admin');
const fs = require('fs');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SERVICE_ACCOUNT_PATH = path.join(__dirname, 'serviceAccountKey.json');
if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error('❌ serviceAccountKey.json not found in project root. Place it there and restart.');
    process.exit(1);
}

const serviceAccount = require(SERVICE_ACCOUNT_PATH);

// Initialize Firebase Admin (only once)
try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} catch (err) {
    // initialization will throw if already initialized — ignore safely
    console.warn('⚠️ Firebase admin init warning:', err.message || err);
}

const db = admin.firestore();

const app = express();
const PORT = process.env.PORT || 3004;
const JWT_SECRET = process.env.JWT_SECRET || 'please_change_this_secret';

// Middleware
app.use(express.json());

// Simple CORS (you can replace with cors package if preferred)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*'); // change '*' in production
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

/* -------------------------
   Helpers
   ------------------------- */
function signToken(user) {
    // include minimal payload
    return jwt.sign({
        userId: user._id,
        email: user.email,
        role: user.role
    }, JWT_SECRET, { expiresIn: '24h' });
}

function verifyTokenMiddleware(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }
    const token = auth.substring(7);
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload; // { userId, email, role, iat, exp }
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
}

function docIdFromEmail(email) {
    // safe doc id (base64 without padding)
    return Buffer.from(email).toString('base64').replace(/=+$/, '');
}

/* -------------------------
   Health
   ------------------------- */
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server running', timestamp: new Date().toISOString() });
});

/* -------------------------
   AUTH: Register
   ------------------------- */
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, role = 'student', ...other } = req.body;

        if (!email || !password || !firstName || !lastName || !role) {
            return res.status(400).json({ success: false, message: 'email, password, firstName, lastName and role are required' });
        }

        const docId = docIdFromEmail(email);
        const userRef = db.collection('users').doc(docId);
        const userSnap = await userRef.get();

        if (userSnap.exists) {
            return res.status(409).json({ success: false, message: 'User with this email already exists' });
        }

        // Hash password
        const hashed = await bcrypt.hash(password, 10);

        const newUser = {
            _id: docId,
            email,
            firstName,
            lastName,
            role,
            password: hashed,
            createdAt: new Date().toISOString(),
            ...other
        };

        await userRef.set(newUser);

        const token = signToken(newUser);
        const { password: _, ...userPublic } = newUser;

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: userPublic
        });
    } catch (err) {
        console.error('Registration error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
});

/* -------------------------
   AUTH: Login
   ------------------------- */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password required' });
        }

        const docId = docIdFromEmail(email);
        const userRef = db.collection('users').doc(docId);
        const userSnap = await userRef.get();

        if (!userSnap.exists) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = userSnap.data();

        const match = await bcrypt.compare(password, user.password || '');
        if (!match) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = signToken(user);
        const { password: _, ...userPublic } = user;

        return res.json({ success: true, message: 'Login successful', token, user: userPublic });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

/* -------------------------
   User Profile (protected)
   ------------------------- */
app.get('/api/user/profile', verifyTokenMiddleware, async (req, res) => {
    try {
        const docId = req.user.userId;
        const userSnap = await db.collection('users').doc(docId).get();
        if (!userSnap.exists) return res.status(404).json({ success: false, message: 'User not found' });
        const { password, ...userPublic } = userSnap.data();
        return res.json({ success: true, user: userPublic });
    } catch (err) {
        console.error('Profile fetch error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.put('/api/user/profile', verifyTokenMiddleware, async (req, res) => {
    try {
        const docId = req.user.userId;
        const updatePayload = { ...req.body };

        // disallow email and password updates via this route directly
        delete updatePayload.email;
        delete updatePayload._id;

        // if password update required, do separate endpoint (or handle specially)
        if (updatePayload.password) {
            updatePayload.password = await bcrypt.hash(updatePayload.password, 10);
        }

        await db.collection('users').doc(docId).set(updatePayload, { merge: true });

        const userSnap = await db.collection('users').doc(docId).get();
        const { password, ...userPublic } = userSnap.data();

        return res.json({ success: true, message: 'Profile updated', user: userPublic });
    } catch (err) {
        console.error('Profile update error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

/* -------------------------
   Teachers list (protected)
   ------------------------- */
app.get('/api/teachers', verifyTokenMiddleware, async (req, res) => {
    try {
        const q = await db.collection('users').where('role', '==', 'teacher').get();
        const teachers = [];
        q.forEach(doc => {
            const { password, ...rest } = doc.data();
            teachers.push(rest);
        });
        return res.json({ success: true, teachers, count: teachers.length });
    } catch (err) {
        console.error('Teachers fetch error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

/* -------------------------
   Appointments CRUD (protected)
   Stored in collection 'appointments'
   ------------------------- */

// Create appointment
app.post('/api/appointments', verifyTokenMiddleware, async (req, res) => {
    try {
        const data = req.body;
        // minimal validation
        if (!data.teacher || !data.subject || !data.date || !data.startTime || !data.endTime) {
            return res.status(400).json({ success: false, message: 'teacher, subject, date, startTime, endTime required' });
        }

        // assign id and createdBy
        const createdAt = new Date().toISOString();
        const appointment = {
            _id: 'apt_' + Date.now(),
            student: req.user.userId,
            teacher: data.teacher,
            subject: data.subject,
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            purpose: data.purpose || '',
            notes: data.notes || '',
            status: data.status || 'pending',
            isOnline: !!data.isOnline,
            createdAt
        };

        await db.collection('appointments').doc(appointment._id).set(appointment);

        return res.status(201).json({ success: true, message: 'Appointment created', appointment });
    } catch (err) {
        console.error('Create appointment error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Get appointments (for student/teacher/admin)
app.get('/api/appointments', verifyTokenMiddleware, async (req, res) => {
    try {
        const role = req.user.role;
        let q;
        if (role === 'student') {
            q = await db.collection('appointments').where('student', '==', req.user.userId).get();
        } else if (role === 'teacher') {
            q = await db.collection('appointments').where('teacher', '==', req.user.userId).get();
        } else {
            q = await db.collection('appointments').get(); // admin or others
        }

        const items = [];
        q.forEach(doc => items.push(doc.data()));
        return res.json({ success: true, appointments: items, count: items.length });
    } catch (err) {
        console.error('Get appointments error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Update appointment status/details
app.put('/api/appointments/:id', verifyTokenMiddleware, async (req, res) => {
    try {
        const id = req.params.id;
        const docRef = db.collection('appointments').doc(id);
        const snap = await docRef.get();
        if (!snap.exists) return res.status(404).json({ success: false, message: 'Appointment not found' });

        const appointment = snap.data();

        // permission checks
        if (req.user.role === 'student' && appointment.student !== req.user.userId) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        if (req.user.role === 'teacher' && appointment.teacher !== req.user.userId) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // apply updates (only allowed fields)
        const allowed = ['status', 'purpose', 'notes', 'date', 'startTime', 'endTime', 'isOnline'];
        const updates = {};
        for (const k of allowed) if (k in req.body) updates[k] = req.body[k];

        await docRef.set(updates, { merge: true });
        const updatedSnap = await docRef.get();
        return res.json({ success: true, message: 'Appointment updated', appointment: updatedSnap.data() });
    } catch (err) {
        console.error('Update appointment error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Delete appointment
app.delete('/api/appointments/:id', verifyTokenMiddleware, async (req, res) => {
    try {
        const id = req.params.id;
        const docRef = db.collection('appointments').doc(id);
        const snap = await docRef.get();
        if (!snap.exists) return res.status(404).json({ success: false, message: 'Appointment not found' });

        const appointment = snap.data();

        // permission checks
        if (req.user.role === 'student' && appointment.student !== req.user.userId) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        if (req.user.role === 'teacher' && appointment.teacher !== req.user.userId) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await docRef.delete();
        return res.json({ success: true, message: 'Appointment cancelled' });
    } catch (err) {
        console.error('Delete appointment error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

/* -------------------------
   Serve frontend static (if exists)
   ------------------------- */
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, message: 'API endpoint not found' });
    }
    const indexFile = path.join(__dirname, 'public', 'index.html');
    if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
    return res.send('Welcome to API server');
});

/* -------------------------
   Start server
   ------------------------- */
app.listen(PORT, () => {
    console.log('=================================');
    console.log('  REAL-WORLD ST SYSTEM STARTED  ');
    console.log('=================================');
    console.log(`🚀 Server running on: http://localhost:${PORT}`);
    console.log('🔐 Make sure JWT_SECRET is set in .env');
});
