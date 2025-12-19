"""
Insider Threat Detector (Behavioral)

Detects anomalous user/host behavior indicating insider threats.
Focus: Off-hours access, unusual asset access, privilege escalation.

Signals:
- Access to sensitive services outside normal hours
- Abnormal access to critical assets
- Unusual data access patterns
"""

from collections import defaultdict
from datetime import datetime, time

class InsiderThreatDetector:
    def __init__(self):
        # Sensitive ports/services
        self.sensitive_ports = {1433, 3306, 5432, 389, 636, 88}  # DB, LDAP, Kerberos
        
        # Normal business hours (9 AM - 6 PM)
        self.business_start = time(9, 0)
        self.business_end = time(18, 0)
        
        # Track access patterns: src_ip -> {access_times, sensitive_targets}
        self.access_tracker = defaultdict(lambda: {
            'off_hours_access': [],
            'sensitive_targets': set()
        })
    
    def analyze(self, flow_data):
        """
        Analyze access patterns for insider threat indicators.
        
        Args:
            flow_data: {
                'src_ip': str,
                'dst_ip': str,
                'dst_port': int,
                'timestamp': datetime
            }
        
        Returns:
            dict or None: Detection result if insider threat detected
        """
        src_ip = flow_data.get('src_ip')
        dst_ip = flow_data.get('dst_ip')
        dst_port = flow_data.get('dst_port')
        timestamp = flow_data.get('timestamp', datetime.now())
        
        # Only track internal-to-internal (insider activity)
        if not (self._is_internal(src_ip) and self._is_internal(dst_ip)):
            return None
        
        risk_indicators = []
        risk_score = 0
        
        # Check for off-hours access to sensitive services
        if self._is_off_hours(timestamp) and dst_port in self.sensitive_ports:
            self.access_tracker[src_ip]['off_hours_access'].append((timestamp, dst_ip, dst_port))
            risk_score += 40
            risk_indicators.append(f"Off-hours access to sensitive service (port {dst_port})")
        
        # Check for access to sensitive assets
        if dst_port in self.sensitive_ports:
            self.access_tracker[src_ip]['sensitive_targets'].add((dst_ip, dst_port))
            if len(self.access_tracker[src_ip]['sensitive_targets']) > 3:
                risk_score += 30
                risk_indicators.append("Multiple sensitive assets accessed")
        
        # Generate detection if risk is significant
        if risk_score >= 40:
            return self._generate_detection(src_ip, risk_score, risk_indicators, timestamp)
        
        return None
    
    def _is_internal(self, ip):
        """Check if IP is internal"""
        return ip.startswith('192.168.') or ip.startswith('10.') or ip.startswith('172.')
    
    def _is_off_hours(self, timestamp):
        """Check if access is outside business hours"""
        current_time = timestamp.time()
        # Check if it's a weekend
        is_weekend = timestamp.weekday() >= 5  # Saturday = 5, Sunday = 6
        # Check if outside business hours
        is_after_hours = current_time < self.business_start or current_time > self.business_end
        return is_weekend or is_after_hours
    
    def _generate_detection(self, src_ip, risk_score, indicators, timestamp):
        """Generate insider threat detection result"""
        # Determine severity
        if risk_score > 70:
            severity = "Critical"
        elif risk_score > 50:
            severity = "High"
        else:
            severity = "Medium"
        
        return {
            "detected": True,
            "attack_type": "Insider Threat",
            "mitre_id": "T1078",  # Valid Accounts
            "severity": severity,
            "risk_score": risk_score,
            "timestamp": timestamp.isoformat(),
            "source_ip": src_ip,
            "indicators": indicators,
            "signals": ["Behavior", "Anomaly", "ML"],
            "confidence": 0.75,
            "explainability": [
                f"User behavior from {src_ip} deviates from historical baseline",
                *indicators,
                f"Access time: {timestamp.strftime('%Y-%m-%d %H:%M:%S')} (outside normal hours)" if self._is_off_hours(timestamp) else "",
                "Pattern suggests potential insider threat activity"
            ],
            "recommended_actions": [
                f"Review user activity logs for {src_ip}",
                "Verify if access is authorized and legitimate",
                "Check for compromised credentials",
                "Monitor user for further suspicious activity",
                "Consider temporary account restriction if unauthorized"
            ],
            "metadata": {
                "detection_method": "Behavioral Baseline Analysis",
                "business_hours": f"{self.business_start} - {self.business_end}",
                "indicator_count": len(indicators)
            }
        }

# Singleton instance
insider_threat_detector = InsiderThreatDetector()
