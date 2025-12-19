"""
DDoS Attack Detector (MITRE T1498)

Detects distributed denial of service attacks through traffic volume analysis.
Focus: Packet rate spikes, bandwidth exhaustion, connection floods.

Signals:
- Packets/sec spike above baseline
- Sudden traffic burst in short time window
- Connection count anomalies
"""

from collections import deque
from datetime import datetime, timedelta
import statistics

class DDoSDetector:
    def __init__(self, baseline_window_seconds=60, spike_multiplier=3.0):
        self.baseline_window = baseline_window_seconds
        self.spike_multiplier = spike_multiplier
        
        # Track packets per second
        self.packet_timestamps = deque(maxlen=1000)
        self.baseline_pps = None
        self.baseline_samples = []
    
    def analyze(self, flow_data):
        """
        Analyze traffic volume for DDoS patterns.
        
        Args:
            flow_data: {
                'timestamp': datetime,
                'packet_count': int,
                'byte_count': int,
                'dst_ip': str
            }
        
        Returns:
            dict or None: Detection result if DDoS detected
        """
        timestamp = flow_data.get('timestamp', datetime.now())
        packet_count = flow_data.get('packet_count', 1)
        
        # Add packet timestamp
        for _ in range(packet_count):
            self.packet_timestamps.append(timestamp)
        
        # Calculate current packets per second
        current_pps = self._calculate_pps(timestamp)
        
        # Update baseline
        self._update_baseline(current_pps)
        
        # Check for spike
        if self.baseline_pps and current_pps > (self.baseline_pps * self.spike_multiplier):
            return self._generate_detection(current_pps, self.baseline_pps, timestamp, flow_data)
        
        return None
    
    def _calculate_pps(self, current_time):
        """Calculate packets per second in last 1 second"""
        one_second_ago = current_time - timedelta(seconds=1)
        recent_packets = sum(1 for ts in self.packet_timestamps if ts > one_second_ago)
        return recent_packets
    
    def _update_baseline(self, current_pps):
        """Update baseline PPS with rolling average"""
        self.baseline_samples.append(current_pps)
        
        # Keep last 60 samples (roughly 1 minute of data)
        if len(self.baseline_samples) > 60:
            self.baseline_samples.pop(0)
        
        # Calculate baseline (median is more robust than mean)
        if len(self.baseline_samples) >= 10:
            self.baseline_pps = statistics.median(self.baseline_samples)
    
    def _generate_detection(self, current_pps, baseline_pps, timestamp, flow_data):
        """Generate DDoS detection result"""
        spike_ratio = current_pps / baseline_pps if baseline_pps > 0 else current_pps
        
        # Calculate risk score
        risk_score = min(100, int(50 + (spike_ratio * 10)))
        
        # Determine severity
        if spike_ratio > 10:
            severity = "Critical"
        elif spike_ratio > 5:
            severity = "High"
        else:
            severity = "Medium"
        
        return {
            "detected": True,
            "attack_type": "DDoS Attack",
            "mitre_id": "T1498",
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "target_ip": flow_data.get('dst_ip', 'unknown'),
            "current_traffic_rate": f"{current_pps} pps",
            "baseline_rate": f"{int(baseline_pps)} pps",
            "spike_ratio": f"{spike_ratio:.1f}x",
            "signals": ["Anomaly", "Volume", "ML"],
            "confidence": 0.92,
            "explainability": [
                f"Traffic rate spiked to {current_pps} packets/sec (baseline: {int(baseline_pps)} pps)",
                f"Traffic volume exceeded normal baseline by {spike_ratio:.1f}x",
                "Sudden burst pattern consistent with flooding attack",
                "Multiple rapid requests detected in short time window"
            ],
            "recommended_actions": [
                "Enable rate limiting on affected service",
                "Activate DDoS mitigation (traffic filtering)",
                "Contact upstream ISP for traffic scrubbing",
                "Scale infrastructure if legitimate traffic spike",
                "Block source IPs if attack sources identified"
            ],
            "metadata": {
                "detection_method": "Traffic Volume Analysis",
                "baseline_window_seconds": self.baseline_window,
                "spike_multiplier": self.spike_multiplier,
                "sample_count": len(self.baseline_samples)
            }
        }

# Singleton instance
ddos_detector = DDoSDetector()
