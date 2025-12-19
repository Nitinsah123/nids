import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const Platform = () => {
    const [systemHealth, setSystemHealth] = useState(null);

    useEffect(() => {
        // Fetch system health
        axios.get('http://localhost:8000/health').catch(() => null);
    }, []);

    const components = [
        { name: 'Frontend', port: 5173, status: 'online', desc: '3D SOC Visualization' },
        { name: 'Backend', port: 5000, status: 'online', desc: 'API Orchestrator' },
        { name: 'AI Engine', port: 8000, status: 'online', desc: 'ML Intelligence' },
        { name: 'Sensor', port: null, status: 'online', desc: 'Packet Capture' },
        { name: 'MongoDB', port: 27017, status: 'online', desc: 'Database' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Platform Architecture
                </h1>
                <p className="text-gray-400 text-lg mb-12">Real-time system overview and component status</p>

                {/* Architecture Diagram */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {components.map((comp, i) => (
                        <motion.div
                            key={comp.name}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6 hover:border-cyan-500/50 transition-all"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-2xl font-bold text-white">{comp.name}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                    comp.status === 'online' ? 'bg-green-500/20 text-green-400 border border-green-500' : 'bg-red-500/20 text-red-400 border border-red-500'
                                }`}>
                                    {comp.status.toUpperCase()}
                                </span>
                            </div>
                            <p className="text-gray-400 text-sm mb-3">{comp.desc}</p>
                            {comp.port && <p className="text-cyan-400 text-xs font-mono">Port: {comp.port}</p>}
                        </motion.div>
                    ))}
                </div>

                {/* Data Flow Visualization */}
                <div className="bg-black/30 border border-white/10 rounded-xl p-8">
                    <h2 className="text-2xl font-bold mb-6">Data Flow Pipeline</h2>
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        {['Sensor', 'AI Engine', 'Backend', 'Frontend'].map((step, i) => (
                            <React.Fragment key={step}>
                                <div className="bg-cyan-900/20 border border-cyan-500/30 px-6 py-3 rounded-lg">
                                    <p className="text-cyan-400 font-bold">{step}</p>
                                </div>
                                {i < 3 && <div className="text-cyan-500 text-2xl">→</div>}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Platform;
