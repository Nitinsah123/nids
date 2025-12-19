import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Float, Sparkles, Html } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { motion, useScroll, useTransform } from 'framer-motion';

// --- 3D COMPONENTS ---
const CyberCore = () => {
    const meshRef = useRef();
    const routerRef = useRef();
    const glowRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (meshRef.current) {
            meshRef.current.rotation.y = t * 0.2;
            meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.1;
        }
        if (routerRef.current) {
            routerRef.current.rotation.z = -t * 0.1;
            routerRef.current.rotation.y = t * 0.05;
        }
        if (glowRef.current) {
            glowRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.15);
        }
    });

    return (
        <group>
            <Float floatIntensity={0.5} rotationIntensity={0.2}>
                {/* Inner Core with glow */}
                <mesh ref={meshRef}>
                    <icosahedronGeometry args={[1.8, 1]} />
                    <meshStandardMaterial 
                        color="#000000" 
                        emissive="#0044aa"
                        emissiveIntensity={1}
                        wireframe
                        transparent
                        opacity={0.8}
                    />
                </mesh>
                <mesh scale={[1.7, 1.7, 1.7]}>
                    <icosahedronGeometry args={[1.8, 4]} />
                    <meshStandardMaterial 
                        color="#00ffff"
                        transparent
                        opacity={0.15}
                        roughness={0}
                        metalness={1}
                    />
                </mesh>
                
                {/* Pulsing glow sphere */}
                <mesh ref={glowRef} scale={[2.5, 2.5, 2.5]}>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial color="#00ccff" transparent opacity={0.05} />
                </mesh>
            </Float>

            {/* Orbiting Router Rings */}
            <group ref={routerRef}>
                <mesh rotation={[1.5, 0, 0]}>
                    <torusGeometry args={[3.5, 0.02, 16, 100]} />
                    <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
                </mesh>
                <mesh rotation={[-1, 0, 0]}>
                    <torusGeometry args={[4.5, 0.01, 16, 100]} />
                    <meshBasicMaterial color="#ff0055" transparent opacity={0.2} />
                </mesh>
            </group>

            {/* Enhanced attack pulses (Red) */}
            <Sparkles count={80} scale={8} size={6} speed={0.6} opacity={0.9} color="#ff0033" />
            {/* Data flow (Blue/Cyan) */}
            <Sparkles count={200} scale={12} size={3} speed={0.3} opacity={0.6} color="#00ccff" />
            {/* Neural network particles (Green) */}
            <Sparkles count={150} scale={10} size={2} speed={0.2} opacity={0.4} color="#00ff9d" />
        </group>
    );
};

const NetworkGrid = () => {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, 0]}>
            <planeGeometry args={[50, 50, 50, 50]} />
            <meshBasicMaterial color="#0044aa" wireframe transparent opacity={0.1} />
        </mesh>
    );
}

