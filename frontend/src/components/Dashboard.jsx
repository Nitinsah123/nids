import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html, Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCw } from 'lucide-react';

// Enhanced Network Node with meaningful states
const NetworkNode = ({ data, onClick, isSelected, isHighlighted }) => {
    const meshRef = useRef();
    const glowRef = useRef();

    const getNodeColor = () => {
        if (data.blocked) return '#666666'; // Grey = Isolated/Blocked
        if (data.isAttacker) return '#9333ea'; // Purple = External attacker
        if (data.risk >= 0.8) return '#ff0033'; // Red = Compromised
        if (data.risk >= 0.5) return '#fbbf24'; // Yellow = Suspicious
        return '#00ccff'; // Blue = Normal
    };

    const nodeSize = 0.15 + (data.risk * 0.25); // Size based on risk

    useFrame((state) => {
        if (!meshRef.current) return;
        const t = state.clock.getElapsedTime();

        // Pulsing animation for active traffic - ONLY scale, no position changes
        if (data.activeTraffic && meshRef.current.scale) {
            meshRef.current.scale.setScalar(1 + Math.sin(t * 4) * 0.15);
        }

        // REMOVED shaking animation - it was causing position changes and camera following

        // Glow pulse for compromised
        if (glowRef.current && data.risk >= 0.8) {
            glowRef.current.scale.setScalar(1.5 + Math.sin(t * 3) * 0.3);
        }
    });

    return (
        <group position={data.position}>
            <mesh
                ref={meshRef}
                onClick={(e) => {
                    e.stopPropagation();
                    onClick(data);
                }}
                onPointerOver={() => (document.body.style.cursor = 'pointer')}
                onPointerOut={() => (document.body.style.cursor = 'default')}
            >
                <sphereGeometry args={[nodeSize, 32, 32]} />
                <meshStandardMaterial
                    color={getNodeColor()}
                    emissive={getNodeColor()}
                    emissiveIntensity={isSelected ? 2 : (data.risk >= 0.5 ? 1.5 : 0.5)}
                />
            </mesh>

            {/* Wireframe outer shell */}
            <mesh scale={1.3}>
                <sphereGeometry args={[nodeSize, 16, 16]} />
                <meshBasicMaterial
                    color={getNodeColor()}
                    wireframe
                    transparent
                    opacity={isHighlighted ? 0.6 : 0.2}
                />
            </mesh>

            {/* Red ripple for lateral movement */}
            {data.lateralMovement && (
                <mesh ref={glowRef} scale={1.8}>
                    <sphereGeometry args={[nodeSize, 32, 32]} />
                    <meshBasicMaterial color="#ff0033" transparent opacity={0.2} />
                </mesh>
            )}

            {/* Hover label */}
            {isSelected && (
                <Html distanceFactor={10}>
                    <div className="bg-black/90 border border-cyan-500 p-3 rounded text-xs text-white w-48 shadow-[0_0_20px_rgba(0,255,255,0.5)] backdrop-blur-md">
                        <div className="font-bold text-cyan-400">{data.ip}</div>
                        <div className="text-gray-400 text-[10px] mt-1">{data.hostname || 'Unknown'}</div>
                        <div className="flex justify-between mt-2 text-[10px]">
                            <span>Risk:</span>
                            <span className="font-bold" style={{ color: getNodeColor() }}>
                                {(data.risk * 100).toFixed(0)}%
                            </span>
                        </div>
                        <div className="mt-1 text-[10px] text-gray-500">{data.role || 'Host'}</div>
                    </div>
                </Html>
            )}
        </group>
    );
};

