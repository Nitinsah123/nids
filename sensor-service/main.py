from scapy.all import sniff
from extractor import FlowExtractor
from blocker import blocker
from throttler import throttler
import requests
import json
import time
import threading
import os
from dotenv import load_dotenv

load_dotenv()

# Configuration
AI_ENGINE_URL = os.getenv('AI_ENGINE_URL', 'http://127.0.0.1:8000/api/analyze')
BACKEND_URL = os.getenv('BACKEND_URL', 'http://127.0.0.1:5000/api/traffic')
INTERFACE = os.getenv('INTERFACE', None)

extractor = FlowExtractor()

def send_flow_data(flow_data):
    try:
        src_ip = flow_data['src_ip']
        
        # Check if IP is throttled
        if throttler.should_throttle(src_ip):
            return  # Drop packet from rate-limited source
        
        # Send to Backend for visualization
        requests.post(BACKEND_URL, json={'flow': flow_data}, timeout=1)
        
        # Send to AI Engine for analysis
        response = requests.post(AI_ENGINE_URL, json=flow_data, timeout=2)
        
        if response.status_code == 200:
            analysis = response.json()
            
            # Active prevention logic
            if analysis.get('is_anomaly') or analysis.get('severity') == 'High':
                src_ip = flow_data['src_ip']
                print(f"[PREVENTION] Blocking malicious IP: {src_ip}")
                blocker.block_ip(src_ip)
                
                # Notify backend about block
                requests.post('http://127.0.0.1:5000/api/alerts', json={
                    **analysis,
                    'source_ip': src_ip,
                    'action_taken': 'IP_BLOCKED'
                }, timeout=1)
        
    except Exception as e:
        print(f"Error: {e}")

def packet_callback(packet):
    flow_stats = extractor.process_packet(packet)
    if flow_stats:
        send_flow_data(flow_stats)

def start_sniffing():
    print(f"[*] AegisAI Network Sensor ACTIVE")
    print(f"[*] Interface: {INTERFACE or 'Default'}")
    print(f"[*] Active Prevention: ENABLED")
    try:
        sniff(prn=packet_callback, store=0, iface=INTERFACE)
    except PermissionError:
        print("[!] ERROR: Administrator privileges required for packet capture")
    except Exception as e:
        print(f"[!] Sniffer Error: {e}")

if __name__ == "__main__":
    start_sniffing()
