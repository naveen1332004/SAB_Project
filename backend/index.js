const express = require('express');
const path = require('path');
const movieRoutes = require('./routes/movieRoutes.js');
const authRoutes = require('./routes/authRoutes.js');

const app = express();
const PORT = 4000;

// CORS middleware
app.use(function(req, res, next) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    next();
});

// Parse JSON bodies
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/movies', movieRoutes);
app.use('/api/auth', authRoutes);

// Serve login page for root URL
app.get('/', function(req, res) {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Serve movies page
app.get('/movies', function(req, res) {
    res.sendFile(path.join(__dirname, '../frontend/movies.html'));
});

// Start server
app.listen(PORT, function() {
    console.log('Server listening on port ' + PORT);
});