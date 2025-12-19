"""
Incident Correlation Engine

Groups related alerts into incidents for better SOC workflow.
Implements time-window correlation and severity escalation.
"""

from datetime import datetime, timedelta
from collections import defaultdict
import hashlib

class IncidentCorrelator:
    def __init__(self, correlation_window_minutes=5):
        self.correlation_window = timedelta(minutes=correlation_window_minutes)
        
        # Active incidents: incident_id -> incident_data
        self.active_incidents = {}
        
        # Alert to incident mapping: alert_signature -> incident_id
        self.alert_to_incident = {}
    
    def correlate_alert(self, detection_result):
        """
        Correlate an alert into an incident.
        
        Args:
            detection_result: Detection output from any detector
        
        Returns:
            dict: Incident data (new or updated)
        """
        # Generate alert signature for grouping
        signature = self._generate_alert_signature(detection_result)
        
        # Check if alert belongs to existing incident
        if signature in self.alert_to_incident:
            incident_id = self.alert_to_incident[signature]
            
            # Check if incident is still active (within time window)
            if self._is_incident_active(incident_id):
                return self._update_incident(incident_id, detection_result)
            else:
                # Old incident expired, create new one
                return self._create_incident(detection_result, signature)
        else:
            # New alert, create new incident
            return self._create_incident(detection_result, signature)
    
    def _generate_alert_signature(self, detection):
        """Generate unique signature for alert grouping"""
        # Group by: attack_type + source_ip + target (if exists)
        components = [
            detection['attack_type'],
            detection.get('source_ip', ''),
            detection.get('target_ip', detection.get('c2_server', ''))
        ]
        signature_str = '|'.join(str(c) for c in components)
        return hashlib.md5(signature_str.encode()).hexdigest()[:12]
    
    def _is_incident_active(self, incident_id):
        """Check if incident is still within correlation window"""
        if incident_id not in self.active_incidents:
            return False
        
        incident = self.active_incidents[incident_id]
        last_seen = datetime.fromisoformat(incident['last_seen'])
        time_since_last = datetime.now() - last_seen
        
        return time_since_last <= self.correlation_window
    
    def _create_incident(self, detection, signature):
        """Create new incident from detection"""
        incident_id = f"INC-{datetime.now().strftime('%Y%m%d-%H%M%S')}-{signature[:6]}"
        
        incident = {
            "incident_id": incident_id,
            "attack_type": detection['attack_type'],
            "mitre_id": detection['mitre_id'],
            "severity": detection['severity'],
            "risk_score": detection['risk_score'],
            "status": "Detected",
            "start_time": detection['timestamp'],
            "last_seen": detection['timestamp'],
            "occurrence_count": 1,
            "affected_hosts": self._extract_affected_hosts(detection),
            "attack_path": self._extract_attack_path(detection),
            "explainability": detection['explainability'],
            "recommended_actions": detection['recommended_actions'],
            "auto_response_applied": False,
            "correlated_alerts": [detection],
            "metadata": {
                "first_detection_method": detection.get('metadata', {}).get('detection_method', 'Unknown'),
                "confidence": detection.get('confidence', 0.0)
            }
        }
        
        # Store incident
        self.active_incidents[incident_id] = incident
        self.alert_to_incident[signature] = incident_id
        
        return incident
    
    def _update_incident(self, incident_id, detection):
        """Update existing incident with new alert"""
        incident = self.active_incidents[incident_id]
        
        # Increment occurrence count
        incident['occurrence_count'] += 1
        
        # Update last seen
        incident['last_seen'] = detection['timestamp']
        
        # Escalate severity if needed
        incident['severity'] = self._escalate_severity(
            incident['severity'],
            incident['occurrence_count']
        )
        
        # Update risk score (increase with more occurrences)
        incident['risk_score'] = min(100, incident['risk_score'] + 5)
        
        # Add new affected hosts
        new_hosts = self._extract_affected_hosts(detection)
        for host in new_hosts:
            if host not in incident['affected_hosts']:
                incident['affected_hosts'].append(host)
        
        # Update attack path
        new_paths = self._extract_attack_path(detection)
        for path in new_paths:
            if path not in incident['attack_path']:
                incident['attack_path'].append(path)
        
        # Add alert to correlated list
        incident['correlated_alerts'].append(detection)
        
        # Update status
        if incident['occurrence_count'] > 5:
            incident['status'] = "Ongoing"
        
        return incident
    
    def _escalate_severity(self, current_severity, occurrence_count):
        """Escalate severity based on occurrence count"""
        severity_levels = ["Low", "Medium", "High", "Critical"]
        current_index = severity_levels.index(current_severity)
        
        # Escalate every 5 occurrences
        if occurrence_count > 10:
            target_index = min(3, current_index + 2)  # Jump to Critical
        elif occurrence_count > 5:
            target_index = min(3, current_index + 1)  # Escalate one level
        else:
            target_index = current_index
        
        return severity_levels[target_index]
    
    def _extract_affected_hosts(self, detection):
        """Extract list of affected hosts from detection"""
        hosts = []
        
        # Source IP
        if 'source_ip' in detection:
            hosts.append(detection['source_ip'])
        
        # Target/Destination IPs
        if 'target_ip' in detection:
            hosts.append(detection['target_ip'])
        elif 'affected_hosts' in detection:
            hosts.extend(detection['affected_hosts'])
        elif 'c2_server' in detection:
            hosts.append(detection['c2_server'])
        
        return list(set(hosts))  # Unique hosts only
    
    def _extract_attack_path(self, detection):
        """Extract attack path (source → target) from detection"""
        paths = []
        
        src = detection.get('source_ip')
        targets = []
        
        if 'target_ip' in detection:
            targets.append(detection['target_ip'])
        elif 'affected_hosts' in detection:
            targets = detection['affected_hosts']
        elif 'c2_server' in detection:
            targets.append(detection['c2_server'])
        
        for target in targets:
            if src and target:
                paths.append({"from": src, "to": target})
        
        return paths
    
    def get_active_incidents(self):
        """Get all currently active incidents"""
        now = datetime.now()
        active = []
        
        for incident_id, incident in self.active_incidents.items():
            last_seen = datetime.fromisoformat(incident['last_seen'])
            if (now - last_seen) <= self.correlation_window:
                active.append(incident)
        
        return active
    
    def mark_incident_contained(self, incident_id):
        """Mark incident as contained after mitigation"""
        if incident_id in self.active_incidents:
            self.active_incidents[incident_id]['status'] = 'Contained'
            self.active_incidents[incident_id]['auto_response_applied'] = True
            return True
        return False

# Singleton instance
incident_correlator = IncidentCorrelator()
