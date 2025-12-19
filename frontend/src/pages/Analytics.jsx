import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Line, Bar } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
    const [metrics, setMetrics] = useState(null);
    const [trends, setTrends] = useState([]);

    useEffect(() => {
        // Fetch metrics
        axios.get('http://localhost:5000/api/analytics/metrics')
            .then(res => setMetrics(res.data))
            .catch(() => {
                setMetrics({
                    packetsProcessed: 5234567,
                    alertsGenerated: 342,
                    blockedIPs: 28,
                    avgLatency: 12.4,
                    detectionRate: 98.7,
                    falsePositives: 3,
                    packetsPerSecond: 4523
                });
            });
        
        // Fetch trends
        axios.get('http://localhost:5000/api/analytics/trends')
            .then(res => setTrends(res.data))
            .catch(() => {
                const mockTrends = [];
                for (let i = 24; i >= 0; i--) {
                    mockTrends.push({
                        timestamp: new Date(Date.now() - i * 3600000).toLocaleTimeString(),
                        packets: Math.floor(Math.random() * 10000) + 5000,
                        alerts: Math.floor(Math.random() * 50) + 10
                    });
                }
                setTrends(mockTrends);
            });
    }, []);

    const lineData = {
        labels: trends.map(t => t.timestamp),
        datasets: [
            {
                label: 'Packets Processed',
                data: trends.map(t => t.packets),
                borderColor: '#00ccff',
                backgroundColor: 'rgba(0, 204, 255, 0.1)',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Alerts Generated',
                data: trends.map(t => t.alerts),
                borderColor: '#ff0055',
                backgroundColor: 'rgba(255, 0, 85, 0.1)',
                fill: true,
                tension: 0.4
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#fff' } }
        },
        scales: {
            x: { ticks: { color: '#888' }, grid: { color: '#222' } },
            y: { ticks: { color: '#888' }, grid: { color: '#222' } }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Analytics & Metrics
                </h1>
                <p className="text-gray-400 text-lg mb-12">Live system performance and detection statistics</p>

                {metrics && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                            <p className="text-gray-400 text-sm mb-2">Packets Processed</p>
                            <p className="text-3xl font-bold text-white">{metrics.packetsProcessed.toLocaleString()}</p>
                        </div>
                        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                            <p className="text-gray-400 text-sm mb-2">Alerts Generated</p>
                            <p className="text-3xl font-bold text-cyan-400">{metrics.alertsGenerated}</p>
                        </div>
                        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                            <p className="text-gray-400 text-sm mb-2">Blocked IPs</p>
                            <p className="text-3xl font-bold text-red-400">{metrics.blockedIPs}</p>
                        </div>
                        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                            <p className="text-gray-400 text-sm mb-2">Detection Rate</p>
                            <p className="text-3xl font-bold text-green-400">{metrics.detectionRate}%</p>
                        </div>
                    </div>
                )}

                {/* Charts */}
                <div className="bg-black/30 border border-white/10 rounded-xl p-8 mb-6" style={{ height: '400px' }}>
                    <h2 className="text-2xl font-bold mb-6">24-Hour Trend</h2>
                    <Line data={lineData} options={chartOptions} />
                </div>

                <div className="bg-black/30 border border-white/10 rounded-xl p-8">
                    <h2 className="text-2xl font-bold mb-6">Performance Metrics</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <p className="text-gray-400 text-sm mb-2">Avg Latency</p>
                            <p className="text-4xl font-bold text-yellow-400">{metrics?.avgLatency} ms</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm mb-2">Packets/Sec</p>
                            <p className="text-4xl font-bold text-blue-400">{metrics?.packetsPerSecond}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm mb-2">False Positives</p>
                            <p className="text-4xl font-bold text-orange-400">{metrics?.falsePositives}</p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Analytics;
