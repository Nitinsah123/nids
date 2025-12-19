import time
import threading
from collections import defaultdict, deque

class TrafficThrottler:
    """Rate limiting and traffic throttling for suspicious sources"""
    
    def __init__(self, max_packets_per_second=100):
        self.max_pps = max_packets_per_second
        self.packet_counts = defaultdict(lambda: deque(maxlen=100))
        self.throttled_ips = set()
        self.lock = threading.Lock()
    
    def should_throttle(self, src_ip):
        """Check if traffic from this IP should be throttled"""
        with self.lock:
            current_time = time.time()
            
            # Clean old entries (older than 1 second)
            if src_ip in self.packet_counts:
                self.packet_counts[src_ip] = deque(
                    [t for t in self.packet_counts[src_ip] if current_time - t < 1.0],
                    maxlen=100
                )
            
            # Add current packet timestamp
            self.packet_counts[src_ip].append(current_time)
            
            # Check rate
            packets_last_second = len(self.packet_counts[src_ip])
            
            if packets_last_second > self.max_pps:
                if src_ip not in self.throttled_ips:
                    self.throttled_ips.add(src_ip)
                    print(f"[THROTTLE] Rate limit exceeded for {src_ip}: {packets_last_second} pps")
                return True
            
            return False
    
    def is_throttled(self, src_ip):
        """Check if IP is currently throttled"""
        return src_ip in self.throttled_ips
    
    def unthrottle(self, src_ip):
        """Remove IP from throttle list"""
        with self.lock:
            self.throttled_ips.discard(src_ip)
            if src_ip in self.packet_counts:
                del self.packet_counts[src_ip]

# Singleton instance
throttler = TrafficThrottler(max_packets_per_second=100)
