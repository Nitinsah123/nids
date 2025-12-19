from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime
import torch
import numpy as np
import pandas as pd
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AegisAI XDR | AI Engine")

# Load existing models
from models.autoencoder import Autoencoder
from models.gnn import LateralMovementGNN
from rl_agent.agent import RLAgent
from xai.explainer import XAIExplainer
from sklearn.ensemble import IsolationForest

# Import all detectors
from detectors import (
    lateral_movement_detector,
    ddos_detector,
    port_scan_detector,
    brute_force_detector,
    exfiltration_detector,
    c2_detector,
    malware_detector,
    insider_threat_detector
)

# Import correlation engine
from correlation import incident_correlator

print("Loading AI Models and Detectors...")

# Initialize existing models
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
autoencoder = Autoencoder(input_dim=10).to(device)
gnn = LateralMovementGNN(num_nodes=1000, in_features=10, hidden_features=16, out_features=2).to(device)
rl_agent = RLAgent()
xai = XAIExplainer()

# Mock training for Isolation Forest
iso_forest = IsolationForest(n_estimators=100, contamination=0.1)
dummy_data = np.random.rand(100, 10)
iso_forest.fit(dummy_data)

print("AI Engine Ready with 8 Attack Detectors!")

class FlowData(BaseModel):
    src_ip: str
    dst_ip: str
    src_port: int
    dst_port: int
    protocol: int
    duration: float
    packet_count: int
    byte_count: int
    tcp_flags: int
    timestamp: Optional[str] = None
    payload: Optional[bytes] = None

@app.get("/")
def health_check():
    return {
        "status": "AI Engine Online",
        "gpu_available": torch.cuda.is_available(),
        "detectors_loaded": 8,
        "detectors": [
            "Lateral Movement (T1021)",
            "DDoS (T1498)",
            "Port Scanning (T1046)",
            "Brute Force (T1110)",
            "Data Exfiltration (T1041)",
            "C2 Behavior (T1071)",
            "Malware Detection",
            "Insider Threat (T1078)"
        ]
    }

def preprocess(flow: FlowData):
    """Convert flow to feature vector"""
    src_idx = hash(flow.src_ip) % 1000
    dst_idx = hash(flow.dst_ip) % 1000
    
    features = np.array([
        src_idx, dst_idx,
        flow.src_port, flow.dst_port, flow.protocol,
        flow.duration, flow.packet_count, flow.byte_count,
        flow.tcp_flags, 0
    ], dtype=np.float32)
    
    features = (features - features.mean()) / (features.std() + 1e-9)
    return torch.FloatTensor(features).unsqueeze(0).to(device), src_idx, dst_idx, features

# Import Threat Intel
from threat_intel import intel_provider