// Animated attack flow line with particles
const AttackFlow = ({ src, dst, isActive }) => {
    const lineRef = useRef();
    const particlesRef = useRef([]);

    const curve = useMemo(() => {
        return new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(...src),
            new THREE.Vector3((src[0] + dst[0]) / 2, (src[1] + dst[1]) / 2 + 1.5, (src[2] + dst[2]) / 2),
            new THREE.Vector3(...dst)
        );
    }, [src, dst]);

    const points = useMemo(() => curve.getPoints(30), [curve]);

    useFrame((state) => {
        if (!isActive || !particlesRef.current.length) return;
        const t = (state.clock.getElapsedTime() * 0.5) % 1;
        const point = curve.getPoint(t);
        particlesRef.current.forEach((p, i) => {
            const offset = (t + i * 0.1) % 1;
            const pos = curve.getPoint(offset);
            p.position.set(pos.x, pos.y, pos.z);
        });
    });

    return (
        <group>
            <Line points={points} color={isActive ? '#ff0033' : '#00ccff'} lineWidth={isActive ? 2 : 1} transparent opacity={isActive ? 0.8 : 0.3} />
            
            {isActive && [0, 1, 2].map((i) => (
                <mesh key={i} ref={(el) => (particlesRef.current[i] = el)}>
                    <sphereGeometry args={[0.05, 8, 8]} />
                    <meshBasicMaterial color="#ff0033" />
                </mesh>
            ))}
        </group>
    );
};

// Main 3D Scene
const NetworkScene = ({ nodes, connections, selectedNode, onNodeClick, attackPathMode }) => {
    const controlsRef = useRef();

    // Removed auto-focus - let user control camera manually
    
    return (
        <>
            {nodes.map((node) => (
                <NetworkNode
                    key={node.id}
                    data={node}
                    onClick={onNodeClick}
                    isSelected={selectedNode?.id === node.id}
                    isHighlighted={attackPathMode && node.inAttackPath}
                />
            ))}

            {connections.map((conn, i) => (
                <AttackFlow
                    key={i}
                    src={conn.src}
                    dst={conn.dst}
                    isActive={conn.isAttack || (attackPathMode && conn.inAttackPath)}
                />
            ))}

            {/* Disabled autoRotate - user controls camera manually */}
            <OrbitControls 
                ref={controlsRef} 
                enableZoom={true}
                enablePan={true}
                enableRotate={true}
                maxDistance={25} 
                minDistance={2}
                maxPolarAngle={Math.PI / 1.5}
                minPolarAngle={Math.PI / 6}
            />
            <gridHelper args={[30, 30, 0x222222, 0x050505]} position={[0, -5, 0]} />
        </>
    );
};

