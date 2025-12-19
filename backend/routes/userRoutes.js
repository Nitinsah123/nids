const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/rbac');

// Get all users (Admin only)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get user by ID
router.get('/:id', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create user (Admin only)
router.post('/', authenticate, authorize('admin'), async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = new User({ username, email, password, role });
        await user.save();

        res.status(201).json({
            message: 'User created successfully',
            user: { id: user._id, username: user.username, role: user.role }
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update user (Admin or self)
router.put('/:id', authenticate, async (req, res) => {
    try {
        const { role, isActive, ...updates } = req.body;

        // Only admin can change role and active status
        if ((role || isActive !== undefined) && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Only admins can modify role/status' });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.user.role === 'admin' ? req.body : updates,
            { new: true }
        ).select('-password');

        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete user (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
