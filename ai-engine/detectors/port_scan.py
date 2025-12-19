"""
Port Scanning Detector (MITRE T1046)

Detects network reconnaissance through port scanning activity.
Focus: One source probing multiple ports on same target.

Signals:
- Sequential port access patterns
- Random port probing
- Multiple service discovery attempts
"""

from collections import defaultdict
from datetime import datetime, timedelta

class PortScanDetector:
    def __init__(self, time_window_minutes=2, threshold_ports=10):
        self.time_window = timedelta(minutes=time_window_minutes)
        self.threshold = threshold_ports
        
        # Track: (src_ip, dst_ip) -> [(port, timestamp)]
        self.scan_tracker = defaultdict(list)
    
    def analyze(self, flow_data):
        """
        Analyze connection patterns for port scanning.
        
        Args:
            flow_data: {
                'src_ip': str,
                'dst_ip': str,
                'dst_port': int,
                'timestamp': datetime
            }
        
        Returns:
            dict or None: Detection result if port scan detected
        """
        src_ip = flow_data.get('src_ip')
        dst_ip = flow_data.get('dst_ip')
        dst_port = flow_data.get('dst_port')
        timestamp = flow_data.get('timestamp', datetime.now())
        
        key = (src_ip, dst_ip)
        
        # Add to tracker
        self.scan_tracker[key].append((dst_port, timestamp))
        
        # Clean old entries
        self._cleanup_old_entries(key, timestamp)
        
        # Get unique ports scanned
        unique_ports = self._get_unique_ports(key, timestamp)
        
        # Detect port scan
        if len(unique_ports) >= self.threshold:
            return self._generate_detection(src_ip, dst_ip, unique_ports, timestamp)
        
        return None
    
    def _cleanup_old_entries(self, key, current_time):
        """Remove entries outside time window"""
        cutoff = current_time - self.time_window
        self.scan_tracker[key] = [
            entry for entry in self.scan_tracker[key]
            if entry[1] > cutoff
        ]
    
    def _get_unique_ports(self, key, current_time):
        """Get unique ports accessed within time window"""
        cutoff = current_time - self.time_window
        ports = set()
        for port, ts in self.scan_tracker[key]:
            if ts > cutoff:
                ports.add(port)
        return ports
    
    def _detect_scan_pattern(self, ports):
        """Detect if ports follow sequential or common scanning patterns"""
        sorted_ports = sorted(ports)
        
        # Check for sequential scanning
        sequential = all(sorted_ports[i] + 1 == sorted_ports[i+1] for i in range(len(sorted_ports)-1))
        
        # Check for common scan patterns (top 1000 ports, etc.)
        common_scan_ports = {21, 22, 23, 25, 53, 80, 110, 135, 139, 143, 443, 445, 993, 995, 1723, 3306, 3389, 5900, 8080}
        common_hits = sum(1 for p in ports if p in common_scan_ports)
        
        return sequential or common_hits > 5
    
    def _generate_detection(self, src_ip, dst_ip, ports, timestamp):
        """Generate port scan detection result"""
        port_count = len(ports)
        is_pattern = self._detect_scan_pattern(ports)
        
        # Calculate risk score
        risk_score = min(100, 40 + (port_count * 3))
        
        # Determine severity
        if port_count > 50:
            severity = "High"
        elif port_count > 20:
            severity = "Medium"
        else:
            severity = "Low"
        
        return {
            "detected": True,
            "attack_type": "Port Scanning",
            "mitre_id": "T1046",
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "source_ip": src_ip,
            "target_ip": dst_ip,
            "ports_scanned": port_count,
            "port_list": sorted(list(ports))[:20],  # First 20 ports
            "scan_pattern_detected": is_pattern,
            "signals": ["Behavior", "Pattern", "Anomaly"],
            "confidence": 0.85,
            "explainability": [
                f"Source {src_ip} probed {port_count} different ports on {dst_ip}",
                f"Multiple service ports accessed in {self.time_window.seconds // 60} minutes",
                "Reconnaissance behavior detected - mapping target services",
                "Pattern consistent with automated network scanning tools" if is_pattern else "Random port probing observed"
            ],
            "recommended_actions": [
                f"Monitor {src_ip} for further suspicious activity",
                "Review firewall rules to block reconnaissance attempts",
                "Check if target system has unnecessary services exposed",
                f"Consider blocking {src_ip} if scan continues",
                "Alert security team for investigation"
            ],
            "metadata": {
                "detection_method": "Port Access Pattern Analysis",
                "time_window_minutes": self.time_window.seconds // 60,
                "threshold_ports": self.threshold,
                "sequential_pattern": is_pattern
            }
        }

# Singleton instance
port_scan_detector = PortScanDetector()
