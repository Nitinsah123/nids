import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, AlertTriangle, CheckCircle } from 'lucide-react';
import axios from 'axios';

const AlertHistory = () => {
    const [alerts, setAlerts] = useState([]);
    const [search, setSearch] = useState('');
    const [severityFilter, setSeverityFilter] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        fetchAlerts();
    }, [search, severityFilter, page]);

    const fetchAlerts = () => {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: '20'
        });
        if (search) params.append('search', search);
        if (severityFilter) params.append('severity', severityFilter);

        axios.get(`http://localhost:5000/api/alerts-history?${params}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
        .then(res => {
            setAlerts(res.data.alerts || []);
            setTotal(res.data.total || 0);
        })
        .catch(() => {
            // Mock data for demo
            setAlerts([
                {
                    id: 1,
                    attack_type: 'SQL Injection',
                    source_ip: '192.168.1.105',
                    severity: 'High',
                    timestamp: new Date().toISOString(),
                    acknowledged: false
                },
                {
                    id: 2,
                    attack_type: 'Port Scan',
                    source_ip: '10.0.0.45',
                    severity: 'Medium',
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    acknowledged: true
                }
            ]);
        });
    };

    const acknowledgeAlert = (id) => {
        axios.patch(`http://localhost:5000/api/alerts-history/${id}/acknowledge`, {}, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
        .then(() => fetchAlerts());
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Alert History
                </h1>
                <p className="text-gray-400 text-lg mb-12">Search and manage security alerts</p>

                {/* Search & Filters */}
                <div className="flex gap-4 mb-8">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by IP, attack type..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500 outline-none"
                        />
                    </div>
                    <select
                        value={severityFilter}
                        onChange={(e) => setSeverityFilter(e.target.value)}
                        className="px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white outline-none cursor-pointer"
                    >
                        <option value="">All Severities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>

                {/* Alerts Table */}
                <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-white/5 border-b border-white/10">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Time</th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Attack Type</th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Source IP</th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Severity</th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Status</th>
                                <th className="px-6 py-4 text-left text-sm font-bold text-gray-400">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alerts.map(alert => (
                                <tr key={alert.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-300">
                                        {new Date(alert.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-white">{alert.attack_type}</td>
                                    <td className="px-6 py-4 text-sm font-mono text-cyan-400">{alert.source_ip}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                            alert.severity === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500' :
                                            alert.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500' :
                                            'bg-blue-500/20 text-blue-400 border border-blue-500'
                                        }`}>
                                            {alert.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {alert.acknowledged ? (
                                            <span className="flex items-center gap-2 text-green-400 text-sm">
                                                <CheckCircle size={16} />
                                                Acknowledged
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2 text-yellow-400 text-sm">
                                                <AlertTriangle size={16} />
                                                Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {!alert.acknowledged && (
                                            <button
                                                onClick={() => acknowledgeAlert(alert.id)}
                                                className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 rounded text-xs transition-colors"
                                            >
                                                Acknowledge
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center mt-6">
                    <p className="text-gray-400 text-sm">Total: {total} alerts</p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 bg-black/40 border border-white/10 rounded-lg disabled:opacity-50 hover:bg-white/5 transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            className="px-4 py-2 bg-black/40 border border-white/10 rounded-lg hover:bg-white/5 transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AlertHistory;
