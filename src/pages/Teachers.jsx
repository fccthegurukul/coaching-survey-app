import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Award, Heart, ShieldCheck, Zap, BarChart3, Target, Flame, LayoutDashboard } from 'lucide-react';
import teacherImage from '../assets/hariom_teacher_image.jpg';

const Teachers = () => {
    const rawData = {
        "4th": { r: 9.0, status: "Exceptional", color: "#24913fff" },
        "9th": { r: 6.8, status: "Superior", color: "#10b981" },
        "8th": { r: 6.9, status: "Focus Area", color: "#f59e0b" },
        "5th": { r: 4.4, status: "Focus Area", color: "#f53a0bff" },
        "10th": { r: 6.1, status: "Elite", color: "#43ac62ff" },
    };

    const [activeTab, setActiveTab] = useState("Overall");

    // Calculate Overall Data
    const classes = Object.keys(rawData);
    const avgR = (Object.values(rawData).reduce((a, b) => a + b.r, 0) / classes.length).toFixed(1);

    const teacherData = {
        name: "Hariom Kumar",
        role: "Junior Mentor",
        stats: {
            ...rawData,
            "Overall": { r: parseFloat(avgR), status: "High Performance", color: "#6366f1" }
        }
    };

    const current = teacherData.stats[activeTab];
    const percentage = Math.round(current.r * 10);
    const outOfFive = (current.r / 2).toFixed(1);

    return (
        <div style={{
            height: '100vh', width: '100vw', background: '#020617', color: '#f8fafc',
            fontFamily: "'Inter', sans-serif", overflow: 'hidden', position: 'relative',
            display: 'flex', flexDirection: 'column'
        }}>
            <Navbar />

            {/* Dynamic Background Glow */}
            <motion.div 
                animate={{ background: `radial-gradient(circle at 50% 50%, ${current.color}10 0%, transparent 70%)` }}
                style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} 
            />

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 1, padding: '20px' }}>
                
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1.5px', margin: 0, paddingTop: '20px' }}>
                        Performance <span style={{ color: current.color }}>Dashboard</span>
                    </h1>
                </motion.div>

                <motion.div layout style={{
                    background: 'rgba(255, 255, 255, 0.01)', backdropFilter: 'blur(50px)',
                    border: `1px solid ${current.color}44`, borderRadius: '40px',
                    width: '100%', maxWidth: '950px', padding: '3rem', display: 'grid',
                    gridTemplateColumns: '1fr 1.6fr', gap: '3.5rem',
                    boxShadow: current.r > 8 ? `0 0 50px ${current.color}22` : 'none'
                }}>
                    
                    {/* LEFT: Profile & Selector */}
                    <div style={{ borderRight: '1px solid rgba(255,255,255,0.08)', paddingRight: '2rem' }}>
                        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
                                <motion.img 
                                    key={activeTab} initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                                    src={teacherImage} style={{ width: '130px', height: '130px', borderRadius: '50%', border: `3px solid ${current.color}`, objectFit: 'cover' }} 
                                />
                                <div style={{ position: 'absolute', bottom: '5px', right: '5px', background: current.color, borderRadius: '50%', padding: '6px' }}>
                                    <ShieldCheck size={18} color="white" />
                                </div>
                            </div>
                            <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>{teacherData.name}</h2>
                            <p style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '4px' }}>{teacherData.role}</p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            {Object.keys(teacherData.stats).map(tab => (
                                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                                    padding: '10px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                                    background: activeTab === tab ? current.color : 'rgba(255,255,255,0.03)',
                                    color: activeTab === tab ? 'white' : '#475569',
                                    fontSize: '0.7rem', fontWeight: '800', transition: '0.3s'
                                }}>{tab}</button>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT: Dynamic Data Display */}
                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            
                            {/* Main Rating (Out of 10) */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '1px', marginBottom: '5px' }}>PERFORMANCE SCORE</div>
                                    <div style={{ fontSize: '5rem', fontWeight: '950', lineHeight: 0.9, letterSpacing: '-4px' }}>
                                        {current.r}<span style={{ fontSize: '1.5rem', color: '#334155', letterSpacing: '0' }}>/10</span>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ padding: '6px 12px', background: `${current.color}22`, color: current.color, borderRadius: '8px', fontSize: '0.7rem', fontWeight: '900' }}>{current.status}</div>
                                    <div style={{ display: 'flex', gap: '3px', marginTop: '10px', justifyContent: 'flex-end' }}>
                                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={14} fill={s <= Math.round(outOfFive) ? "#fbbf24" : "none"} color={s <= Math.round(outOfFive) ? "#fbbf24" : "#1e293b"} />)}
                                    </div>
                                </div>
                            </div>

                            {activeTab === "Overall" ? (
                                /* OVERALL VIEW: Mini Bar Chart */
                                <div style={{ marginTop: '2.5rem', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '24px' }}>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '800', marginBottom: '15px' }}>CLASS-WISE ANALYTICS</div>
                                    {classes.map(cls => (
                                        <div key={cls} style={{ marginBottom: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '4px', fontWeight: 'bold' }}>
                                                <span>Class {cls}</span>
                                                <span style={{ color: rawData[cls].color }}>{rawData[cls].r}/10</span>
                                            </div>
                                            <div style={{ height: '6px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${rawData[cls].r * 10}%` }} style={{ height: '100%', background: rawData[cls].color, borderRadius: '10px' }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                /* SINGLE CLASS VIEW: Quality Box (Out of 5) */
                                <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                            <BarChart3 size={16} color={current.color} />
                                            <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '800' }}>QUALITY RATIO</span>
                                        </div>
                                        <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                                            {outOfFive}<span style={{ fontSize: '0.9rem', color: '#475569' }}>/5</span>
                                        </div>
                                    </div>
                                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                            <Heart size={16} color="#ef4444" fill={current.r > 5 ? "#ef4444" : "none"} />
                                            <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '800' }}>APPROVAL</span>
                                        </div>
                                        <div style={{ fontSize: '2rem', fontWeight: '800' }}>{percentage}%</div>
                                    </div>
                                </div>
                            )}

                            {/* Progress Bar (Percentage) */}
                            <div style={{ marginTop: '2rem' }}>
                                <div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '20px' }}>
                                    <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }}
                                        style={{ height: '100%', background: `linear-gradient(90deg, ${current.color}, #f472b6)`, borderRadius: '20px', boxShadow: `0 0 15px ${current.color}44` }}
                                    />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.6rem', color: '#475569', fontWeight: 'bold' }}>
                                    <span>0% APPROVAL</span>
                                    <span>100% APPROVAL</span>
                                </div>
                            </div>

                        </motion.div>
                    </AnimatePresence>
                </motion.div>

                {/* Footer Status */}
                <div style={{ marginTop: '2rem', display: 'flex', gap: '20px', opacity: 0.5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem' }}><Award size={14} /> Verified Quality</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem' }}><Target size={14} /> Academic Excellence</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem' }}><LayoutDashboard size={14} /> Live Matrix</div>
                </div>

            </main>
        </div>
    );
};

export default Teachers;