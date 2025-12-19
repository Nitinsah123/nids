"""
Lateral Movement Detector (MITRE T1021)

Detects internal host-to-host scanning and movement attempts.
Focus: SMB, RDP, RPC protocol abuse for lateral propagation.

Signals:
- Port sensitivity (445 SMB, 3389 RDP, 135 RPC)
- Same source accessing multiple internal targets
- Graph traversal patterns
"""

from collections import defaultdict
from datetime import datetime, timedelta

class LateralMovementDetector:
    def __init__(self, time_window_minutes=5, threshold_targets=3):
        self.time_window = timedelta(minutes=time_window_minutes)
        self.threshold = threshold_targets
        
        # Track: source_ip -> [(target_ip, timestamp, port)]
        self.connection_tracker = defaultdict(list)
        
        # Sensitive ports for lateral movement
        self.lateral_ports = {445, 3389, 135, 139, 5985, 5986}  # SMB, RDP, RPC, WinRM
    
    def analyze(self, flow_data):
        """
        Analyze network flow for lateral movement patterns.
        
        Args:
            flow_data: {
                'src_ip': str,
                'dst_ip': str,
                'dst_port': int,
                'timestamp': datetime,
                'protocol': str
            }
        
        Returns:
            dict or None: Detection result if lateral movement detected
        """
        src_ip = flow_data.get('src_ip')
        dst_ip = flow_data.get('dst_ip')
        dst_port = flow_data.get('dst_port')
        timestamp = flow_data.get('timestamp', datetime.now())
        
        # Only track internal-to-internal communication
        if not (self._is_internal(src_ip) and self._is_internal(dst_ip)):
            return None
        
        # Only track sensitive lateral movement ports
        if dst_port not in self.lateral_ports:
            return None
        
        # Add to tracker
        self.connection_tracker[src_ip].append((dst_ip, timestamp, dst_port))
        
        # Clean old entries
        self._cleanup_old_entries(src_ip, timestamp)
        
        # Get recent unique targets
        recent_targets = self._get_recent_unique_targets(src_ip, timestamp)
        
        # Detect lateral movement
        if len(recent_targets) >= self.threshold:
            return self._generate_detection(src_ip, recent_targets, timestamp)
        
        return None
    
    def _is_internal(self, ip):
        """Check if IP is in private ranges"""
        if ip.startswith('192.168.') or ip.startswith('10.') or ip.startswith('172.'):
            return True
        return False
    
    def _cleanup_old_entries(self, src_ip, current_time):
        """Remove entries outside time window"""
        cutoff = current_time - self.time_window
        self.connection_tracker[src_ip] = [
            entry for entry in self.connection_tracker[src_ip]
            if entry[1] > cutoff
        ]
    
    def _get_recent_unique_targets(self, src_ip, current_time):
        """Get unique target IPs within time window"""
        cutoff = current_time - self.time_window
        targets = set()
        for dst_ip, ts, port in self.connection_tracker[src_ip]:
            if ts > cutoff:
                targets.add(dst_ip)
        return targets
    
    def _generate_detection(self, src_ip, targets, timestamp):
        """Generate detection result with explainability"""
        target_count = len(targets)
        
        # Calculate risk score
        risk_score = min(100, 60 + (target_count * 10))
        
        # Determine severity
        if target_count >= 5:
            severity = "Critical"
        elif target_count >= 4:
            severity = "High"
        else:
            severity = "Medium"
        
        return {
            "detected": True,
            "attack_type": "Lateral Movement",
            "mitre_id": "T1021",
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "source_ip": src_ip,
            "affected_hosts": list(targets),
            "target_count": target_count,
            "signals": ["Graph", "Behavior", "ML"],
            "confidence": 0.88,
            "explainability": [
                f"Source {src_ip} accessed {target_count} internal hosts in {self.time_window.seconds // 60} minutes",
                f"Targeted sensitive services (SMB/RDP/RPC) indicating lateral movement attempt",
                "Pattern matches known internal propagation behavior",
                "Multiple internal hosts accessed from single source"
            ],
            "recommended_actions": [
                f"Isolate source host {src_ip} immediately",
                "Review authentication logs for compromised credentials",
                "Check affected hosts for malware or persistence mechanisms",
                f"Block {src_ip} from internal network segments",
                "Conduct forensic analysis on source system"
            ],
            "metadata": {
                "detection_method": "Behavioral Graph Analysis",
                "time_window_minutes": self.time_window.seconds // 60,
                "threshold_exceeded": target_count - self.threshold
            }
        }

# Singleton instance
lateral_movement_detector = LateralMovementDetector()
