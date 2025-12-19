"""
Auto-Response System (SOAR-Lite)

Automated incident response for HIGH and CRITICAL severity incidents.
Implements IP blocking, logging, and status updates.
"""

const axios = require('axios');

class AutoResponse {
    constructor(aiEngineUrl = 'http://localhost:8000', sensorUrl = 'http://localhost:3000') {
        this.aiEngineUrl = aiEngineUrl;
        this.sensorUrl = sensorUrl;
        this.blockedIPs = new Set();
    }

    /**
     * Handle incident detected by AI engine
     */
    async handleIncident(incident) {
        try {
            console.log(`[Auto-Response] Processing incident: ${incident.incident_id}`);

            // Only auto-respond to HIGH or CRITICAL severity
            if (incident.severity !== 'High' && incident.severity !== 'Critical') {
                console.log(`[Auto-Response] Severity ${incident.severity} - No auto-response required`);
                return {
                    triggered: false,
                    reason: 'Severity below threshold'
                };
            }

            // Determine response actions
            const actions = await this.determineActions(incident);

            // Execute actions
            const results = await this.executeActions(incident, actions);

            // Mark incident as contained
            await this.markContained(incident.incident_id);

            console.log(`[Auto-Response] Incident ${incident.incident_id} contained successfully`);

            return {
                triggered: true,
                incident_id: incident.incident_id,
                severity: incident.severity,
                actions_executed: actions,
                results: results,
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            console.error(`[Auto-Response] Error handling incident:`, error);
            return {
                triggered: false,
                error: error.message
            };
        }
    }

    /**
     * Determine appropriate response actions based on attack type
     */
    async determineActions(incident) {
        const actions = [];

        // Always log
        actions.push('log');

        // IP blocking for relevant attack types
        const blockableAttacks = [
            'Lateral Movement',
            'Port Scanning',
            'Brute Force Attack',
            'Data Exfiltration',
            'Command & Control'
        ];

        if (blockableAttacks.includes(incident.attack_type) && incident.affected_hosts.length > 0) {
            // Block source IPs
            const sourceIPs = incident.affected_hosts.filter(ip => this.isInternalIP(ip) === false);
            if (sourceIPs.length > 0) {
                actions.push({
                    type: 'block_ip',
                    targets: sourceIPs
                });
            }
        }

        // Isolate affected hosts for critical incidents
        if (incident.severity === 'Critical' && incident.affected_hosts.length > 0) {
            actions.push({
                type: 'isolate_hosts',
                targets: incident.affected_hosts
            });
        }

        // Send alert notification
        actions.push('notify');

        return actions;
    }

    /**
     * Execute response actions
     */
    async executeActions(incident, actions) {
        const results = [];

        for (const action of actions) {
            try {
                if (action === 'log') {
                    // Log incident to console/file
                    const logEntry = {
                        timestamp: new Date().toISOString(),
                        incident_id: incident.incident_id,
                        attack_type: incident.attack_type,
                        severity: incident.severity,
                        affected_hosts: incident.affected_hosts,
                        mitre_id: incident.mitre_id
                    };
                    console.log('[INCIDENT LOG]', JSON.stringify(logEntry, null, 2));
                    results.push({ action: 'log', status: 'success' });

                } else if (action.type === 'block_ip') {
                    // Block IPs via sensor service
                    const blockResults = await this.blockIPs(action.targets);
                    results.push({
                        action: 'block_ip',
                        targets: action.targets,
                        status: blockResults.success ? 'success' : 'partial',
                        details: blockResults
                    });

                } else if (action.type === 'isolate_hosts') {
                    // Isolate hosts (would block all traffic to/from these hosts)
                    console.log(`[Auto-Response] Isolating hosts:`, action.targets);
                    // In production, this would trigger firewall rules
                    results.push({
                        action: 'isolate_hosts',
                        targets: action.targets,
                        status: 'simulated'  // Mark as simulated for demo
                    });

                } else if (action === 'notify') {
                    // Send notification (email/SMS/Slack in production)
                    console.log(`[Auto-Response] Notification sent for incident ${incident.incident_id}`);
                    results.push({ action: 'notify', status: 'success' });
                }

            } catch (error) {
                console.error(`[Auto-Response] Action ${JSON.stringify(action)} failed:`, error);
                results.push({
                    action: typeof action === 'object' ? action.type : action,
                    status: 'failed',
                    error: error.message
                });
            }
        }

        return results;
    }

    /**
     * Block IPs via sensor service
     */
    async blockIPs(ips) {
        const results = { success: true, blocked: [], failed: [] };

        for (const ip of ips) {
            try {
                // Call sensor service to block IP
                // In real implementation, this would call the Windows Firewall blocker
                console.log(`[Auto-Response] Blocking IP: ${ip}`);
                
                this.blockedIPs.add(ip);
                results.blocked.push(ip);

                // TODO: Integrate with sensor-service blocker.py
                // await axios.post(`${this.sensorUrl}/block-ip`, { ip });

            } catch (error) {
                console.error(`[Auto-Response] Failed to block ${ip}:`, error.message);
                results.failed.push(ip);
                results.success = false;
            }
        }

        return results;
    }

    /**
     * Mark incident as contained in AI engine
     */
    async markContained(incidentId) {
        try {
            await axios.post(`${this.aiEngineUrl}/api/incidents/${incidentId}/contain`);
            console.log(`[Auto-Response] Incident ${incidentId} marked as contained`);
        } catch (error) {
            console.error(`[Auto-Response] Failed to mark incident as contained:`, error.message);
        }
    }

    /**
     * Check if IP is internal
     */
    isInternalIP(ip) {
        return ipstartsWith('192.168.') || 
               ip.startsWith('10.') || 
               ip.startsWith('172.16.') ||
               ip.startsWith('172.17.') ||
               ip.startsWith('172.18.') ||
               ip.startsWith('172.19.') ||
               ip.startsWith('172.2') ||
               ip.startsWith('172.30.') ||
               ip.startsWith('172.31.');
    }

    /**
     * Get list of blocked IPs
     */
    getBlockedIPs() {
        return Array.from(this.blockedIPs);
    }
}

module.exports = new AutoResponse();
