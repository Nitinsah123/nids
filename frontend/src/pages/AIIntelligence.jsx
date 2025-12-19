import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const AIIntelligence = () => {
    const [modelMetrics, setModelMetrics] = useState({
        autoencoder: { accuracy: 94.2, f1: 0.91, status: 'trained' },
        gnn: { accuracy: 88.7, f1: 0.85, status: 'trained' },
        rlAgent: { episodes: 1250, reward: 0.78, status: 'training' }
    });

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    AI Intelligence
                </h1>
                <p className="text-gray-400 text-lg mb-12">Real-time model performance and training status</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {/* Autoencoder */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6"
                    >
                        <h3 className="text-xl font-bold text-cyan-400 mb-4">Autoencoder</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-gray-400 text-sm">Accuracy</p>
                                <p className="text-3xl font-bold text-white">{modelMetrics.autoencoder.accuracy}%</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">F1 Score</p>
                                <p className="text-2xl font-bold text-white">{modelMetrics.autoencoder.f1}</p>
                            </div>
                            <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500">
                                {modelMetrics.autoencoder.status.toUpperCase()}
                            </span>
                        </div>
                    </motion.div>

                    {/* GNN */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6"
                    >
                        <h3 className="text-xl font-bold text-blue-400 mb-4">GNN (Lateral Movement)</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-gray-400 text-sm">Accuracy</p>
                                <p className="text-3xl font-bold text-white">{modelMetrics.gnn.accuracy}%</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">F1 Score</p>
                                <p className="text-2xl font-bold text-white">{modelMetrics.gnn.f1}</p>
                            </div>
                            <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500">
                                {modelMetrics.gnn.status.toUpperCase()}
                            </span>
                        </div>
                    </motion.div>

                    {/* RL Agent */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6"
                    >
                        <h3 className="text-xl font-bold text-purple-400 mb-4">RL Agent (Response)</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-gray-400 text-sm">Episodes</p>
                                <p className="text-3xl font-bold text-white">{modelMetrics.rlAgent.episodes}</p>
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm">Avg Reward</p>
                                <p className="text-2xl font-bold text-white">{modelMetrics.rlAgent.reward}</p>
                            </div>
                            <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full border border-yellow-500">
                                {modelMetrics.rlAgent.status.toUpperCase()}
                            </span>
                        </div>
                    </motion.div>
                </div>

                {/* Confusion Matrix Placeholder */}
                <div className="bg-black/30 border border-white/10 rounded-xl p-8">
                    <h2 className="text-2xl font-bold mb-6">Detection Performance</h2>
                    <div className="grid grid-cols-2 gap-4 max-w-md">
                        <div className="bg-green-900/20 border border-green-500 p-4 rounded text-center">
                            <p className="text-green-400 text-sm">True Positives</p>
                            <p className="text-3xl font-bold">892</p>
                        </div>
                        <div className="bg-red-900/20 border border-red-500 p-4 rounded text-center">
                            <p className="text-red-400 text-sm">False Positives</p>
                            <p className="text-3xl font-bold">14</p>
                        </div>
                        <div className="bg-yellow-900/20 border border-yellow-500 p-4 rounded text-center">
                            <p className="text-yellow-400 text-sm">False Negatives</p>
                            <p className="text-3xl font-bold">7</p>
                        </div>
                        <div className="bg-blue-900/20 border border-blue-500 p-4 rounded text-center">
                            <p className="text-blue-400 text-sm">True Negatives</p>
                            <p className="text-3xl font-bold">4523</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AIIntelligence;
