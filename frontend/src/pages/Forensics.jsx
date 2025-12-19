import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Download, Search } from 'lucide-react';

const Forensics = () => {
    const [investigations, setInvestigations] = useState([]);
    const [selectedInvestigation, setSelectedInvestigation] = useState(null);

    useEffect(() => {
        axios.get('http://localhost:5000/api/forensics/investigations')
            .then(res => setInvestigations(res.data))
            .catch(() => {
                // Mock data
                setInvestigations([
                    {
                        id: 'INV-001',
                        attackType: 'SQL Injection',
                        sourceIP: '192.168.1.105',
                        createdAt: new Date().toISOString(),
                        status: 'active',
                        timeline: [
                            { time: '14:32:01', event: 'Recon probe detected', mitreId: 'T1595' },
                            { time: '14:32:45', event: 'SQL injection attempt', mitreId: 'T1190' },
                            { time: '14:33:12', event: 'Data exfiltration', mitreId: 'T1048' }
                        ]
                    }
                ]);
            });
    }, []);

    const exportInvestigation = (id) => {
        axios.get(`http://localhost:5000/api/forensics/investigations/${id}/export`, { responseType: 'blob' })
            .then(res => {
                const url = window.URL.createObjectURL(new Blob([res.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `investigation-${id}.json`);
                document.body.appendChild(link);
                link.click();
            });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Forensics & Investigation
                </h1>
                <p className="text-gray-400 text-lg mb-12">Attack timeline reconstruction and evidence analysis</p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Investigations List */}
                    <div className="lg:col-span-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                        <h2 className="text-xl font-bold mb-4">Active Investigations</h2>
                        <div className="space-y-3">
                            {investigations.map(inv => (
                                <motion.div
                                    key={inv.id}
                                    whileHover={{ scale: 1.02 }}
                                    onClick={() => setSelectedInvestigation(inv)}
                                    className={`p-4 rounded-lg cursor-pointer transition-all ${
                                        selectedInvestigation?.id === inv.id
                                            ? 'bg-cyan-900/30 border border-cyan-500'
                                            : 'bg-white/5 border border-white/10 hover:border-white/20'
                                    }`}
                                >
                                    <p className="font-mono text-cyan-400 text-sm">{inv.id}</p>
                                    <p className="font-bold mt-1">{inv.attackType}</p>
                                    <p className="text-xs text-gray-400 mt-1">{inv.sourceIP}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Investigation Details */}
                    <div className="lg:col-span-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                        {selectedInvestigation ? (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold">{selectedInvestigation.attackType}</h2>
                                    <button
                                        onClick={() => exportInvestigation(selectedInvestigation.id)}
                                        className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors"
                                    >
                                        <Download size={16} />
                                        Export
                                    </button>
                                </div>

                                <div className="mb-6">
                                    <p className="text-gray-400 text-sm">Source IP</p>
                                    <p className="text-xl font-mono text-white">{selectedInvestigation.sourceIP}</p>
                                </div>

                                <h3 className="text-xl font-bold mb-4">Attack Timeline</h3>
                                <div className="space-y-4">
                                    {selectedInvestigation.timeline?.map((event, i) => (
                                        <div key={i} className="flex gap-4 items-start">
                                            <div className="w-20 text-cyan-400 font-mono text-sm">{event.time}</div>
                                            <div className="flex-1 bg-white/5 border border-white/10 rounded-lg p-3">
                                                <p className="font-bold text-white">{event.event}</p>
                                                {event.mitreId && (
                                                    <p className="text-xs text-gray-400 mt-1">MITRE: {event.mitreId}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="h-full flex flex-col justify-center items-center text-gray-600">
                                <Search size={64} className="mb-4 opacity-20" />
                                <p>Select an investigation to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Forensics;
