const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
    incident_id: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    attack_type: {
        type: String,
        required: true,
        enum: [
            'Lateral Movement',
            'DDoS Attack',
            'Port Scanning',
            'Brute Force Attack',
            'Data Exfiltration',
            'Command & Control',
            'Malware-like Behavior',
            'Insider Threat'
        ]
    },
    mitre_id: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        required: true,
        enum: ['Low', 'Medium', 'High', 'Critical']
    },
    risk_score: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    status: {
        type: String,
        required: true,
        enum: ['Detected', 'Ongoing', 'Contained', 'Resolved'],
        default: 'Detected'
    },
    start_time: {
        type: Date,
        required: true
    },
    last_seen: {
        type: Date,
        required: true
    },
    occurrence_count: {
        type: Number,
        required: true,
        default: 1
    },
    affected_hosts: [{
        type: String
    }],
    attack_path: [{
        from: String,
        to: String
    }],
    explainability: [{
        type: String
    }],
    recommended_actions: [{
        type: String
    }],
    auto_response_applied: {
        type: Boolean,
        default: false
    },
    correlated_alerts: [{
        type: mongoose.Schema.Types.Mixed
    }],
    metadata: {
        first_detection_method: String,
        confidence: Number,
        analyst_notes: String,
        false_positive: {
            type: Boolean,
            default: false
        }
    }
}, {
    timestamps: true
});

// Indexes for efficient querying
IncidentSchema.index({ status: 1, severity: -1 });
IncidentSchema.index({ start_time: -1 });
IncidentSchema.index({ attack_type: 1 });
IncidentSchema.index({ 'affected_hosts': 1 });

module.exports = mongoose.model('Incident', IncidentSchema);
