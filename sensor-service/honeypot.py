import socket
import threading
import logging
import time
import requests
import os
from dotenv import load_dotenv

load_dotenv()

# Configure Logging
logging.basicConfig(
    filename='honeypot.log',
    level=logging.INFO,
    format='%(asctime)s - %(message)s'
)

BACKEND_URL = os.getenv('BACKEND_URL', 'http://127.0.0.1:5000/api/alerts')

def handle_connection(client_socket, addr, port):
    ip = addr[0]
    logging.info(f"Connection attempt from {ip} on port {port}")
    print(f"[!] Honeypot Alert: {ip} tried to access port {port}")
    
    # Send Fake Banner
    try:
        if port == 22:
            client_socket.send(b"SSH-2.0-OpenSSH_8.2p1 Ubuntu-4ubuntu0.5\r\n")
        elif port == 21:
            client_socket.send(b"220 (vsFTPd 3.0.3)\r\n")
        elif port == 80:
             client_socket.send(b"HTTP/1.1 200 OK\r\nServer: Apache/2.4.41 (Ubuntu)\r\n\r\n")
        
        # Log data if they send anything
        client_socket.settimeout(2)
        try:
            data = client_socket.recv(1024)
            if data:
                logging.info(f"Payload from {ip}:{port} -> {data}")
        except:
            pass
            
        # Report to Backend
        alert_data = {
            "attack_type": "Honeypot Trigger",
            "severity": "High",
            "source_ip": ip,
            "target_port": port,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "description": f"Unauthorized access attempt to decoy port {port}"
        }
        try:
            requests.post(BACKEND_URL, json=alert_data, timeout=2)
        except Exception as e:
            print(f"Failed to report alert: {e}")

    except Exception as e:
        print(f"Error handling honey connection: {e}")
    finally:
        client_socket.close()

def start_honeypot(port):
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        server.bind(('0.0.0.0', port))
        server.listen(5)
        print(f"[*] Honeypot active on port {port}")
        
        while True:
            client, addr = server.accept()
            client_handler = threading.Thread(target=handle_connection, args=(client, addr, port))
            client_handler.start()
    except Exception as e:
        print(f"[!] Failed to bind port {port}: {e}")

if __name__ == "__main__":
    # Emulate common services: FTP (21), SSH (2222 - distinct to avoid local conflict), HTTP (8080)
    ports = [21, 2222, 8080]
    
    threads = []
    for p in ports:
        t = threading.Thread(target=start_honeypot, args=(p,))
        t.start()
        threads.append(t)
        
    for t in threads:
        t.join()
