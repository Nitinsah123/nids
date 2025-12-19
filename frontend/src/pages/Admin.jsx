import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Shield, Eye, Edit, X } from 'lucide-react';
import axios from 'axios';

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [blockedIPs, setBlockedIPs] = useState([]);
    const [showAddUserModal, setShowAddUserModal] = useState(false);
    const [newUser, setNewUser] = useState({
        username: '',
        email: '',
        password: '',
        role: 'viewer'
    });

    useEffect(() => {
        fetchUsers();
        fetchBlockedIPs();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setUsers(response.data);
        } catch (error) {
            // Mock data for demo
            setUsers([
                { _id: '1', username: 'admin', email: 'admin@aegis.ai', role: 'admin', active: true },
                { _id: '2', username: 'analyst1', email: 'analyst@aegis.ai', role: 'analyst', active: true }
            ]);
        }
    };

    const fetchBlockedIPs = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/blocked-ips');
            setBlockedIPs(response.data);
        } catch (error) {
            // Mock data
            setBlockedIPs([
                { ip: '192.168.1.105', timestamp: new Date().toISOString(), reason: 'SQL Injection attempt' },
                { ip: '10.0.8.45', timestamp: new Date(Date.now() - 3600000).toISOString(), reason: 'Port scanning detected' },
                { ip: '172.16.0.23', timestamp: new Date(Date.now() - 7200000).toISOString(), reason: 'Brute force attack' },
                { ip: '203.0.113.50', timestamp: new Date(Date.now() - 10800000).toISOString(), reason: 'Lateral movement detected' }
            ]);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/users', newUser, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setShowAddUserModal(false);
            setNewUser({ username: '', email: '', password: '', role: 'viewer' });
            fetchUsers();
        } catch (error) {
            // Add to local state for demo
            setUsers([...users, { 
                _id: Date.now().toString(), 
                ...newUser, 
                active: true 
            }]);
            setShowAddUserModal(false);
            setNewUser({ username: '', email: '', password: '', role: 'viewer' });
        }
    };

    const handleDeleteUser = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/users/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            fetchUsers();
        } catch (error) {
            setUsers(users.filter(u => u._id !== id));
        }
    };

    const handleUnblockIP = async (ip) => {
        try {
            await axios.post('http://localhost:5000/api/unblock-ip', { ip });
            fetchBlockedIPs();
        } catch (error) {
            setBlockedIPs(blockedIPs.filter(item => item.ip !== ip));
        }
    };

    const getRoleIcon = (role) => {
        switch(role) {
            case 'admin': return <Shield size={16} className="text-red-400" />;
            case 'analyst': return <Eye size={16} className="text-blue-400" />;
            default: return <Eye size={16} className="text-gray-400" />;
        }
    };

    const getRoleBadgeColor = (role) => {
        switch(role) {
            case 'admin': return 'bg-red-500/20 text-red-400 border-red-500';
            case 'analyst': return 'bg-blue-500/20 text-blue-400 border-blue-500';
            default: return 'bg-gray-500/20 text-gray-400 border-gray-500';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#020205] to-[#050510] text-white p-8 pt-24">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                    Admin Panel
                </h1>
                <p className="text-gray-400 text-lg mb-12">User management and system configuration</p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Users Section */}
                    <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-white">Users</h2>
                            <button
                                onClick={() => setShowAddUserModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors"
                            >
                                <UserPlus size={18} />
                                <span>Add User</span>
                            </button>
                        </div>

                        <div className="space-y-3">
                            {users.map((user) => (
                                <motion.div
                                    key={user._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="p-4 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-colors"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                {getRoleIcon(user.role)}
                                                <h3 className="text-lg font-bold text-white">{user.username}</h3>
                                            </div>
                                            <p className="text-sm text-gray-400">{user.email}</p>
                                            <div className="mt-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase ${getRoleBadgeColor(user.role)}`}>
                                                    {user.role}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteUser(user._id)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group"
                                            disabled={user.role === 'admin'}
                                        >
                                            <Trash2 size={18} className="text-gray-400 group-hover:text-red-400 transition-colors" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    {/* Blocked IPs Section */}
                    <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-white">Blocked IPs</h2>
                            <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-bold">
                                {blockedIPs.length} Total
                            </span>
                        </div>

                        <div 
                            className="space-y-3 max-h-[600px] overflow-y-scroll pr-2"
                            style={{
                                scrollbarWidth: 'thin',
                                scrollbarColor: '#00ccff #1a1a1a'
                            }}
                        >
                            {blockedIPs.map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="p-4 bg-red-900/10 hover:bg-red-900/20 rounded-lg border border-red-500/30 transition-colors"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                                <h3 className="text-lg font-mono font-bold text-white">{item.ip}</h3>
                                            </div>
                                            <p className="text-sm text-gray-400 mb-1">{item.reason}</p>
                                            <p className="text-xs text-gray-600">
                                                Blocked: {new Date(item.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleUnblockIP(item.ip)}
                                            className="p-2 hover:bg-green-500/20 rounded-lg transition-colors group"
                                        >
                                            <X size={18} className="text-gray-400 group-hover:text-green-400 transition-colors" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Add User Modal */}
            <AnimatePresence>
                {showAddUserModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowAddUserModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0a0a0f] border border-cyan-500/30 rounded-xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(0,255,255,0.3)]"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-cyan-400">Add New User</h2>
                                <button
                                    onClick={() => setShowAddUserModal(false)}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                >
                                    <X size={24} className="text-gray-400" />
                                </button>
                            </div>

                            <form onSubmit={handleAddUser} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-400 mb-2">Username</label>
                                    <input
                                        type="text"
                                        required
                                        value={newUser.username}
                                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                        className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500 outline-none transition-colors"
                                        placeholder="Enter username"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-400 mb-2">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500 outline-none transition-colors"
                                        placeholder="user@aegis.ai"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-400 mb-2">Password</label>
                                    <input
                                        type="password"
                                        required
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500 outline-none transition-colors"
                                        placeholder="Enter password"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-400 mb-2">Role</label>
                                    <select
                                        value={newUser.role}
                                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                        className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-white focus:border-cyan-500 outline-none transition-colors cursor-pointer"
                                    >
                                        <option value="viewer">Viewer</option>
                                        <option value="analyst">Analyst</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddUserModal(false)}
                                        className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg font-bold transition-colors"
                                    >
                                        Create User
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Admin;
