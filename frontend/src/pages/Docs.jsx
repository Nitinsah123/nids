import React from 'react';
import { motion } from 'framer-motion';
import { Book, Code, Server, Shield } from 'lucide-react';

const Docs = () => {
    const sections = [
        {
            title: 'Getting Started',
            icon: <Book />,
            content: `AegisAI XDR is a real-time cyber defense platform. To run the system, start all 4 services:
            
1. Backend: cd backend && node server.js
2. AI Engine: cd ai-engine && uvicorn api:app --reload
3. Frontend: cd frontend && npm run dev
4. Sensor: cd sensor-service && python main.py`
        },
        {
            title: 'API Documentation',
            icon: <Code />,
            content: `Main API endpoints:

POST /api/auth/register - Register new user
POST /api/auth/login - Login user
GET /api/analytics/metrics - Get system metrics
GET /api/forensics/investigations - List investigations
GET /api/users - List all users (Admin only)`
        },
        {
            title: 'Architecture',
            icon: <Server />,
            content: `System components:

Frontend (Port 5173): React + Three.js
Backend (Port 5000): Node.js + Express
AI Engine (Port 8000): Python + FastAPI
Sensor: Scapy packet capture
Database: MongoDB (Port 27017)`
        },
        {
            title: 'Security',
            icon: <Shield />,
            content: `Security features:

- JWT-based authentication
- Role-based access control (Admin/Analyst/Viewer)
- Real-time attack prevention
- IP blocking via Windows Firewall
- Encrypted password storage
- Audit logging`
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Documentation
                </h1>
                <p className="text-gray-400 text-lg mb-12">System guide, API reference, and setup instructions</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {sections.map((section, i) => (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="text-cyan-400">
                                    {section.icon}
                                </div>
                                <h2 className="text-2xl font-bold">{section.title}</h2>
                            </div>
                            <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                                {section.content}
                            </pre>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-12 bg-cyan-900/10 border border-cyan-500/30 rounded-xl p-8">
                    <h2 className="text-2xl font-bold mb-4 text-cyan-400">VS Code Quick Start</h2>
                    <p className="text-gray-300 mb-4">Press <kbd className="px-2 py-1 bg-white/10 rounded font-mono text-sm">Ctrl+Shift+P</kbd> → <code className="text-cyan-400">Tasks: Run Task</code> → <strong>Start AegisAI System</strong></p>
                    <p className="text-gray-400 text-sm">This will launch all 4 services in split terminals simultaneously.</p>
                </div>
            </motion.div>
        </div>
    );
};

export default Docs;
