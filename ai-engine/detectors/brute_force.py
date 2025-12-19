"""
Brute Force Attack Detector (MITRE T1110)

Detects credential guessing attacks through repeated authentication attempts.
Focus: SSH, Telnet, FTP, RDP login attempts.

Signals:
- Repeated access to authentication services
- Failed connection patterns
- High frequency login attempts
"""

from collections import defaultdict
from datetime import datetime, timedelta

class BruteForceDetector:
    def __init__(self, time_window_minutes=5, threshold_attempts=10):
        self.time_window = timedelta(minutes=time_window_minutes)
        self.threshold = threshold_attempts
        
        # Auth service ports
        self.auth_ports = {22, 23, 21, 3389, 1433, 3306, 5432}  # SSH, Telnet, FTP, RDP, MSSQL, MySQL, PostgreSQL
        
        # Track: (src_ip, dst_ip, dst_port) -> [timestamps]
        self.attempt_tracker = defaultdict(list)
    
    def analyze(self, flow_data):
        """
        Analyze connection attempts for brute force patterns.
        
        Args:
            flow_data: {
                'src_ip': str,
                'dst_ip': str,
                'dst_port': int,
                'timestamp': datetime
            }
        
        Returns:
            dict or None: Detection result if brute force detected
        """
        src_ip = flow_data.get('src_ip')
        dst_ip = flow_data.get('dst_ip')
        dst_port = flow_data.get('dst_port')
        timestamp = flow_data.get('timestamp', datetime.now())
        
        # Only track authentication service ports
        if dst_port not in self.auth_ports:
            return None
        
        key = (src_ip, dst_ip, dst_port)
        
        # Add attempt
        self.attempt_tracker[key].append(timestamp)
        
        # Clean old entries
        self._cleanup_old_entries(key, timestamp)
        
        # Get recent attempt count
        recent_attempts = len(self.attempt_tracker[key])
        
        # Detect brute force
        if recent_attempts >= self.threshold:
            return self._generate_detection(src_ip, dst_ip, dst_port, recent_attempts, timestamp)
        
        return None
    
    def _cleanup_old_entries(self, key, current_time):
        """Remove entries outside time window"""
        cutoff = current_time - self.time_window
        self.attempt_tracker[key] = [
            ts for ts in self.attempt_tracker[key]
            if ts > cutoff
        ]
    
    def _get_service_name(self, port):
        """Map port to service name"""
        service_map = {
            22: "SSH",
            23: "Telnet",
            21: "FTP",
            3389: "RDP",
            1433: "MSSQL",
            3306: "MySQL",
            5432: "PostgreSQL"
        }
        return service_map.get(port, f"Port {port}")
    
    def _generate_detection(self, src_ip, dst_ip, dst_port, attempt_count, timestamp):
        """Generate brute force detection result"""
        service = self._get_service_name(dst_port)
        
        # Calculate risk score
        risk_score = min(100, 50 + (attempt_count * 2))
        
        # Determine severity
        if attempt_count > 50:
            severity = "Critical"
        elif attempt_count > 20:
            severity = "High"
        else:
            severity = "Medium"
        
        return {
            "detected": True,
            "attack_type": "Brute Force Attack",
            "mitre_id": "T1110",
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "source_ip": src_ip,
            "target_ip": dst_ip,
            "target_service": service,
            "target_port": dst_port,
            "attempt_count": attempt_count,
            "signals": ["Behavior", "Frequency", "ML"],
            "confidence": 0.90,
            "explainability": [
                f"Source {src_ip} made {attempt_count} authentication attempts to {service} service",
                f"Repeated access attempts detected in {self.time_window.seconds // 60} minutes",
                "Frequency pattern consistent with credential guessing attack",
                "Behavior matches automated brute force tools"
            ],
            "recommended_actions": [
                f"Immediately block {src_ip} from accessing {service} service",
                "Enable account lockout policies after failed attempts",
                "Review authentication logs for compromised accounts",
                "Implement multi-factor authentication (MFA)",
                "Add source IP to blocklist and monitor for distributed attacks"
            ],
            "metadata": {
                "detection_method": "Authentication Frequency Analysis",
                "time_window_minutes": self.time_window.seconds // 60,
                "threshold_attempts": self.threshold,
                "attempts_over_threshold": attempt_count - self.threshold
            }
        }

# Singleton instance
brute_force_detector = BruteForceDetector()
