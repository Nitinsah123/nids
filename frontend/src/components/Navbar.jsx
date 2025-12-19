import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight } from 'lucide-react';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Scroll effect listener
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const links = [
        { name: 'Home', path: '/' },
        { name: 'Platform', path: '/platform' },
        { name: 'Live SOC', path: '/dashboard' },
        { name: 'AI Intelligence', path: '/ai' },
        { name: 'Forensics', path: '/forensics' },
        { name: 'Analytics', path: '/analytics' },
        { name: 'Admin', path: '/admin' },
        { name: 'Docs', path: '/docs' },
    ];

    const navVariations = {
        hidden: { y: -100, opacity: 0 },
        visible: { 
            y: 0, 
            opacity: 1,
            transition: { duration: 0.5, ease: "easeOut" }
        }
    };

    return (
        <>
            <motion.nav
                variants={navVariations}
                initial="hidden"
                animate="visible"
                className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b border-transparent ${
                    scrolled 
                    ? 'py-3 bg-[#050510]/80 backdrop-blur-md border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
                    : 'py-6 bg-transparent'
                }`}
            >
                <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                    {/* Logo Section */}
                    <div 
                        onClick={() => navigate('/')}
                        className="flex items-center gap-3 cursor-pointer group"
                    >
                        <div className="relative w-10 h-10 flex items-center justify-center">
                            <div className="absolute inset-0 bg-cyan-500/20 rounded-lg blur-md group-hover:bg-cyan-500/40 transition-all" />
                            <img src="/logo.svg" alt="" className="w-8 h-8 relative z-10" onError={(e) => {
                                e.target.style.display='none'; 
                                e.target.parentElement.innerHTML='<div class="text-2xl">🛡️</div>'
                            }}/> 
                        </div>
                        <h1 className="text-xl font-sans font-bold tracking-wider text-white">
                            AegisAI <span className="text-cyan-400">XDR</span>
                        </h1>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-1 bg-white/5 rounded-full px-2 py-1 border border-white/5 backdrop-blur-sm">
                        {links.map((link) => (
                            <NavLink
                                key={link.name}
                                to={link.path}
                                className={({ isActive }) => `
                                    relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full
                                    hover:text-cyan-400
                                    ${isActive ? 'text-cyan-400 bg-cyan-950/30 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'text-gray-400'}
                                `}
                            >
                                {link.name}
                            </NavLink>
                        ))}
                    </div>

                    {/* Right Actions & Mobile Toggle */}
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => navigate('/dashboard')}
                            className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg text-white text-xs font-bold tracking-wide uppercase hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:scale-105 transition-all duration-300"
                        >
                            <span>Launch SOC</span>
                            <ChevronRight size={14} />
                        </button>

                        <button 
                            className="lg:hidden text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
                            onClick={() => setMobileMenuOpen(true)}
                        >
                            <Menu size={24} />
                        </button>
                    </div>
                </div>
            </motion.nav>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[60] bg-[#020205]/95 backdrop-blur-xl flex flex-col p-8"
                    >
                        <div className="flex justify-between items-center mb-12">
                            <h2 className="text-2xl font-bold text-white">Menu</h2>
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-400 hover:text-white">
                                <X size={32} />
                            </button>
                        </div>
                        <div className="flex flex-col gap-6">
                            {links.map((link, i) => (
                                <NavLink
                                    key={link.name}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) => `
                                        text-2xl font-light tracking-wide transition-colors
                                        ${isActive ? 'text-cyan-400 font-bold' : 'text-gray-300'}
                                    `}
                                >
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        {link.name}
                                    </motion.div>
                                </NavLink>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
