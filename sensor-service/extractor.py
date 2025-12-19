from scapy.all import IP, TCP, UDP
import pandas as pd
import numpy as np
import time

class FlowExtractor:
    def __init__(self):
        self.active_flows = {}  # Key: (src_ip, dst_ip, src_port, dst_port, proto)

    def process_packet(self, packet):
        if not packet.haslayer(IP):
            return None

        src_ip = packet[IP].src
        dst_ip = packet[IP].dst
        proto = packet[IP].proto
        length = len(packet)
        timestamp = time.time()

        src_port = 0
        dst_port = 0
        flags = 0

        if packet.haslayer(TCP):
            src_port = packet[TCP].sport
            dst_port = packet[TCP].dport
            flags = packet[TCP].flags.value
        elif packet.haslayer(UDP):
            src_port = packet[UDP].sport
            dst_port = packet[UDP].dport

        flow_key = (src_ip, dst_ip, src_port, dst_port, proto)

        if flow_key not in self.active_flows:
            self.active_flows[flow_key] = {
                'start_time': timestamp,
                'last_time': timestamp,
                'packet_count': 0,
                'byte_count': 0,
                'tcp_flags': 0
            }

        flow = self.active_flows[flow_key]
        flow['last_time'] = timestamp
        flow['packet_count'] += 1
        flow['byte_count'] += length
        flow['tcp_flags'] |= flags  # Cumulative flags

        # Check for flow timeout or size limits to "emit" the flow
        # For simplicity, we define a flow as complete if > 5 sec since start or idle
        # Real implementation would be more complex
        
        duration = flow['last_time'] - flow['start_time']
        
        if duration > 5.0: # Emit every 5 seconds per flow key
            stats = self.emit_flow(flow_key, flow)
            # Reset flow stats but keep connection open logically if needed
            # For this simple version, we just reset stats
            flow['start_time'] = timestamp
            flow['packet_count'] = 0
            flow['byte_count'] = 0
            flow['tcp_flags'] = 0
            return stats
        
        return None

    def emit_flow(self, key, flow):
        src_ip, dst_ip, src_port, dst_port, proto = key
        duration = flow['last_time'] - flow['start_time']
        
        return {
            'src_ip': src_ip,
            'dst_ip': dst_ip,
            'src_port': src_port,
            'dst_port': dst_port,
            'protocol': proto,
            'duration': duration,
            'packet_count': flow['packet_count'],
            'byte_count': flow['byte_count'],
            'tcp_flags': flow['tcp_flags']
        }
