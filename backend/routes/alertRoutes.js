const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/rbac');

// Alert storage (in production, use MongoDB)
const alertHistory = [];
let alertIdCounter = 1;

// Get all alerts with search and pagination
router.get('/', authenticate, (req, res) => {
    const { search, severity, page = 1, limit = 50 } = req.query;
    
    let filtered = [...alertHistory];
    
    // Search filter
    if (search) {
        filtered = filtered.filter(alert => 
            alert.source_ip?.includes(search) ||
            alert.attack_type?.toLowerCase().includes(search.toLowerCase()) ||
            alert.description?.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    // Severity filter
    if (severity) {
        filtered = filtered.filter(alert => alert.severity === severity);
    }
    
    // Sort by timestamp descending
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedResults = filtered.slice(startIndex, endIndex);
    
    res.json({
        total: filtered.length,
        page: parseInt(page),
        limit: parseInt(limit),
        alerts: paginatedResults
    });
});

// Get alert by ID
router.get('/:id', authenticate, (req, res) => {
    const alert = alertHistory.find(a => a.id === parseInt(req.params.id));
    if (!alert) {
        return res.status(404).json({ message: 'Alert not found' });
    }
    res.json(alert);
});

// Create new alert
router.post('/', async (req, res) => {
    const alert = {
        id: alertIdCounter++,
        ...req.body,
        timestamp: new Date().toISOString(),
        acknowledged: false
    };
    
    alertHistory.push(alert);
    
    // Keep only last 1000 alerts in memory
    if (alertHistory.length > 1000) {
        alertHistory.shift();
    }
    
    // Broadcast via WebSocket (handled in server.js)
    res.status(201).json(alert);
});

// Acknowledge alert
router.patch('/:id/acknowledge', authenticate, (req, res) => {
    const alert = alertHistory.find(a => a.id === parseInt(req.params.id));
    if (!alert) {
        return res.status(404).json({ message: 'Alert not found' });
    }
    
    alert.acknowledged = true;
    alert.acknowledgedBy = req.user.username;
    alert.acknowledgedAt = new Date().toISOString();
    
    res.json(alert);
});

module.exports = router;
