const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        server: 'Minimal Test Server',
        port: PORT,
        message: 'CSS Test Server Running'
    });
});

// Route for index page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 Minimal Test Server Started');
    console.log('📍 Server running on http://localhost:' + PORT);
    console.log('🎨 CSS Test page: http://localhost:' + PORT + '/css-test.html');
    console.log('💚 Health check: http://localhost:' + PORT + '/api/health');
    console.log('📄 Main site: http://localhost:' + PORT);
    console.log('');
    console.log('If CSS test page shows colors, then CSS is working!');
    console.log('Press Ctrl+C to stop the server');
});

// Error handling
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err.message);
});