@app.post("/api/analyze")
async def analyze_flow(flow: FlowData):
    """
    Comprehensive attack detection with all 8 detectors + Threat Intel.
    Returns incident data if any attack detected.
    """
    try:
        # Prepare flow data
        flow_dict = flow.dict()
        if flow.timestamp:
            flow_dict['timestamp'] = datetime.fromisoformat(flow.timestamp)
        else:
            flow_dict['timestamp'] = datetime.now()
        
        detections = []

        # 0. Pre-Check: Threat Intelligence
        src_reputation = intel_provider.check_ip(flow.src_ip)
        if src_reputation.get('reputation') == 'Bad':
             detections.append({
                 "attack_type": "Known Malicious IP",
                 "severity": "Critical",
                 "description": f"Source IP {flow.src_ip} flagged by Threat Intel",
                 "confidence": 1.0,
                 "details": src_reputation
             })

        # Run all detectors

        
        # 1. Lateral Movement
        lm_result = lateral_movement_detector.analyze(flow_dict)
        if lm_result:
            detections.append(lm_result)
        
        # 2. DDoS
        ddos_result = ddos_detector.analyze(flow_dict)
        if ddos_result:
            detections.append(ddos_result)
        
        # 3. Port Scanning
        port_scan_result = port_scan_detector.analyze(flow_dict)
        if port_scan_result:
            detections.append(port_scan_result)
        
        # 4. Brute Force
        brute_force_result = brute_force_detector.analyze(flow_dict)
        if brute_force_result:
            detections.append(brute_force_result)
        
        # 5. Data Exfiltration
        exfil_result = exfiltration_detector.analyze(flow_dict)
        if exfil_result:
            detections.append(exfil_result)
        
        # 6. C2 Behavior
        c2_result = c2_detector.analyze(flow_dict)
        if c2_result:
            detections.append(c2_result)
        
        # 7. Malware
        malware_result = malware_detector.analyze(flow_dict)
        if malware_result:
            detections.append(malware_result)
        
        # 8. Insider Threat
        insider_result = insider_threat_detector.analyze(flow_dict)
        if insider_result:
            detections.append(insider_result)
        
        # If any detection, create/update incident
        incidents = []
        if detections:
            for detection in detections:
                incident = incident_correlator.correlate_alert(detection)
                incidents.append(incident)
        
        # Return results
        if incidents:
            # Return highest severity incident
            incidents.sort(key=lambda x: ['Low', 'Medium', 'High', 'Critical'].index(x['severity']), reverse=True)
            primary_incident = incidents[0]
            
            return {
                "detected": True,
                "incident": primary_incident,
                "all_detections": detections,
                "detection_count": len(detections)
            }
        else:
            return {
                "detected": False,
                "is_anomaly": False,
                "confidence": 1.0,
                "attack_type": "Normal",
                "severity": "Low"
            }
    
    except Exception as e:
        print(f"Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/incidents/active")
async def get_active_incidents():
    """Get all currently active incidents"""
    try:
        incidents = incident_correlator.get_active_incidents()
        return {
            "incidents": incidents,
            "count": len(incidents)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/incidents/{incident_id}/contain")
async def contain_incident(incident_id: str):
    """Mark incident as contained after mitigation"""
    try:
        success = incident_correlator.mark_incident_contained(incident_id)
        if success:
            return {"status": "success", "message": f"Incident {incident_id} marked as contained"}
        else:
            raise HTTPException(status_code=404, detail="Incident not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Backward compatibility endpoint
@app.post("/api/analyze-legacy")
async def analyze_flow_legacy(flow: FlowData):
    """Legacy endpoint for backward compatibility"""
    try:
        tensor_feat, src_idx, dst_idx, numpy_feat = preprocess(flow)
        
        with torch.no_grad():
            reconstruction = autoencoder(tensor_feat)
            loss = torch.mean((tensor_feat - reconstruction) ** 2).item()
        
        is_anomaly = loss > 0.5
        
        adj = torch.eye(1000).to(device)
        with torch.no_grad():
            lm_prob = gnn.predict_edge(src_idx, dst_idx, adj).item()
        
        action_idx = rl_agent.select_action(numpy_feat)
        action_name = rl_agent.get_action_name(action_idx)
        
        explanation = xai.explain(numpy_feat, None)
        
        confidence = 1.0 - loss if not is_anomaly else 0.5 + (loss * 0.5)
        severity = "Low"
        attack_type = "Normal"
        
        if is_anomaly or lm_prob > 0.7:
            severity = "High" if lm_prob > 0.8 else "Medium"
            attack_type = "Lateral Movement" if lm_prob > 0.7 else "Anomaly"
        
        return {
            "is_anomaly": is_anomaly,
            "confidence": round(confidence, 2),
            "attack_type": attack_type,
            "severity": severity,
            "action_recommendation": action_name,
            "explanation": explanation,
            "metrics": {
                "reconstruction_error": round(loss, 4),
                "lateral_movement_prob": round(lm_prob, 4)
            }
        }
    except Exception as e:
        print(f"Legacy Analysis Error: {e}")
        return {
            "is_anomaly": False,
            "confidence": 0.0,
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
