# AegisAI XDR Platform

## Overview
AegisAI XDR is a real-time, AI-driven Extended Detection and Response platform featuring a cinematic 3D SOC interface.

## System Components
1.  **Frontend**: React + Three.js (Port 5173)
2.  **Backend**: Node.js + Express (Port 5000)
3.  **AI Engine**: Python + FastAPI (Port 8000)
4.  **Sensor**: Python + Scapy (Network Interface)

## How to Run in VS Code

### Option 1: One-Click Run (Recommended)
1.  Open this folder in VS Code.
2.  Press `Ctrl+Shift+P` and type `Tasks: Run Task`.
3.  Select **"Start AegisAI System"**.
    *   This will open split terminals and start all services automatically.

### Option 2: Manual Startup
Open 4 separate terminals and run:

**1. MongoDB (Must be running in background)**
Ensure your local MongoDB instance is active.

**2. Backend Orchestrator**
```bash
cd backend
npm install
node server.js
```

**3. AI Engine**
```bash
cd ai-engine
pip install -r requirements.txt
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

**4. Frontend**
```bash
cd frontend
npm install
npm run dev
```

**5. Network Sensor**
```bash
cd sensor-service
pip install -r requirements.txt
python main.py
```

## Access
*   **Dashboard**: [http://localhost:5173](http://localhost:5173)
*   **API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
