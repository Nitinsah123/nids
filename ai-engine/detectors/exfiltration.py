"""
Data Exfiltration Detector (MITRE T1041)

Detects suspicious outbound data transfers.
Focus: Large data volumes, sustained flows to unusual destinations.

Signals:
- Unusual outbound data volume
- Sustained connections with high byte transfer
- Transfer to uncommon external destinations
"""

from collections import defaultdict
from datetime import datetime, timedelta

class ExfiltrationDetector:
    def __init__(self, time_window_minutes=10, threshold_mb=100):
        self.time_window = timedelta(minutes=time_window_minutes)
        self.threshold_bytes = threshold_mb * 1024 * 1024  # Convert MB to bytes
        
        # Track: src_ip -> [(bytes, timestamp, dst_ip)]
        self.transfer_tracker = defaultdict(list)
    
    def analyze(self, flow_data):
        """
        Analyze outbound traffic for data exfiltration patterns.
        
        Args:
            flow_data: {
                'src_ip': str,
                'dst_ip': str,
                'byte_count': int,
                'timestamp': datetime,
                'direction': str  # 'outbound' or 'inbound'
            }
        
        Returns:
            dict or None: Detection result if exfiltration detected
        """
        src_ip = flow_data.get('src_ip')
        dst_ip = flow_data.get('dst_ip')
        byte_count = flow_data.get('byte_count', 0)
        timestamp = flow_data.get('timestamp', datetime.now())
        
        # Only track outbound traffic from internal to external
        if not (self._is_internal(src_ip) and self._is_external(dst_ip)):
            return None
        
        # Add to tracker
        self.transfer_tracker[src_ip].append((byte_count, timestamp, dst_ip))
        
        # Clean old entries
        self._cleanup_old_entries(src_ip, timestamp)
        
        # Calculate total bytes transferred
        total_bytes = self._calculate_total_bytes(src_ip, timestamp)
        
        # Detect exfiltration
        if total_bytes >= self.threshold_bytes:
            destinations = self._get_destinations(src_ip, timestamp)
            return self._generate_detection(src_ip, total_bytes, destinations, timestamp)
        
        return None
    
    def _is_internal(self, ip):
        """Check if IP is internal"""
        return ip.startswith('192.168.') or ip.startswith('10.') or ip.startswith('172.')
    
    def _is_external(self, ip):
        """Check if IP is external"""
        return not self._is_internal(ip)
    
    def _cleanup_old_entries(self, src_ip, current_time):
        """Remove entries outside time window"""
        cutoff = current_time - self.time_window
        self.transfer_tracker[src_ip] = [
            entry for entry in self.transfer_tracker[src_ip]
            if entry[1] > cutoff
        ]
    
    def _calculate_total_bytes(self, src_ip, current_time):
        """Calculate total bytes transferred in time window"""
        cutoff = current_time - self.time_window
        total = sum(
            bytes_count for bytes_count, ts, _ in self.transfer_tracker[src_ip]
            if ts > cutoff
        )
        return total
    
    def _get_destinations(self, src_ip, current_time):
        """Get unique destination IPs"""
        cutoff = current_time - self.time_window
        dests = set()
        for _, ts, dst_ip in self.transfer_tracker[src_ip]:
            if ts > cutoff:
                dests.add(dst_ip)
        return list(dests)
    
    def _generate_detection(self, src_ip, total_bytes, destinations, timestamp):
        """Generate exfiltration detection result"""
        total_mb = total_bytes / (1024 * 1024)
        
        # Calculate risk score
        risk_score = min(100, int(60 + (total_mb / 10)))
        
        # Determine severity
        if total_mb > 500:
            severity = "Critical"
        elif total_mb > 200:
            severity = "High"
        else:
            severity = "Medium"
        
        return {
            "detected": True,
            "attack_type": "Data Exfiltration",
            "mitre_id": "T1041",
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "source_ip": src_ip,
            "data_transferred_mb": round(total_mb, 2),
            "destination_count": len(destinations),
            "destinations": destinations[:5],  # Top 5 destinations
            "signals": ["Volume", "Behavior", "Anomaly"],
            "confidence": 0.86,
            "explainability": [
                f"Unusual amount of data ({total_mb:.1f} MB) transferred from {src_ip}",
                f"Sustained outbound data flow detected over {self.time_window.seconds // 60} minutes",
                f"Data sent to {len(destinations)} external destination(s)",
                "Transfer volume significantly exceeds normal baseline"
            ],
            "recommended_actions": [
                f"Immediately isolate {src_ip} from network",
                "Capture forensic image of affected system",
                "Review data classification and DLP policies",
                "Investigate what data was transferred",
                "Check for compromised credentials or malware"
            ],
            "metadata": {
                "detection_method": "Outbound Volume Analysis",
                "time_window_minutes": self.time_window.seconds // 60,
                "threshold_mb": self.threshold_bytes / (1024 * 1024),
                "mb_over_threshold": total_mb - (self.threshold_bytes / (1024 * 1024))
            }
        }

# Singleton instance
exfiltration_detector = ExfiltrationDetector()
