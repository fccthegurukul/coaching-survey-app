import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer, RadarChart,
    PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import {
    Users, Star, Award, Search, Filter, Download,
    Eye, Clock, Calendar, X, TrendingUp, Heart,
    CheckSquare, Square, Trash2, BarChart3, Percent
} from 'lucide-react';

const AdminDashboard = () => {
    const [surveyData, setSurveyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState('2025');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedResponse, setSelectedResponse] = useState(null);
    
    // ✅ NEW: Multi-Select System
    const [selectedResponses, setSelectedResponses] = useState([]);
    const [analyzeMode, setAnalyzeMode] = useState(false);
    
    // ✅ NEW: Advanced Filters
    const [filters, setFilters] = useState({
        ratingRange: 'all', // all, poor, average, good, excellent
        questionFilter: 'all', // all, teacher, experience, facilities, growth
        dateRange: 'all', // all, today, week, month
        minRating: 0,
        maxRating: 10
    });

    const getMoodDetails = (val) => {
        if (val <= 3) return { e: "😟", c: "#FF4B2B", label: "Needs Focus", range: "poor" };
        if (val <= 6) return { e: "😐", c: "#FDC830", label: "Average", range: "average" };
        if (val <= 8) return { e: "😊", c: "#00b09b", label: "Very Good", range: "good" };
        return { e: "🤩", c: "#00d2ff", label: "Excellent!", range: "excellent" };
    };

    useEffect(() => {
        fetchSurveyData();
    }, [selectedYear]);

    const fetchSurveyData = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('yearly_coaching_survey')
                .select('*')
                .eq('review_year', selectedYear)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSurveyData(data || []);
        } catch (err) {
            console.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Filtered Data with Advanced Filters
    const filteredData = useMemo(() => {
        let data = [...surveyData];

        // Search filter
        if (searchTerm) {
            data = data.filter(item =>
                `${item.fav_1} ${item.fav_2} ${item.fav_3} ${item.fav_4} ${item.fav_5}`
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
            );
        }

        // Rating range filter
        if (filters.ratingRange !== 'all') {
            data = data.filter(item => {
                const avg = (item.teacher_rating + item.coaching_experience_rating + 
                             item.facilities_rating + item.personal_growth_rating) / 4;
                const mood = getMoodDetails(avg);
                return mood.range === filters.ratingRange;
            });
        }

        // Question-specific filter
        if (filters.questionFilter !== 'all') {
            const ratingKey = {
                'teacher': 'teacher_rating',
                'experience': 'coaching_experience_rating',
                'facilities': 'facilities_rating',
                'growth': 'personal_growth_rating'
            }[filters.questionFilter];
            
            data = data.filter(item => 
                item[ratingKey] >= filters.minRating && 
                item[ratingKey] <= filters.maxRating
            );
        }

        // Date range filter
        if (filters.dateRange !== 'all') {
            const now = new Date();
            const filterDate = new Date();
            
            if (filters.dateRange === 'today') {
                filterDate.setHours(0, 0, 0, 0);
            } else if (filters.dateRange === 'week') {
                filterDate.setDate(now.getDate() - 7);
            } else if (filters.dateRange === 'month') {
                filterDate.setMonth(now.getMonth() - 1);
            }
            
            data = data.filter(item => new Date(item.created_at) >= filterDate);
        }

        return data;
    }, [surveyData, searchTerm, filters]);

    // ✅ Analytics Engine - Works on Selected OR Filtered Data
    const analytics = useMemo(() => {
        const dataToAnalyze = analyzeMode && selectedResponses.length > 0 
            ? surveyData.filter(item => selectedResponses.includes(item.id))
            : filteredData;

        if (!dataToAnalyze.length) return null;

        const total = dataToAnalyze.length;

        const calcAvg = (key) => (dataToAnalyze.reduce((s, i) => s + (i[key] || 0), 0) / total).toFixed(1);

        // Mood Distribution
        const moods = { "Excellent": 0, "Good": 0, "Average": 0, "Poor": 0 };
        dataToAnalyze.forEach(item => {
            const avg = (item.teacher_rating + item.coaching_experience_rating + 
                        item.facilities_rating + item.personal_growth_rating) / 4;
            if (avg > 8) moods["Excellent"]++;
            else if (avg > 6) moods["Good"]++;
            else if (avg > 3) moods["Average"]++;
            else moods["Poor"]++;
        });

        const moodChartData = Object.entries(moods).map(([name, value]) => ({ name, value }));

        // ✅ COMPLETE INTERESTS BREAKDOWN - ALL INTERESTS WITH COUNTS
        const interestCount = {};
        dataToAnalyze.forEach(item => {
            [item.fav_1, item.fav_2, item.fav_3, item.fav_4, item.fav_5].forEach((f, index) => {
                if (f) {
                    if (!interestCount[f]) {
                        interestCount[f] = { count: 0, weightedScore: 0 };
                    }
                    interestCount[f].count += 1;
                    interestCount[f].weightedScore += (5 - index); // fav_1 gets 5 points, fav_2 gets 4, etc.
                }
            });
        });

        const allInterests = Object.entries(interestCount)
            .map(([name, data]) => ({ 
                name, 
                count: data.count,
                percentage: ((data.count / total) * 100).toFixed(1),
                weightedScore: data.weightedScore
            }))
            .sort((a, b) => b.weightedScore - a.weightedScore);

        // ✅ QUESTION-WISE DISTRIBUTION (Rating 1-10 breakdown for each question)
        const questionDistributions = {
            teacher: Array(10).fill(0),
            experience: Array(10).fill(0),
            facilities: Array(10).fill(0),
            growth: Array(10).fill(0)
        };

        dataToAnalyze.forEach(item => {
            if (item.teacher_rating) questionDistributions.teacher[item.teacher_rating - 1]++;
            if (item.coaching_experience_rating) questionDistributions.experience[item.coaching_experience_rating - 1]++;
            if (item.facilities_rating) questionDistributions.facilities[item.facilities_rating - 1]++;
            if (item.personal_growth_rating) questionDistributions.growth[item.personal_growth_rating - 1]++;
        });

        const questionCharts = {
            teacher: questionDistributions.teacher.map((count, i) => ({ 
                rating: i + 1, 
                count,
                fill: getMoodDetails(i + 1).c
            })),
            experience: questionDistributions.experience.map((count, i) => ({ 
                rating: i + 1, 
                count,
                fill: getMoodDetails(i + 1).c
            })),
            facilities: questionDistributions.facilities.map((count, i) => ({ 
                rating: i + 1, 
                count,
                fill: getMoodDetails(i + 1).c
            })),
            growth: questionDistributions.growth.map((count, i) => ({ 
                rating: i + 1, 
                count,
                fill: getMoodDetails(i + 1).c
            }))
        };

        return {
            total,
            averages: {
                teacher: calcAvg('teacher_rating'),
                experience: calcAvg('coaching_experience_rating'),
                facilities: calcAvg('facilities_rating'),
                growth: calcAvg('personal_growth_rating')
            },
            moodChartData,
            allInterests,
            questionCharts,
            radarData: [
                { subject: 'Teachers', A: parseFloat(calcAvg('teacher_rating')) },
                { subject: 'Experience', A: parseFloat(calcAvg('coaching_experience_rating')) },
                { subject: 'Facilities', A: parseFloat(calcAvg('facilities_rating')) },
                { subject: 'Growth', A: parseFloat(calcAvg('personal_growth_rating')) }
            ]
        };
    }, [surveyData, filteredData, selectedResponses, analyzeMode]);

    // ✅ Toggle Selection
    const toggleSelection = (id) => {
        setSelectedResponses(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    // ✅ Select All / Deselect All
    const toggleSelectAll = () => {
        if (selectedResponses.length === filteredData.length) {
            setSelectedResponses([]);
        } else {
            setSelectedResponses(filteredData.map(item => item.id));
        }
    };

    // ✅ Export Function
    const exportData = () => {
        const dataToExport = analyzeMode && selectedResponses.length > 0
            ? surveyData.filter(item => selectedResponses.includes(item.id))
            : filteredData;

        const csv = [
            ['ID', 'Date', 'Teacher', 'Experience', 'Facilities', 'Growth', 'Fav1', 'Fav2', 'Fav3', 'Fav4', 'Fav5'].join(','),
            ...dataToExport.map(item => [
                item.id,
                new Date(item.created_at).toLocaleDateString('en-IN'),
                item.teacher_rating,
                item.coaching_experience_rating,
                item.facilities_rating,
                item.personal_growth_rating,
                item.fav_1 || '',
                item.fav_2 || '',
                item.fav_3 || '',
                item.fav_4 || '',
                item.fav_5 || ''
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `survey_export_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const COLORS = ['#00d2ff', '#00b09b', '#FDC830', '#FF4B2B'];

    const styles = {
        container: { minHeight: '100vh', background: '#020617', color: '#f8fafc', padding: '1.5rem', fontFamily: "'Inter', sans-serif" },
        glassCard: { background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '1.5rem', padding: '1.5rem' },
        kpiCard: { padding: '1.5rem', borderRadius: '1.2rem', background: 'linear-gradient(145deg, #1e293b, #0f172a)', border: '1px solid #334155', display: 'flex', alignItems: 'center', gap: '1rem' },
        modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' },
        badge: (color) => ({ padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', background: `${color}20`, color: color, border: `1px solid ${color}50` }),
        filterBtn: (active) => ({ 
            padding: '10px 20px', 
            borderRadius: '10px', 
            border: active ? '2px solid #60a5fa' : '1px solid #334155', 
            background: active ? '#60a5fa20' : '#1e293b', 
            color: active ? '#60a5fa' : '#94a3b8',
            cursor: 'pointer',
            fontWeight: active ? 'bold' : 'normal',
            transition: '0.2s'
        })
    };

    if (loading) {
        return (
            <div style={styles.container}>
                <Navbar />
                <div style={{ textAlign: 'center', marginTop: '5rem', fontSize: '1.5rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
                    Loading Dashboard...
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <Navbar />

            {/* TOP HEADER WITH CONTROLS */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem', paddingTop: '50px' }}>
                <div>
                    <motion.h1 initial={{ x: -20 }} animate={{ x: 0 }} style={{ fontSize: '2.5rem', fontWeight: '900', background: 'linear-gradient(to right, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                        Elite Analytics 2025
                    </motion.h1>
                    <p style={{ color: '#64748b', margin: '5px 0'}}>
                        {analyzeMode && selectedResponses.length > 0 ? 
                            `📊 Analyzing ${selectedResponses.length} Selected Responses` : 
                            `📈 Showing ${filteredData.length} of ${surveyData.length} Total Responses`
                        }
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} size={18} />
                        <input
                            type="text"
                            placeholder="Search interests..."
                            style={{ background: '#1e293b', border: '1px solid #334155', padding: '12px 12px 12px 40px', borderRadius: '12px', color: 'white', width: '250px' }}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select onChange={(e) => setSelectedYear(e.target.value)} style={{ background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '10px 20px', borderRadius: '12px' }}>
                        <option value="2025">Year 2025</option>
                        <option value="2024">Year 2024</option>
                    </select>
                    <button onClick={exportData} style={{ ...styles.filterBtn(false), display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Download size={16} /> Export CSV
                    </button>
                </div>
            </div>

            {/* ✅ ADVANCED FILTER PANEL */}
            <motion.div layout style={{ ...styles.glassCard, marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                    <Filter size={20} color="#c084fc" />
                    <h3 style={{ margin: 0 }}>Advanced Filters</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    {/* Rating Range Filter */}
                    <div>
                        <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>📊 Satisfaction Level</label>
                        <select 
                            value={filters.ratingRange} 
                            onChange={(e) => setFilters({...filters, ratingRange: e.target.value})}
                            style={{ width: '100%', background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '10px', borderRadius: '10px' }}
                        >
                            <option value="all">All Levels</option>
                            <option value="excellent">🤩 Excellent (8-10)</option>
                            <option value="good">😊 Good (6-8)</option>
                            <option value="average">😐 Average (3-6)</option>
                            <option value="poor">😟 Poor (1-3)</option>
                        </select>
                    </div>

                    {/* Question Filter */}
                    <div>
                        <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>❓ Question Focus</label>
                        <select 
                            value={filters.questionFilter} 
                            onChange={(e) => setFilters({...filters, questionFilter: e.target.value})}
                            style={{ width: '100%', background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '10px', borderRadius: '10px' }}
                        >
                            <option value="all">All Questions</option>
                            <option value="teacher">👨‍🏫 Teacher Quality</option>
                            <option value="experience">⭐ Overall Experience</option>
                            <option value="facilities">🏫 Facilities</option>
                            <option value="growth">📈 Personal Growth</option>
                        </select>
                    </div>

                    {/* Date Range Filter */}
                    <div>
                        <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>📅 Time Period</label>
                        <select 
                            value={filters.dateRange} 
                            onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
                            style={{ width: '100%', background: '#1e293b', color: 'white', border: '1px solid #334155', padding: '10px', borderRadius: '10px' }}
                        >
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">Last Week</option>
                            <option value="month">Last Month</option>
                        </select>
                    </div>

                    {/* Clear Filters */}
                    <div style={{ display: 'flex', alignItems: 'end' }}>
                        <button 
                            onClick={() => {
                                setFilters({ ratingRange: 'all', questionFilter: 'all', dateRange: 'all', minRating: 0, maxRating: 10 });
                                setSearchTerm('');
                            }}
                            style={{ width: '100%', ...styles.filterBtn(false), padding: '10px' }}
                        >
                            <Trash2 size={16} style={{ display: 'inline', marginRight: '5px' }} />
                            Clear All
                        </button>
                    </div>
                </div>

                {/* Rating Range Slider (when question-specific filter is selected) */}
                {filters.questionFilter !== 'all' && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#0f172a', borderRadius: '10px' }}>
                        <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
                            Rating Range: {filters.minRating} - {filters.maxRating}
                        </label>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <input 
                                type="range" 
                                min="0" 
                                max="10" 
                                value={filters.minRating}
                                onChange={(e) => setFilters({...filters, minRating: Number(e.target.value)})}
                                style={{ flex: 1 }}
                            />
                            <input 
                                type="range" 
                                min="0" 
                                max="10" 
                                value={filters.maxRating}
                                onChange={(e) => setFilters({...filters, maxRating: Number(e.target.value)})}
                                style={{ flex: 1 }}
                            />
                        </div>
                    </div>
                )}
            </motion.div>

            {/* ✅ MULTI-SELECT CONTROL PANEL */}
            {selectedResponses.length > 0 && (
                <motion.div 
                    initial={{ y: -20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }}
                    style={{ ...styles.glassCard, marginBottom: '2rem', background: 'rgba(96, 165, 250, 0.1)', border: '2px solid #60a5fa' }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h3 style={{ margin: 0, color: '#60a5fa' }}>
                                <CheckSquare size={20} style={{ display: 'inline', marginRight: '10px' }} />
                                {selectedResponses.length} Responses Selected
                            </h3>
                            <p style={{ margin: '5px 0 0 30px', fontSize: '0.85rem', color: '#94a3b8' }}>
                                Click "Analyze Selected" to view dashboard for selected responses only
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button 
                                onClick={() => {
                                    setAnalyzeMode(true);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                style={{ padding: '12px 24px', background: '#60a5fa', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <BarChart3 size={18} /> Analyze Selected
                            </button>
                            <button 
                                onClick={() => {
                                    setSelectedResponses([]);
                                    setAnalyzeMode(false);
                                }}
                                style={{ padding: '12px 24px', background: '#334155', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <X size={18} /> Clear
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* ✅ ANALYZE MODE INDICATOR */}
            {analyzeMode && selectedResponses.length > 0 && (
                <motion.div 
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    style={{ ...styles.glassCard, marginBottom: '2rem', background: 'rgba(251, 191, 36, 0.1)', border: '2px solid #fbbf24', textAlign: 'center' }}
                >
                    <h3 style={{ color: '#fbbf24', margin: 0 }}>
                        🎯 Analyzing {selectedResponses.length} Selected Responses
                    </h3>
                    <p style={{ color: '#94a3b8', margin: '10px 0 0 0' }}>
                        Dashboard showing data from selected responses only. 
                        <button 
                            onClick={() => setAnalyzeMode(false)}
                            style={{ marginLeft: '10px', background: 'none', border: 'none', color: '#fbbf24', textDecoration: 'underline', cursor: 'pointer' }}
                        >
                            Exit Analysis Mode
                        </button>
                    </p>
                </motion.div>
            )}

            {/* KPI CARDS */}
            {analytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <motion.div whileHover={{ y: -5 }} style={styles.kpiCard}>
                        <div style={{ background: 'rgba(96, 165, 250, 0.1)', padding: '12px', borderRadius: '12px' }}><Users color="#60a5fa" /></div>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>TOTAL RESPONSES</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{analytics.total}</div>
                        </div>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} style={styles.kpiCard}>
                        <div style={{ background: 'rgba(251, 191, 36, 0.1)', padding: '12px', borderRadius: '12px' }}><Star color="#fbbf24" /></div>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>TEACHER AVG</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{analytics.averages.teacher}/10</div>
                        </div>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} style={styles.kpiCard}>
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '12px' }}><TrendingUp color="#10b981" /></div>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>GROWTH AVG</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{analytics.averages.growth}/10</div>
                        </div>
                    </motion.div>
                    <motion.div whileHover={{ y: -5 }} style={styles.kpiCard}>
                        <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '12px', borderRadius: '12px' }}><Award color="#8b5cf6" /></div>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>FACILITIES AVG</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{analytics.averages.facilities}/10</div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* ✅ COMPLETE INTERESTS SECTION - FULL BREAKDOWN */}
            {analytics && (
                <div style={styles.glassCard}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Heart size={20} color="#ef4444" /> 
                        Complete Interests Breakdown ({analytics.allInterests.length} Unique Interests)
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        {analytics.allInterests.map((item, i) => (
                            <div key={i} style={{ padding: '15px', background: '#0f172a', borderRadius: '12px', border: '1px solid #334155' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                    <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>#{i+1} {item.name}</span>
                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                        <span style={styles.badge('#60a5fa')}>{item.count} votes</span>
                                        <span style={styles.badge('#c084fc')}>
                                            <Percent size={12} style={{ display: 'inline', marginRight: '3px' }} />
                                            {item.percentage}%
                                        </span>
                                    </div>
                                </div>
                                <div style={{ height: '8px', background: '#1e293b', borderRadius: '10px' }}>
                                    <motion.div 
                                        initial={{ width: 0 }} 
                                        animate={{ width: `${item.percentage}%` }} 
                                        transition={{ duration: 0.5, delay: i * 0.05 }}
                                        style={{ 
                                            height: '100%', 
                                            background: `linear-gradient(90deg, #60a5fa, #c084fc)`,
                                            borderRadius: '10px' 
                                        }} 
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ✅ QUESTION-WISE RESPONSE DISTRIBUTION */}
            {analytics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '2rem', marginBottom: '2rem' }}>
                    {[
                        { key: 'teacher', title: '👨‍🏫 टीचर्स का साथ कैसा रहा?', icon: '👨‍🏫' },
                        { key: 'experience', title: '⭐ Overall Coaching Experience', icon: '⭐' },
                        { key: 'facilities', title: '🏫 कोचिंग की सुविधाएं', icon: '🏫' },
                        { key: 'growth', title: '📈 पढ़ाई में तरक्की', icon: '📈' }
                    ].map((q, idx) => (
                        <motion.div key={q.key} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: idx * 0.1 }} style={styles.glassCard}>
                            <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>{q.title}</h3>
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={analytics.questionCharts[q.key]}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="rating" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                    <Tooltip 
                                        contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }}
                                        labelFormatter={(val) => `Rating: ${val}/10`}
                                        formatter={(val) => [`${val} students`, 'Count']}
                                    />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                        {analytics.questionCharts[q.key].map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                            <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.85rem', color: '#64748b' }}>
                                Average: <span style={{ fontWeight: 'bold', color: '#60a5fa', fontSize: '1.1rem' }}>
                                    {analytics.averages[q.key]}/10
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* ADDITIONAL CHARTS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={styles.glassCard}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        😊 Satisfaction Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={analytics?.moodChartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" label>
                                {analytics?.moodChartData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div style={styles.glassCard}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        🎯 Performance Radar
                    </h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <RadarChart data={analytics?.radarData}>
                            <PolarGrid stroke="#334155" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Radar name="Rating" dataKey="A" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.5} />
                            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ✅ RESPONSE TABLE WITH MULTI-SELECT */}
            <div style={styles.glassCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>Individual Response Data</h3>
                    <button 
                        onClick={toggleSelectAll}
                        style={{ ...styles.filterBtn(false), display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        {selectedResponses.length === filteredData.length ? <Square size={16} /> : <CheckSquare size={16} />}
                        {selectedResponses.length === filteredData.length ? 'Deselect All' : 'Select All'}
                    </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ color: '#64748b', borderBottom: '1px solid #334155' }}>
                                <th style={{ padding: '1rem' }}>
                                    <input 
                                        type="checkbox" 
                                        checked={selectedResponses.length === filteredData.length && filteredData.length > 0}
                                        onChange={toggleSelectAll}
                                        style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                                    />
                                </th>
                                <th>#</th>
                                <th>DATE & TIME</th>
                                <th>TEACHER</th>
                                <th>EXPERIENCE</th>
                                <th>FACILITIES</th>
                                <th>GROWTH</th>
                                <th>AVG</th>
                                <th>STATUS</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((resp, i) => {
                                const avg = (resp.teacher_rating + resp.coaching_experience_rating + resp.facilities_rating + resp.personal_growth_rating) / 4;
                                const mood = getMoodDetails(avg);
                                const isSelected = selectedResponses.includes(resp.id);
                                return (
                                    <tr 
                                        key={resp.id} 
                                        style={{ 
                                            borderBottom: '1px solid #1e293b', 
                                            transition: '0.2s',
                                            background: isSelected ? 'rgba(96, 165, 250, 0.1)' : 'transparent'
                                        }}
                                    >
                                        <td style={{ padding: '1rem' }}>
                                            <input 
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleSelection(resp.id)}
                                                style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                                            />
                                        </td>
                                        <td style={{ fontFamily: 'monospace', color: '#60a5fa' }}>#{i + 1}</td>
                                        <td>
                                            <div style={{ fontSize: '0.9rem' }}>{new Date(resp.created_at).toLocaleDateString('en-IN')}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                                {new Date(resp.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                            </div>
                                        </td>
                                        <td><span style={styles.badge(getMoodDetails(resp.teacher_rating).c)}>{resp.teacher_rating}</span></td>
                                        <td><span style={styles.badge(getMoodDetails(resp.coaching_experience_rating).c)}>{resp.coaching_experience_rating}</span></td>
                                        <td><span style={styles.badge(getMoodDetails(resp.facilities_rating).c)}>{resp.facilities_rating}</span></td>
                                        <td><span style={styles.badge(getMoodDetails(resp.personal_growth_rating).c)}>{resp.personal_growth_rating}</span></td>
                                        <td><div style={{ fontWeight: 'bold' }}>{avg.toFixed(1)}</div></td>
                                        <td><span style={styles.badge(mood.c)}>{mood.e} {mood.label}</span></td>
                                        <td>
                                            <button 
                                                onClick={() => setSelectedResponse(resp)} 
                                                style={{ 
                                                    background: '#334155', 
                                                    border: 'none', 
                                                    color: 'white', 
                                                    padding: '8px 16px', 
                                                    borderRadius: '8px', 
                                                    cursor: 'pointer', 
                                                    display: 'flex', 
                                                    alignItems: 'center', 
                                                    gap: '5px' 
                                                }}
                                            >
                                                <Eye size={14} /> View
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* DETAIL MODAL */}
            <AnimatePresence>
                {selectedResponse && (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }} 
                        style={styles.modalOverlay} 
                        onClick={() => setSelectedResponse(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }} 
                            animate={{ scale: 1, y: 0 }} 
                            exit={{ scale: 0.9, y: 20 }}
                            style={{ 
                                ...styles.glassCard, 
                                width: '100%', 
                                maxWidth: '650px', 
                                background: '#0f172a', 
                                position: 'relative', 
                                border: '1px solid #60a5fa50',
                                maxHeight: '90vh',
                                overflowY: 'auto'
                            }}
                            onClick={e => e.stopPropagation()}
                        >
                            <button 
                                onClick={() => setSelectedResponse(null)} 
                                style={{ 
                                    position: 'absolute', 
                                    top: '20px', 
                                    right: '20px', 
                                    background: 'none', 
                                    border: 'none', 
                                    color: 'white', 
                                    cursor: 'pointer' 
                                }}
                            >
                                <X />
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2rem' }}>
                                <div style={{ fontSize: '3.5rem' }}>
                                    {getMoodDetails((selectedResponse.teacher_rating + selectedResponse.personal_growth_rating) / 2).e}
                                </div>
                                <div>
                                    <h2 style={{ margin: 0 }}>Response Details</h2>
                                    <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '5px 0' }}>
                                        UUID: {selectedResponse.id.substring(0, 8)}...
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ padding: '15px', background: '#1e293b', borderRadius: '15px' }}>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Calendar size={14} /> SUBMITTED ON
                                    </div>
                                    <div style={{ fontWeight: 'bold', marginTop: '5px' }}>
                                        {new Date(selectedResponse.created_at).toLocaleDateString('en-IN', { 
                                            day: '2-digit', 
                                            month: 'long', 
                                            year: 'numeric' 
                                        })}
                                    </div>
                                </div>
                                <div style={{ padding: '15px', background: '#1e293b', borderRadius: '15px' }}>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Clock size={14} /> TIME
                                    </div>
                                    <div style={{ fontWeight: 'bold', marginTop: '5px' }}>
                                        {new Date(selectedResponse.created_at).toLocaleTimeString('en-IN', { 
                                            hour: '2-digit', 
                                            minute: '2-digit', 
                                            second: '2-digit', 
                                            hour12: true 
                                        })}
                                    </div>
                                </div>
                            </div>

                            <h4 style={{ color: '#60a5fa', marginBottom: '1rem', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                                RATINGS (Score out of 10)
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                {[
                                    { l: "👨‍🏫 Teacher Quality", v: selectedResponse.teacher_rating },
                                    { l: "⭐ Coaching Experience", v: selectedResponse.coaching_experience_rating },
                                    { l: "🏫 Facilities", v: selectedResponse.facilities_rating },
                                    { l: "📈 Personal Growth", v: selectedResponse.personal_growth_rating }
                                ].map((m, i) => (
                                    <div key={i} style={{ border: '1px solid #334155', padding: '12px', borderRadius: '12px' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{m.l}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '1.3rem' }}>{m.v}/10</span>
                                            <div style={{ width: '50%', height: '6px', background: '#334155', borderRadius: '5px' }}>
                                                <div style={{ 
                                                    width: `${m.v * 10}%`, 
                                                    height: '100%', 
                                                    background: getMoodDetails(m.v).c, 
                                                    borderRadius: '5px' 
                                                }} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <h4 style={{ color: '#c084fc', marginBottom: '1rem', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                                FAVORITE INTERESTS
                            </h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {[
                                    selectedResponse.fav_1, 
                                    selectedResponse.fav_2, 
                                    selectedResponse.fav_3, 
                                    selectedResponse.fav_4, 
                                    selectedResponse.fav_5
                                ].map((f, i) => (
                                    f && (
                                        <div 
                                            key={i} 
                                            style={{ 
                                                padding: '10px 15px', 
                                                background: 'rgba(192, 132, 252, 0.1)', 
                                                border: '1px solid #c084fc40', 
                                                borderRadius: '10px', 
                                                fontSize: '0.9rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            <span style={{ 
                                                background: '#c084fc', 
                                                color: 'white', 
                                                width: '24px', 
                                                height: '24px', 
                                                borderRadius: '50%', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'center', 
                                                fontSize: '0.8rem', 
                                                fontWeight: 'bold' 
                                            }}>
                                                {i+1}
                                            </span>
                                            {f}
                                        </div>
                                    )
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
