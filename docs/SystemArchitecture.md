# AegisAI XDR - System Architecture

## Overview
AegisAI XDR is a real-time, AI-driven Extended Detection and Response (XDR) platform. It integrates network sensing, advanced machine learning, and 3D visualization to detect and mitigate cyber threats.

## Components

### 1. Network Sensor Service (Python)
- **Role**: Packet capture and feature extraction.
- **Tech**: Scapy, Pandas.
- **Data Flow**: Captures raw packets -> Extracts Flows -> Sends to AI/Backend.

### 2. AI / ML Engine (Python + FastAPI)
- **Role**: Threat detection and Explainable AI.
- **Tech**: PyTorch, Autoencoders, SHAP, FastAPI.
- **Data Flow**: Receives Flows -> Inference -> Returns Alert/Safe status.

### 3. Backend Orchestrator (Node.js)
- **Role**: System control, Alert routing, WebSocket management.
- **Tech**: Express, MongoDB, WebSocket (ws).
- **Data Flow**: Aggregates Alerts -> Broadcasts to Frontend; Stores logs in MongoDB.

### 4. 3D Frontend (React + Three.js)
- **Role**: Interactive SOC visualization.
- **Tech**: React Three Fiber, Tailwind CSS, Drei.
- **Data Flow**: Connects via WebSocket -> Renders 3D Globe/Topology based on live traffic.

## Architectual Decisions
- **No Docker**: All services run natively for maximum performance and direct hardware access (Localhost).
- **WebSockets**: Chosen for sub-millisecond real-time updates of 3D elements.
- **Autoencoder**: Selected for Zero-Day detection (trained on normal baseline).

## Security
- **JWT Auth**: Full RBAC implementation.
- **Environment Variables**: All secrets separated from code.
