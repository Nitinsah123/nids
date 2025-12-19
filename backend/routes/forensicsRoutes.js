const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/rbac');

// Mock forensics database (in production, use MongoDB with proper schema)
const investigations = new Map();

// Get all investigations
router.get('/investigations', authenticate, (req, res) => {
    res.json(Array.from(investigations.values()));
});

// Get investigation by ID
router.get('/investigations/:id', authenticate, (req, res) => {
    const investigation = investigations.get(req.params.id);
    if (!investigation) {
        return res.status(404).json({ message: 'Investigation not found' });
    }
    res.json(investigation);
});

// Create new investigation from alert
router.post('/investigations', authenticate, async (req, res) => {
    const { alertId, attackType, sourceIP, timeline } = req.body;
    
    const investigation = {
        id: `INV-${Date.now()}`,
        alertId,
        attackType,
        sourceIP,
        timeline: timeline || [],
        createdAt: new Date().toISOString(),
        createdBy: req.user.username,
        status: 'active',
        evidence: [],
        mitreAttack: []
    };
    
    investigations.set(investigation.id, investigation);
    res.status(201).json(investigation);
});

// Add evidence to investigation
router.post('/investigations/:id/evidence', authenticate, async (req, res) => {
    const investigation = investigations.get(req.params.id);
    if (!investigation) {
        return res.status(404).json({ message: 'Investigation not found' });
    }
    
    investigation.evidence.push({
        ...req.body,
        timestamp: new Date().toISOString(),
        addedBy: req.user.username
    });
    
    res.json(investigation);
});

// Export investigation
router.get('/investigations/:id/export', authenticate, (req, res) => {
    const investigation = investigations.get(req.params.id);
    if (!investigation) {
        return res.status(404).json({ message: 'Investigation not found' });
    }
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="investigation-${req.params.id}.json"`);
    res.json(investigation);
});

module.exports = router;