// --- HTML SECTIONS ---
const Section = ({ title, subtitle, children, align = "left", id }) => {
    return (
        <motion.section 
            id={id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className={`min-h-[80vh] flex flex-col justify-center px-6 md:px-20 py-20 relative z-10 ${align === 'right' ? 'items-end text-right' : 'items-start text-left'}`}
        >
            <div className="max-w-3xl">
                <h2 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 mb-6">
                    {title}
                </h2>
                <h3 className="text-xl md:text-2xl text-gray-300 font-light mb-8 border-l-4 border-cyan-500 pl-4">
                    {subtitle}
                </h3>
                <div className="text-gray-400 text-lg leading-relaxed space-y-4">
                    {children}
                </div>
            </div>
        </motion.section>
    );
};

const FeatureCard = ({ title, icon, desc }) => (
    <motion.div 
        whileHover={{ scale: 1.05, borderColor: '#00ffff' }}
        className="bg-black/40 backdrop-blur-sm border border-white/10 p-6 rounded-xl hover:bg-white/5 transition-all"
    >
        <div className="text-3xl mb-4">{icon}</div>
        <h4 className="text-xl font-bold text-white mb-2">{title}</h4>
        <p className="text-sm text-gray-400">{desc}</p>
    </motion.div>
);

const Landing3D = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full relative bg-[#020205] text-white overflow-x-hidden">
        
        {/* FIXED 3D BACKGROUND */}
        <div className="fixed inset-0 z-0">
            <Canvas camera={{ position: [0, 1, 8], fov: 50 }} gl={{ antialias: true }}>
                <color attach="background" args={['#020205']} />
                <fog attach="fog" args={['#020205', 5, 25]} />
                <ambientLight intensity={1} />
                <pointLight position={[10, 10, 10]} intensity={2} color="#00ccff" />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0.5} />
                <CyberCore />
                <NetworkGrid />
            </Canvas>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="relative z-10">
            
            {/* HERO SECTION */}
            <section className="h-screen flex flex-col justify-center items-center text-center px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1 }}
                    className="max-w-5xl"
                >
                    <div className="inline-block px-4 py-1 rounded-full border border-cyan-500/30 bg-cyan-900/10 text-cyan-400 text-xs tracking-[0.2em] mb-8 font-mono animate-pulse">
                        SYSTEM ONLINE // PROTECTION ACTIVE
                    </div>
                    <h1 className="text-7xl md:text-9xl font-bold tracking-tighter text-white mb-4 drop-shadow-[0_0_30px_rgba(0,255,255,0.3)]">
                        Aegis<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">AI</span>
                    </h1>
                    <p className="text-2xl md:text-3xl text-gray-400 font-light mb-12 tracking-wide">
                        Adaptive AI-Driven Cyber Defense
                    </p>
                    
                    <div className="flex flex-wrap justify-center gap-6">
                        <button 
                            onClick={() => navigate('/dashboard')}
                            className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold tracking-widest uppercase transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_40px_rgba(6,182,212,0.6)] hover:-translate-y-1"
                        >
                            Enter Live SOC
                        </button>
                        <button 
                            onClick={() => document.getElementById('platform').scrollIntoView({ behavior: 'smooth' })}
                            className="px-8 py-4 bg-transparent border border-white/20 hover:border-cyan-400 text-white rounded-lg font-bold tracking-widest uppercase transition-all hover:bg-white/5"
                        >
                            Explore Platform
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* SECTIONS */}
            <Section id="platform" title="Platform Overview" subtitle="Next-Generation Architecture">
                <p>The AegisAI platform unifies network sensing, machine learning, and automated response into a single cohesive ecosystem. Unlike traditional IDPS, we map the entire kill chain in real-time.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <FeatureCard title="Real-Time Sensing" icon="📡" desc="Scapy-based sensors capture live packet flows across the network edge." />
                    <FeatureCard title="Neural Processing" icon="🧠" desc="Graph Neural Networks analyze topological changes and lateral movement." />
                    <FeatureCard title="Active Defense" icon="🛡️" desc="Reinforcement Learning agents execute blocks and throttles autonomously." />
                </div>
            </Section>

            <Section title="Real-Time Detection" subtitle="Zero-Day & Anomaly Recognition" align="right">
                <p>Signature-based detection is dead. AegisAI uses advanced <strong>Representation Learning</strong> (Autoencoders) to detect unknown threats by learning the baseline of normality.</p>
                <div className="mt-8 flex justify-end gap-4">
                     <div className="bg-red-900/20 border border-red-500/50 p-4 rounded text-red-400 font-mono text-sm max-w-xs">
                        ALERT: Unknown Protocol Anomaly <br/>
                        CONFIDENCE: 99.2% <br/>
                        ACTION: ISOLATED
                     </div>
                </div>
            </Section>

            <Section title="Explainable AI" subtitle="Trust Your Autonomy">
                <p>Black boxes don't belong in security. Our <strong>XAI Engine</strong> (SHAP) provides granular feature importance for every single alert. Understand WHY the AI made a decision.</p>
                <ul className="list-disc list-inside mt-4 text-gray-400 space-y-2">
                    <li>Feature-level attribution</li>
                    <li>Decision trace visualization</li>
                    <li>Analyst feedback loops</li>
                </ul>
            </Section>

            <Section title="3D SOC Experience" subtitle="Immersive Situational Awareness" align="right">
                <p>Visualize your entire network topology in a cinematic 3D environment. Track flows, identify compromised nodes, and replay attacks with a timeline scrubber.</p>
                 <div className="mt-8">
                     <button onClick={() => navigate('/dashboard')} className="text-cyan-400 border-b border-cyan-400 pb-1 hover:text-white hover:border-white transition-colors">
                        Launch Dashboard Demo &rarr;
                     </button>
                 </div>
            </Section>

            {/* FOOTER */}
            <footer className="py-20 border-t border-white/10 text-center text-gray-600 z-10 relative bg-black">
                <div className="text-xs uppercase tracking-widest mb-4">AegisAI XDR Platform v1.0</div>
                <div>&copy; 2024 Aegis Security Systems. All Rights Reserved.</div>
            </footer>

        </div>
    </div>
  );
};

export default Landing3D;