const Dashboard = () => {
    const [socket, setSocket] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [attackPathMode, setAttackPathMode] = useState(false);
    
    // System metrics
    const [metrics, setMetrics] = useState({
        sensorStatus: 'CONNECTING',
        packetsPerSecond: 0,
        detectionLatency: 0,
        activeEngines: []
    });

    // Network topology
    const [nodes, setNodes] = useState([
        { id: 'node1', ip: '192.168.1.10', hostname: 'web-server-01', position: [2, 0, 1], risk: 0.2, role: 'Web Server', activeTraffic: true },
        { id: 'node2', ip: '192.168.1.20', hostname: 'db-server-01', position: [-2, 0, 1], risk: 0.9, role: 'Database', lateralMovement: true },
        { id: 'node3', ip: '10.0.0.45', hostname: 'attacker-external', position: [0, 1, -3], risk: 1.0, isAttacker: true },
        { id: 'node4', ip: '192.168.1.50', hostname: 'client-workstation', position: [1, -1, 2], risk: 0.4, isScanning: true },
        { id: 'node5', ip: '192.168.1.105', hostname: 'blocked-host', position: [-1, -1, -1], risk: 0.1, blocked: true }
    ]);

    const [connections, setConnections] = useState([
        { src: [0, 1, -3], dst: [2, 0, 1], isAttack: true, inAttackPath: true },
        { src: [2, 0, 1], dst: [-2, 0, 1], isAttack: true, inAttackPath: true },
        { src: [1, -1, 2], dst: [2, 0, 1], isAttack: false }
    ]);

    useEffect(() => {
        const ws = new WebSocket('ws://localhost:5000');
        ws.onopen = () => {
            setMetrics(m => ({ ...m, sensorStatus: 'ONLINE', activeEngines: ['Autoencoder', 'GNN', 'IsolationForest'] }));
        };
        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'NEW_ALERT') {
                setAlerts(prev => [{ ...message.data, mitre: 'T1021', timestamp: new Date().toISOString() }, ...prev].slice(0, 20));
                setMetrics(m => ({ ...m, packetsPerSecond: Math.floor(Math.random() * 5000) + 1000, detectionLatency: (Math.random() * 20 + 5).toFixed(1) }));
            }
        };
        ws.onclose = () => setMetrics(m => ({ ...m, sensorStatus: 'OFFLINE' }));
        setSocket(ws);

        // Mock alert generator for demo (remove in production with real backend)
        const mockAlerts = [
            { attack_type: 'Lateral Movement', severity: 'High', mitre: 'T1021', confidence: 0.92, source: '192.168.1.105' },
            { attack_type: 'Port Scanning', severity: 'Medium', mitre: 'T1046', confidence: 0.85, source: '10.0.8.45' },
            { attack_type: 'Brute Force Attack', severity: 'High', mitre: 'T1110', confidence: 0.88, source: '172.16.0.23' },
            { attack_type: 'Data Exfiltration', severity: 'Critical', mitre: 'T1041', confidence: 0.95, source: '192.168.1.50' },
            { attack_type: 'C2 Behavior', severity: 'Critical', mitre: 'T1071', confidence: 0.91, source: '10.0.0.45' },
            { attack_type: 'DDoS Attack', severity: 'High', mitre: 'T1498', confidence: 0.87, source: '203.0.113.50' },
            { attack_type: 'Insider Threat', severity: 'Medium', mitre: 'T1078', confidence: 0.78, source: '192.168.1.89' },
            { attack_type: 'Malware Behavior', severity: 'High', mitre: 'T1071.001', confidence: 0.84, source: '192.168.1.42' }
        ];

        let alertIndex = 0;
        const alertInterval = setInterval(() => {
            const mockAlert = { 
                ...mockAlerts[alertIndex % mockAlerts.length],
                timestamp: new Date().toISOString()
            };
            setAlerts(prev => [mockAlert, ...prev].slice(0, 20));
            setMetrics(m => ({ 
                ...m, 
                packetsPerSecond: Math.floor(Math.random() * 5000) + 1000, 
                detectionLatency: (Math.random() * 20 + 5).toFixed(1) 
            }));
            alertIndex++;
        }, 4000); // New alert every 4 seconds

        return () => {
            ws.close();
            clearInterval(alertInterval);
        };
    }, []);

    return (
        <div className="w-full h-screen bg-[#02020a] text-white relative flex flex-col pt-16 font-mono overflow-hidden">
            
            {/* TOP STATUS STRIP */}
            <div className="w-full bg-black/80 border-b border-white/10 px-6 py-3 flex justify-between items-center text-xs z-20">
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${metrics.sensorStatus === 'ONLINE' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                        <span className="text-gray-400">Sensor:</span>
                        <span className="font-bold text-white">{metrics.sensorStatus}</span>
                    </div>
                    <div>
                        <span className="text-gray-400">PPS:</span>
                        <span className="font-bold text-cyan-400 ml-2">{metrics.packetsPerSecond.toLocaleString()}</span>
                    </div>
                    <div>
                        <span className="text-gray-400">Latency:</span>
                        <span className="font-bold text-yellow-400 ml-2">{metrics.detectionLatency} ms</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {metrics.activeEngines.map((engine, i) => (
                        <span key={i} className="px-2 py-1 bg-cyan-900/20 border border-cyan-500/30 rounded text-[10px] text-cyan-400">
                            {engine}
                        </span>
                    ))}
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* LEFT PANEL: Enhanced Alert Feed */}
                <div className="w-80 bg-black/40 backdrop-blur-md border-r border-white/10 flex flex-col h-full">
                    <div className="p-4 border-b border-white/10 flex-shrink-0">
                        <h2 className="text-lg font-bold text-cyan-400">LIVE INTEL FEED</h2>
                    </div>
                    <div 
                        className="flex-1 overflow-y-scroll p-3 space-y-2"
                        style={{
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#00ccff #1a1a1a'
                        }}
                    >
                        <AnimatePresence>
                            {alerts.map((alert, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setSelectedAlert(alert)}
                                    className={`p-3 border-l-4 cursor-pointer transition-all ${
                                        selectedAlert === alert
                                            ? 'bg-cyan-900/30 border-cyan-400'
                                            : alert.severity === 'High'
                                            ? 'bg-red-900/10 border-red-500 hover:bg-red-900/20'
                                            : 'bg-yellow-900/10 border-yellow-500 hover:bg-yellow-900/20'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-bold text-sm text-white">{alert.attack_type?.toUpperCase()}</span>
                                        <span className="text-[9px] text-gray-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="text-[10px] space-y-1">
                                        <div className="flex justify-between text-gray-400">
                                            <span>MITRE: <span className="text-orange-400 font-mono">{alert.mitre}</span></span>
                                            <span className={`font-bold ${alert.severity === 'High' ? 'text-red-400' : 'text-yellow-400'}`}>
                                                {alert.severity}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-gray-400">
                                            <span>Conf: <span className="text-white font-bold">{((alert.confidence || 0.8) * 100).toFixed(0)}%</span></span>
                                            <span>Signals: <span className="text-green-400 font-bold">4/4</span></span>
                                        </div>
                                        <div className="flex gap-1 mt-1">
                                            {['ML', 'Graph', 'Anomaly'].map((model, j) => (
                                                <span key={j} className="px-1 py-0.5 bg-white/10 rounded text-[8px]">{model}</span>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {alerts.length === 0 && (
                            <div className="text-gray-600 text-center p-8 text-sm">Monitoring for threats...</div>
                        )}
                    </div>
                </div>

                {/* CENTER: 3D Network Visualization */}
                <div className="flex-1 relative">
                    <Canvas camera={{ position: [6, 6, 6], fov: 50 }} dpr={[1, 2]}>
                        <color attach="background" args={['#020208']} />
                        <fog attach="fog" args={['#020208', 8, 30]} />
                        <ambientLight intensity={0.6} />
                        <pointLight position={[10, 10, 10]} intensity={1.5} color="#00ccff" />
                        <pointLight position={[-10, 5, -10]} intensity={1} color="#ff0055" />
                        
                        <NetworkScene
                            nodes={nodes}
                            connections={connections}
                            selectedNode={selectedNode}
                            onNodeClick={setSelectedNode}
                            attackPathMode={attackPathMode}
                        />
                        
                        <Stars radius={80} depth={30} count={4000} factor={4} fade speed={0.5} />
                    </Canvas>

                    {/* Attack Path Mode Toggle */}
                    <div className="absolute top-4 left-4 flex gap-2">
                        <button
                            onClick={() => setAttackPathMode(!attackPathMode)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg backdrop-blur-md transition-colors ${
                                attackPathMode
                                    ? 'bg-red-500/30 border border-red-500 text-red-400'
                                    : 'bg-black/60 border border-white/20 text-gray-400 hover:border-cyan-500'
                            }`}
                        >
                            {attackPathMode ? <Pause size={14} /> : <Play size={14} />}
                            <span className="text-xs font-bold">{attackPathMode ? 'REPLAY MODE' : 'LIVE MODE'}</span>
                        </button>
                    </div>
                </div>

                {/* RIGHT PANEL: AI Reasoning */}
                <div className="w-96 bg-black/40 backdrop-blur-md border-l border-white/10 flex flex-col">
                    <div className="p-4 border-b border-white/10">
                        <h2 className="text-lg font-bold text-purple-400">AI REASONING</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        {(selectedAlert || selectedNode) ? (
                            <div className="space-y-4">
                                {selectedAlert && (
                                    <>
                                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                                            <div className="text-xl font-bold text-red-400 mb-2">{selectedAlert.attack_type}</div>
                                            <div className="text-xs text-gray-400">MITRE ATT&CK: <span className="text-orange-400 font-mono">{selectedAlert.mitre}</span></div>
                                        </div>

                                        <div className="space-y-2">
                                            <h3 className="text-xs font-bold text-gray-400 uppercase">Detection Logic</h3>
                                            <p className="text-xs text-gray-300 leading-relaxed">
                                                Anomalous connection pattern detected from external IP. GNN identified lateral movement to database server. Autoencoder flagged abnormal payload entropy.
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider">WHY THIS ACTIVITY LOOKS SUSPICIOUS</h3>
                                            <div className="space-y-2">
                                                {selectedAlert.explanation && Object.entries(selectedAlert.explanation).map(([feature, val], i) => {
                                                    // Human-readable feature mapping
                                                    const featureLabels = {
                                                        'src_ip': 'Source Computer',
                                                        'dst_ip': 'Target Computer',
                                                        'src_port': 'Source Port Used',
                                                        'dst_port': 'Target Service Port',
                                                        'proto': 'Network Protocol',
                                                        'protocol': 'Network Protocol',
                                                        'duration': 'Connection Time',
                                                        'pkts': 'Number of Packets',
                                                        'packets': 'Number of Packets',
                                                        'bytes': 'Data Size',
                                                        'byte_count': 'Data Size',
                                                        'flags': 'Connection Behavior',
                                                        'entropy': 'Data Randomness'
                                                    };

                                                    const tooltips = {
                                                        'Source Computer': 'System initiating the connection',
                                                        'Target Computer': 'System being accessed',
                                                        'Source Port Used': 'Port number used by the source',
                                                        'Target Service Port': 'Destination service port',
                                                        'Network Protocol': 'Communication protocol used',
                                                        'Connection Time': 'Duration of the connection',
                                                        'Number of Packets': 'Total packets transferred',
                                                        'Data Size': 'Amount of data transferred',
                                                        'Connection Behavior': 'TCP/UDP flags and patterns',
                                                        'Data Randomness': 'Measure of how unpredictable the data is'
                                                    };

                                                    const displayName = featureLabels[feature] || feature;
                                                    const importance = Math.abs(val);
                                                    
                                                    return (
                                                        <div 
                                                            key={i} 
                                                            className="flex items-center gap-2 p-2 rounded bg-white/5 hover:bg-white/10 transition-colors group"
                                                            title={tooltips[displayName]}
                                                        >
                                                            <div className="w-1 h-8 rounded-full bg-gradient-to-b from-red-500 to-orange-500" style={{ opacity: importance }} />
                                                            <div className="flex-1">
                                                                <div className="text-xs font-bold text-white">{displayName}</div>
                                                                <div className="text-[10px] text-gray-400">
                                                                    {importance > 0.8 ? 'Highly abnormal detected' :
                                                                     importance > 0.5 ? 'Unusual pattern observed' :
                                                                     importance > 0.3 ? 'Suspicious behavior' :
                                                                     'Minor deviation'}
                                                                </div>
                                                            </div>
                                                            <div className="text-[10px] text-gray-600 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                                                                {importance.toFixed(3)}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="p-3 bg-orange-900/20 border border-orange-500/30 rounded">
                                            <h3 className="text-xs font-bold text-orange-400 mb-2">RECOMMENDED ACTIONS</h3>
                                            <div className="space-y-1 text-xs text-gray-300">
                                                <div>• Isolate compromised database server</div>
                                                <div>• Block external IP: {selectedNode?.ip || '10.0.0.45'}</div>
                                                <div>• Capture memory dump for forensics</div>
                                                <div>• Review authentication logs</div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {selectedNode && !selectedAlert && (
                                    <div className="space-y-3">
                                        <div className="p-4 bg-cyan-900/20 border border-cyan-500/30 rounded">
                                            <div className="text-lg font-bold text-cyan-400 mb-1">{selectedNode.ip}</div>
                                            <div className="text-xs text-gray-400">{selectedNode.hostname}</div>
                                            <div className="text-xs text-gray-500 mt-2">Role: {selectedNode.role}</div>
                                            <div className="mt-3">
                                                <div className="text-xs text-gray-400 mb-1">Risk Score</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                                                            style={{ width: `${selectedNode.risk * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-bold text-white">{(selectedNode.risk * 100).toFixed(0)}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col justify-center items-center text-gray-600 text-center p-8">
                                <div className="text-4xl mb-4 opacity-20">🛡️</div>
                                <p className="text-sm">Select an alert or network node to view AI analysis</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
