const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/rbac');

// In-memory metrics (in production, use Redis or database)
let metrics = {
    packetsProcessed: 0,
    alertsGenerated: 0,
    blockedIPs: 0,
    avgLatency: 0,
    detectionRate: 0,
    falsePositives: 0,
    systemUptime: Date.now()
};

// Get real-time metrics
router.get('/metrics', authenticate, (req, res) => {
    const uptime = Math.floor((Date.now() - metrics.systemUptime) / 1000);
    res.json({
        ...metrics,
        uptimeSeconds: uptime,
        packetsPerSecond: uptime > 0 ? (metrics.packetsProcessed / uptime).toFixed(2) : 0
    });
});

// Get historical trends (mock data for now)
router.get('/trends', authenticate, (req, res) => {
    const hours = 24;
    const trends = [];
    
    for (let i = hours; i >= 0; i--) {
        trends.push({
            timestamp: new Date(Date.now() - i * 3600000).toISOString(),
            packets: Math.floor(Math.random() * 10000) + 5000,
            alerts: Math.floor(Math.random() * 50) + 10,
            blocked: Math.floor(Math.random() * 20)
        });
    }
    
    res.json(trends);
});

// Update metrics (called by other services)
router.post('/metrics/update', (req, res) => {
    const { type, value } = req.body;
    
    if (metrics.hasOwnProperty(type)) {
        if (type === 'avgLatency') {
            // Running average
            metrics[type] = (metrics[type] + value) / 2;
        } else {
            metrics[type] += value;
        }
    }
    
    res.json({ success: true });
});

module.exports = router;
