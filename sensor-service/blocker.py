import subprocess
import platform
import logging

logger = logging.getLogger(__name__)

class IPBlocker:
    """Windows Firewall IP blocker for active attack prevention"""
    
    def __init__(self):
        self.os_type = platform.system()
        if self.os_type != 'Windows':
            logger.warning(f"IP blocking not supported on {self.os_type}")
    
    def block_ip(self, ip_address, rule_name=None):
        """Block an IP address using Windows Firewall"""
        if self.os_type != 'Windows':
            logger.warning("Not Windows - IP blocking skipped")
            return False
        
        if not rule_name:
            rule_name = f"AegisAI_Block_{ip_address.replace('.', '_')}"
        
        try:
            # Check if rule already exists
            check_cmd = f'netsh advfirewall firewall show rule name="{rule_name}"'
            result = subprocess.run(check_cmd, shell=True, capture_output=True, text=True)
            
            if "No rules match" not in result.stdout:
                logger.info(f"Firewall rule for {ip_address} already exists")
                return True
            
            # Add blocking rule
            cmd = f'netsh advfirewall firewall add rule name="{rule_name}" dir=in action=block remoteip={ip_address}'
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True, check=True)
            
            logger.info(f"Successfully blocked IP: {ip_address}")
            return True
            
        except subprocess.CalledProcessError as e:
            logger.error(f"Failed to block IP {ip_address}: {e.stderr}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error blocking IP: {str(e)}")
            return False
    
    def unblock_ip(self, ip_address, rule_name=None):
        """Unblock an IP address by removing the firewall rule"""
        if self.os_type != 'Windows':
            return False
        
        if not rule_name:
            rule_name = f"AegisAI_Block_{ip_address.replace('.', '_')}"
        
        try:
            cmd = f'netsh advfirewall firewall delete rule name="{rule_name}"'
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True, check=True)
            
            logger.info(f"Successfully unblocked IP: {ip_address}")
            return True
            
        except subprocess.CalledProcessError as e:
            logger.error(f"Failed to unblock IP {ip_address}: {e.stderr}")
            return False
    
    def list_blocked_ips(self):
        """List all IPs blocked by AegisAI"""
        if self.os_type != 'Windows':
            return []
        
        try:
            cmd = 'netsh advfirewall firewall show rule name=all'
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            
            blocked_ips = []
            lines = result.stdout.split('\n')
            current_rule_is_aegis = False
            
            for line in lines:
                if 'Rule Name:' in line and 'AegisAI_Block' in line:
                    current_rule_is_aegis = True
                elif 'RemoteIP:' in line and current_rule_is_aegis:
                    ip = line.split(':')[-1].strip()
                    blocked_ips.append(ip)
                    current_rule_is_aegis = False
            
            return blocked_ips
            
        except Exception as e:
            logger.error(f"Error listing blocked IPs: {str(e)}")
            return []

# Singleton instance
blocker = IPBlocker()
