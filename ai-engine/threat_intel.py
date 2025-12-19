import requests
import os
from dotenv import load_dotenv

load_dotenv()

VT_API_KEY = os.getenv('VT_API_KEY', '')

class ThreatIntel:
    def __init__(self):
        self.api_key = VT_API_KEY
        self.base_url = "https://www.virustotal.com/api/v3"
        self.headers = {
            "x-apikey": self.api_key
        }

    def check_ip(self, ip_address):
        """Check IP reputation on VirusTotal"""
        if not self.api_key:
            return {"reputation": 0, "status": "Simulated (No Key)"}
            
        try:
            url = f"{self.base_url}/ip_addresses/{ip_address}"
            response = requests.get(url, headers=self.headers, timeout=5)
            if response.status_code == 200:
                data = response.json()
                stats = data['data']['attributes']['last_analysis_stats']
                return {
                    "malicious_votes": stats['malicious'],
                    "suspicious_votes": stats['suspicious'],
                    "reputation": "Bad" if stats['malicious'] > 0 else "Good"
                }
            return {"error": "API Error"}
        except Exception as e:
            return {"error": str(e)}

    def check_file_hash(self, file_hash):
        """Check File Hash reputation"""
        if not self.api_key:
            return {"safe": True, "details": "Simulated Safe"}
            
        try:
            url = f"{self.base_url}/files/{file_hash}"
            response = requests.get(url, headers=self.headers, timeout=5)
            if response.status_code == 200:
                data = response.json()
                stats = data['data']['attributes']['last_analysis_stats']
                return {
                    "malicious": stats['malicious'],
                    "safe": stats['malicious'] == 0
                }
            return {"error": "File not found"}
        except Exception as e:
            return {"error": str(e)}

# Singleton instance
intel_provider = ThreatIntel()
