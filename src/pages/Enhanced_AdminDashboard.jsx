import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import Navbar from '../components/Navbar';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
    ResponsiveContainer, ComposedChart, Area
} from 'recharts';
import { 
    TrendingUp, Users, Star, Award, Calendar, AlertCircle, Filter, Download, 
    Search, ChevronDown, ChevronUp, BarChart3, PieChart as PieIcon, Activity,
    Eye, TrendingDown, Target, Zap, RefreshCw
} from 'lucide-react';

const AdminDashboard = () => {
    const [surveyData, setSurveyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedYear, setSelectedYear] = useState('2025');
    const [viewMode, setViewMode] = useState('overview');
    const [debugInfo, setDebugInfo] = useState('');

    // NEW: Advanced filtering states
    const [filterRating, setFilterRating] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const [sortOrder, setSortOrder] = useState('desc');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedResponse, setSelectedResponse] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedMetric, setSelectedMetric] = useState('all');

    useEffect(() => {
        fetchSurveyData();
    }, [selectedYear]);

    const fetchSurveyData = async () => {
        try {
            setLoading(true);
            setError(null);
            setDebugInfo('Fetching data...');

            const { data, error: fetchError } = await supabase
                .from('yearly_coaching_survey')
                .select('*')
                .eq('review_year', selectedYear)
                .order('created_at', { ascending: false });

            if (fetchError) throw fetchError;

            setSurveyData(data || []);
            setDebugInfo(`✅ Found ${data?.length || 0} responses for ${selectedYear}`);
        } catch (err) {
            console.error('💥 Error fetching survey data:', err);
            setError(`Error: ${err.message || 'Failed to load survey data'}`);
            setDebugInfo(`❌ Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // NEW: Advanced filtering and sorting logic
    const filteredAndSortedData = useMemo(() => {
        let filtered = [...surveyData];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(item => 
                [item.fav_1, item.fav_2, item.fav_3, item.fav_4, item.fav_5]
                    .some(fav => fav?.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        // Rating filter
        if (filterRating !== 'all') {
            const minRating = parseInt(filterRating);
            filtered = filtered.filter(item => {
                const avgRating = (
                    (item.teacher_rating || 0) + 
                    (item.coaching_experience_rating || 0) + 
                    (item.facilities_rating || 0) + 
                    (item.personal_growth_rating || 0)
                ) / 4;
                return avgRating >= minRating;
            });
        }

        // Sorting
        filtered.sort((a, b) => {
            let comparison = 0;

            switch(sortBy) {
                case 'date':
                    comparison = new Date(a.created_at) - new Date(b.created_at);
                    break;
                case 'teacher':
                    comparison = (a.teacher_rating || 0) - (b.teacher_rating || 0);
                    break;
                case 'overall':
                    const avgA = ((a.teacher_rating || 0) + (a.coaching_experience_rating || 0) + 
                                 (a.facilities_rating || 0) + (a.personal_growth_rating || 0)) / 4;
                    const avgB = ((b.teacher_rating || 0) + (b.coaching_experience_rating || 0) + 
                                 (b.facilities_rating || 0) + (b.personal_growth_rating || 0)) / 4;
                    comparison = avgA - avgB;
                    break;
                default:
                    comparison = 0;
            }

            return sortOrder === 'asc' ? comparison : -comparison;
        });

        return filtered;
    }, [surveyData, searchTerm, filterRating, sortBy, sortOrder]);

    // Enhanced Statistics with trends
    const stats = useMemo(() => {
        if (!surveyData || surveyData.length === 0) return null;

        const totalResponses = surveyData.length;

        const calculateAvg = (field) => 
            (surveyData.reduce((sum, item) => sum + (item[field] || 0), 0) / totalResponses).toFixed(1);

        const avgTeacherRating = calculateAvg('teacher_rating');
        const avgCoachingExp = calculateAvg('coaching_experience_rating');
        const avgFacilities = calculateAvg('facilities_rating');
        const avgPersonalGrowth = calculateAvg('personal_growth_rating');

        const overallAvg = ((parseFloat(avgTeacherRating) + parseFloat(avgCoachingExp) + 
            parseFloat(avgFacilities) + parseFloat(avgPersonalGrowth)) / 4).toFixed(1);

        // NEW: Calculate rating distribution by category
        const getRatingDistribution = (field) => {
            const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            surveyData.forEach(item => {
                const rating = item[field];
                if (rating >= 1 && rating <= 5) dist[rating]++;
            });
            return dist;
        };

        // NEW: Satisfaction levels
        const satisfaction = {
            excellent: surveyData.filter(item => {
                const avg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                            (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
                return avg >= 4.5;
            }).length,
            good: surveyData.filter(item => {
                const avg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                            (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
                return avg >= 3.5 && avg < 4.5;
            }).length,
            average: surveyData.filter(item => {
                const avg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                            (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
                return avg >= 2.5 && avg < 3.5;
            }).length,
            poor: surveyData.filter(item => {
                const avg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                            (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
                return avg < 2.5;
            }).length
        };

        // Collect all favorites
        const allFavorites = {};
        surveyData.forEach(item => {
            [item.fav_1, item.fav_2, item.fav_3, item.fav_4, item.fav_5].forEach(fav => {
                if (fav && fav.trim()) {
                    allFavorites[fav] = (allFavorites[fav] || 0) + 1;
                }
            });
        });

        const topFavorites = Object.entries(allFavorites)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([name, count]) => ({ name, count, percentage: ((count / totalResponses) * 100).toFixed(1) }));

        // NEW: Time-based analysis
        const responsesByDate = surveyData.reduce((acc, item) => {
            const date = new Date(item.created_at).toLocaleDateString('en-IN', { 
                day: 'numeric', 
                month: 'short' 
            });
            if (!acc[date]) {
                acc[date] = { date, count: 0, avgRating: 0, totalRating: 0 };
            }
            acc[date].count++;
            const itemAvg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                           (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
            acc[date].totalRating += itemAvg;
            acc[date].avgRating = (acc[date].totalRating / acc[date].count).toFixed(1);
            return acc;
        }, {});

        const trendData = Object.values(responsesByDate).sort((a, b) => 
            new Date(a.date) - new Date(b.date)
        );

        return {
            totalResponses,
            avgTeacherRating,
            avgCoachingExp,
            avgFacilities,
            avgPersonalGrowth,
            overallAvg,
            topFavorites,
            satisfaction,
            trendData,
            ratingDistributions: {
                teacher: getRatingDistribution('teacher_rating'),
                coaching: getRatingDistribution('coaching_experience_rating'),
                facilities: getRatingDistribution('facilities_rating'),
                growth: getRatingDistribution('personal_growth_rating')
            }
        };
    }, [surveyData]);

    // NEW: Radar chart data for average ratings
    const radarData = stats ? [
        { metric: 'Teacher', value: parseFloat(stats.avgTeacherRating), fullMark: 5 },
        { metric: 'Experience', value: parseFloat(stats.avgCoachingExp), fullMark: 5 },
        { metric: 'Facilities', value: parseFloat(stats.avgFacilities), fullMark: 5 },
        { metric: 'Growth', value: parseFloat(stats.avgPersonalGrowth), fullMark: 5 }
    ] : [];

    // NEW: Detailed metric analysis data
    const metricAnalysis = useMemo(() => {
        if (!surveyData || surveyData.length === 0) return null;

        const metrics = {
            teacher: { name: 'Teacher Quality', field: 'teacher_rating', icon: '👨‍🏫', color: '#60a5fa' },
            coaching: { name: 'Coaching Experience', field: 'coaching_experience_rating', icon: '📚', color: '#a78bfa' },
            facilities: { name: 'Facilities', field: 'facilities_rating', icon: '🏢', color: '#f59e0b' },
            growth: { name: 'Personal Growth', field: 'personal_growth_rating', icon: '🌱', color: '#22c55e' }
        };

        const analysis = {};

        Object.keys(metrics).forEach(key => {
            const metric = metrics[key];
            const ratings = surveyData.map(item => item[metric.field] || 0);
            const avg = (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2);
            const max = Math.max(...ratings);
            const min = Math.min(...ratings.filter(r => r > 0));

            // Calculate standard deviation
            const mean = ratings.reduce((a, b) => a + b, 0) / ratings.length;
            const variance = ratings.reduce((sum, rating) => sum + Math.pow(rating - mean, 2), 0) / ratings.length;
            const stdDev = Math.sqrt(variance).toFixed(2);

            // Rating breakdown
            const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
            ratings.forEach(r => { if (r >= 1 && r <= 5) breakdown[r]++; });

            analysis[key] = {
                ...metric,
                avg: parseFloat(avg),
                max,
                min,
                stdDev: parseFloat(stdDev),
                breakdown,
                trend: ratings.length > 1 ? (ratings[0] > ratings[ratings.length - 1] ? 'up' : 'down') : 'stable'
            };
        });

        return analysis;
    }, [surveyData]);

    // NEW: Export data function
    const exportToCSV = () => {
        if (!surveyData || surveyData.length === 0) {
            alert('No data to export');
            return;
        }

        const headers = [
            'Date', 'Teacher Rating', 'Coaching Experience', 'Facilities', 
            'Personal Growth', 'Overall Avg', 'Fav 1', 'Fav 2', 'Fav 3', 'Fav 4', 'Fav 5'
        ];

        const csvData = surveyData.map(item => {
            const overallAvg = ((item.teacher_rating || 0) + (item.coaching_experience_rating || 0) + 
                               (item.facilities_rating || 0) + (item.personal_growth_rating || 0)) / 4;
            return [
                new Date(item.created_at).toLocaleDateString('en-IN'),
                item.teacher_rating || 0,
                item.coaching_experience_rating || 0,
                item.facilities_rating || 0,
                item.personal_growth_rating || 0,
                overallAvg.toFixed(2),
                item.fav_1 || '',
                item.fav_2 || '',
                item.fav_3 || '',
                item.fav_4 || '',
                item.fav_5 || ''
            ];
        });

        const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coaching_survey_${selectedYear}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const COLORS = ['#ef4444', '#f97316', '#fbbf24', '#84cc16', '#22c55e'];
    const SATISFACTION_COLORS = {
        excellent: '#22c55e',
        good: '#84cc16',
        average: '#fbbf24',
        poor: '#ef4444'
    };

    const styles = {
        container: {
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #000000 100%)',
            color: '#f3f4f6',
            fontFamily: "'Inter', sans-serif",
            padding: '2rem 1rem',
        },
        header: {
            maxWidth: '1400px',
            margin: '0 auto 2rem auto',
        },
        title: {
            fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
            fontWeight: 'bold',
            background: 'linear-gradient(to right, #60a5fa, #a78bfa, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem',
        },
        subtitle: {
            color: '#9ca3af',
            marginBottom: '1rem',
            fontSize: 'clamp(0.875rem, 2vw, 1rem)',
        },
        debugBox: {
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
            marginTop: '1rem',
            fontSize: '0.875rem',
            color: '#93c5fd',
            fontFamily: 'monospace',
        },
        controls: {
            display: 'flex',
            gap: '0.75rem',
            marginTop: '1rem',
            flexWrap: 'wrap',
            alignItems: 'center',
        },
        // NEW: Filter section styles
        filterSection: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1rem',
            padding: '1.5rem',
            marginTop: '1rem',
            maxWidth: '1400px',
            margin: '1rem auto',
        },
        filterGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginTop: '1rem',
        },
        input: {
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
            color: '#f3f4f6',
            fontSize: '0.95rem',
            outline: 'none',
            width: '100%',
            transition: 'all 0.2s',
        },
        select: {
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
            color: '#f3f4f6',
            fontSize: '0.95rem',
            cursor: 'pointer',
            outline: 'none',
            width: '100%',
        },
        button: {
            background: 'rgba(96, 165, 250, 0.2)',
            border: '1px solid #60a5fa',
            borderRadius: '0.5rem',
            padding: '0.75rem 1.5rem',
            color: '#60a5fa',
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontSize: '0.95rem',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            whiteSpace: 'nowrap',
        },
        statsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.5rem',
            maxWidth: '1400px',
            margin: '0 auto 2rem auto',
        },
        statCard: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1rem',
            padding: '1.5rem',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
        },
        statValue: {
            fontSize: 'clamp(2rem, 5vw, 2.5rem)',
            fontWeight: 'bold',
            background: 'linear-gradient(to right, #60a5fa, #a78bfa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem',
        },
        statLabel: {
            fontSize: '0.9rem',
            color: '#9ca3af',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
        },
        chartsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 450px), 1fr))',
            gap: '2rem',
            maxWidth: '1400px',
            margin: '0 auto 3rem auto',
        },
        chartCard: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1rem',
            padding: '1.5rem',
            transition: 'all 0.3s',
        },
        chartTitle: {
            fontSize: '1.2rem',
            fontWeight: '600',
            marginBottom: '1.5rem',
            color: '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        // NEW: Modal styles for response detail
        modal: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
        },
        modalContent: {
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderRadius: '1rem',
            padding: '2rem',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            border: '2px solid rgba(96, 165, 250, 0.3)',
        },
        detailsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 350px), 1fr))',
            gap: '1.5rem',
            maxWidth: '1400px',
            margin: '0 auto',
        },
        responseCard: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1rem',
            padding: '1.5rem',
            transition: 'all 0.3s',
            cursor: 'pointer',
        },
        ratingRow: {
            display: 'flex',
            justifyContent: 'space-between',
            padding: '0.5rem 0',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            alignItems: 'center',
            fontSize: 'clamp(0.85rem, 2vw, 0.95rem)',
        },
        emptyState: {
            textAlign: 'center',
            maxWidth: '600px',
            margin: '4rem auto',
            padding: '3rem 2rem',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '1rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        // NEW: Metric card styles
        metricCard: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1rem',
            padding: '1.5rem',
            transition: 'all 0.3s',
        },
        metricHeader: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
        },
        metricTitle: {
            fontSize: '1.1rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
        },
        metricValue: {
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#60a5fa',
        },
        metricStats: {
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.75rem',
            marginTop: '1rem',
        },
        metricStat: {
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            textAlign: 'center',
        },
        breakdownBar: {
            display: 'flex',
            gap: '0.25rem',
            marginTop: '1rem',
            height: '24px',
            borderRadius: '0.5rem',
            overflow: 'hidden',
        },
        breakdownSegment: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            transition: 'all 0.3s',
        },
        satisfactionGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            marginTop: '1rem',
        },
        satisfactionCard: {
            padding: '1rem',
            borderRadius: '0.75rem',
            textAlign: 'center',
            transition: 'transform 0.2s',
        }
    };

    // Response Detail Modal
    const ResponseDetailModal = ({ response, onClose }) => {
        if (!response) return null;

        const overallAvg = ((response.teacher_rating || 0) + (response.coaching_experience_rating || 0) + 
                           (response.facilities_rating || 0) + (response.personal_growth_rating || 0)) / 4;

        return (
            <div style={styles.modal} onClick={onClose}>
                <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <h2 style={{ color: '#60a5fa', fontSize: '1.5rem' }}>📋 Response Details</h2>
                        <button
                            onClick={onClose}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#ef4444',
                                fontSize: '1.5rem',
                                cursor: 'pointer',
                                padding: '0',
                                width: '32px',
                                height: '32px'
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            📅 Submitted: {new Date(response.created_at).toLocaleString('en-IN')}
                        </div>
                        <div style={{ 
                            background: 'rgba(96, 165, 250, 0.1)', 
                            padding: '1rem', 
                            borderRadius: '0.5rem',
                            border: '1px solid rgba(96, 165, 250, 0.3)'
                        }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa' }}>
                                {overallAvg.toFixed(2)} / 5
                            </div>
                            <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Overall Rating</div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ color: '#f3f4f6', marginBottom: '1rem' }}>Individual Ratings:</h3>

                        {[
                            { label: '👨‍🏫 Teacher Quality', value: response.teacher_rating, color: '#60a5fa' },
                            { label: '📚 Coaching Experience', value: response.coaching_experience_rating, color: '#a78bfa' },
                            { label: '🏢 Facilities', value: response.facilities_rating, color: '#f59e0b' },
                            { label: '🌱 Personal Growth', value: response.personal_growth_rating, color: '#22c55e' }
                        ].map((rating, idx) => (
                            <div key={idx} style={{
                                marginBottom: '1rem',
                                padding: '0.75rem',
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '0.5rem'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#d1d5db' }}>{rating.label}</span>
                                    <span style={{ color: rating.color, fontWeight: 'bold', fontSize: '1.1rem' }}>
                                        {rating.value}/5
                                    </span>
                                </div>
                                <div style={{
                                    marginTop: '0.5rem',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    height: '8px',
                                    borderRadius: '4px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${(rating.value / 5) * 100}%`,
                                        height: '100%',
                                        background: rating.color,
                                        transition: 'width 0.3s'
                                    }} />
                                </div>
                                <div style={{ marginTop: '0.25rem', color: '#fbbf24' }}>
                                    {'★'.repeat(rating.value || 0)}{'☆'.repeat(5 - (rating.value || 0))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {(response.fav_1 || response.fav_2 || response.fav_3 || response.fav_4 || response.fav_5) && (
                        <div>
                            <h3 style={{ color: '#f3f4f6', marginBottom: '1rem' }}>💝 Student Favorites:</h3>
                            <div style={{
                                background: 'rgba(167, 139, 250, 0.1)',
                                padding: '1rem',
                                borderRadius: '0.5rem',
                                border: '1px solid rgba(167, 139, 250, 0.3)'
                            }}>
                                {[response.fav_1, response.fav_2, response.fav_3, response.fav_4, response.fav_5]
                                    .filter(Boolean)
                                    .map((fav, idx) => (
                                        <div key={idx} style={{
                                            padding: '0.5rem',
                                            marginBottom: idx < 4 ? '0.5rem' : 0,
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            borderRadius: '0.25rem',
                                            color: '#d1d5db'
                                        }}>
                                            {idx + 1}. {fav}
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    )}

                    <div style={{
                        marginTop: '1.5rem',
                        padding: '1rem',
                        background: 'rgba(59, 130, 246, 0.05)',
                        borderRadius: '0.5rem',
                        fontSize: '0.85rem',
                        color: '#9ca3af',
                        fontFamily: 'monospace'
                    }}>
                        <div>ID: {response.id}</div>
                        <div>Year: {response.review_year}</div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div style={styles.container}>
                <Navbar />
                <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                    <RefreshCw size={48} color="#60a5fa" style={{ margin: '0 auto 1rem', animation: 'spin 1s linear infinite' }} />
                    <div style={{ fontSize: '1.5rem', color: '#9ca3af' }}>Loading survey data...</div>
                    {debugInfo && (
                        <div style={{ ...styles.debugBox, maxWidth: '500px', margin: '1rem auto' }}>
                            {debugInfo}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.container}>
                <Navbar />
                <div style={styles.emptyState}>
                    <AlertCircle size={64} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
                    <h2 style={{ color: '#ef4444', marginBottom: '1rem' }}>Error Loading Data</h2>
                    <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>{error}</p>
                    <button style={styles.button} onClick={fetchSurveyData}>
                        <RefreshCw size={20} /> Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <Navbar />

            {/* Header */}
            <div style={styles.header}>
                <h1 style={styles.title}>📊 Advanced Coaching Survey Analytics {selectedYear}</h1>
                <p style={styles.subtitle}>
                    Complete analysis dashboard with advanced filtering, trends, and insights
                </p>

                <div style={styles.controls}>
                    <select 
                        style={styles.select}
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                    </select>

                    <button 
                        style={styles.button}
                        onClick={() => setViewMode(viewMode === 'overview' ? 'detailed' : 'overview')}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(96, 165, 250, 0.3)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(96, 165, 250, 0.2)'}
                    >
                        {viewMode === 'overview' ? <Eye size={20} /> : <BarChart3 size={20} />}
                        {viewMode === 'overview' ? 'View Details' : 'View Overview'}
                    </button>

                    <button 
                        style={{...styles.button, borderColor: '#22c55e', color: '#22c55e', background: 'rgba(34, 197, 94, 0.2)'}}
                        onClick={() => setShowFilters(!showFilters)}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(34, 197, 94, 0.3)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(34, 197, 94, 0.2)'}
                    >
                        <Filter size={20} />
                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                    </button>

                    <button 
                        style={{...styles.button, borderColor: '#a78bfa', color: '#a78bfa', background: 'rgba(167, 139, 250, 0.2)'}}
                        onClick={exportToCSV}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(167, 139, 250, 0.3)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(167, 139, 250, 0.2)'}
                    >
                        <Download size={20} />
                        Export CSV
                    </button>

                    <button 
                        style={styles.button}
                        onClick={fetchSurveyData}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(96, 165, 250, 0.3)'}
                        onMouseLeave={(e) => e.target.style.background = 'rgba(96, 165, 250, 0.2)'}
                    >
                        <RefreshCw size={20} />
                        Refresh
                    </button>
                </div>

                {/* NEW: Advanced Filter Section */}
                {showFilters && (
                    <div style={styles.filterSection}>
                        <h3 style={{ color: '#f3f4f6', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Filter size={20} /> Advanced Filters
                        </h3>
                        <div style={styles.filterGrid}>
                            <div>
                                <label style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                                    🔍 Search Favorites
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search in favorites..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={styles.input}
                                />
                            </div>

                            <div>
                                <label style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                                    ⭐ Minimum Rating
                                </label>
                                <select
                                    value={filterRating}
                                    onChange={(e) => setFilterRating(e.target.value)}
                                    style={styles.select}
                                >
                                    <option value="all">All Ratings</option>
                                    <option value="4">4+ Stars</option>
                                    <option value="3">3+ Stars</option>
                                    <option value="2">2+ Stars</option>
                                    <option value="1">1+ Stars</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                                    📊 Sort By
                                </label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    style={styles.select}
                                >
                                    <option value="date">Date</option>
                                    <option value="overall">Overall Rating</option>
                                    <option value="teacher">Teacher Rating</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ color: '#9ca3af', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                                    🔄 Order
                                </label>
                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    style={styles.select}
                                >
                                    <option value="desc">Descending</option>
                                    <option value="asc">Ascending</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ marginTop: '1rem', color: '#9ca3af', fontSize: '0.9rem' }}>
                            Showing {filteredAndSortedData.length} of {surveyData.length} responses
                        </div>
                    </div>
                )}
            </div>

            {surveyData.length === 0 ? (
                <div style={styles.emptyState}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>No Survey Responses</h2>
                    <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
                        No survey responses found for {selectedYear} yet.
                    </p>
                </div>
            ) : (
                <>
                    {/* Main Statistics Cards */}
                    <div style={styles.statsGrid}>
                        <div 
                            style={styles.statCard}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                e.currentTarget.style.borderColor = 'rgba(96, 165, 250, 0.3)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(96, 165, 250, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <Users size={32} color="#60a5fa" style={{ margin: '0 auto 1rem' }} />
                            <div style={styles.statValue}>{stats.totalResponses}</div>
                            <div style={styles.statLabel}>Total Responses</div>
                        </div>

                        <div 
                            style={styles.statCard}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                e.currentTarget.style.borderColor = 'rgba(251, 191, 36, 0.3)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(251, 191, 36, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <Star size={32} color="#fbbf24" style={{ margin: '0 auto 1rem' }} />
                            <div style={styles.statValue}>{stats.overallAvg}/5</div>
                            <div style={styles.statLabel}>Overall Rating</div>
                        </div>

                        <div 
                            style={styles.statCard}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(34, 197, 94, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <Target size={32} color="#22c55e" style={{ margin: '0 auto 1rem' }} />
                            <div style={styles.statValue}>
                                {((stats.satisfaction.excellent / stats.totalResponses) * 100).toFixed(0)}%
                            </div>
                            <div style={styles.statLabel}>Excellent Rating</div>
                        </div>

                        <div 
                            style={styles.statCard}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                e.currentTarget.style.borderColor = 'rgba(167, 139, 250, 0.3)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(167, 139, 250, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            <Award size={32} color="#a78bfa" style={{ margin: '0 auto 1rem' }} />
                            <div style={styles.statValue}>{stats.avgTeacherRating}/5</div>
                            <div style={styles.statLabel}>Teacher Rating</div>
                        </div>
                    </div>

                    {viewMode === 'overview' && (
                        <>
                            {/* NEW: Satisfaction Breakdown */}
                            <div style={{ maxWidth: '1400px', margin: '0 auto 2rem auto' }}>
                                <div style={styles.chartCard}>
                                    <h3 style={styles.chartTitle}>
                                        <Activity size={24} />
                                        Satisfaction Level Breakdown
                                    </h3>
                                    <div style={styles.satisfactionGrid}>
                                        {[
                                            { key: 'excellent', label: '🌟 Excellent', desc: '4.5+ stars', color: SATISFACTION_COLORS.excellent },
                                            { key: 'good', label: '👍 Good', desc: '3.5-4.5 stars', color: SATISFACTION_COLORS.good },
                                            { key: 'average', label: '😐 Average', desc: '2.5-3.5 stars', color: SATISFACTION_COLORS.average },
                                            { key: 'poor', label: '👎 Poor', desc: '<2.5 stars', color: SATISFACTION_COLORS.poor }
                                        ].map(item => (
                                            <div
                                                key={item.key}
                                                style={{
                                                    ...styles.satisfactionCard,
                                                    background: `${item.color}15`,
                                                    border: `2px solid ${item.color}`,
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                            >
                                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                                                    {stats.satisfaction[item.key]}
                                                </div>
                                                <div style={{ color: item.color, fontWeight: '600', marginBottom: '0.25rem' }}>
                                                    {item.label}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                                                    {item.desc}
                                                </div>
                                                <div style={{ fontSize: '0.9rem', color: '#d1d5db', marginTop: '0.5rem' }}>
                                                    {((stats.satisfaction[item.key] / stats.totalResponses) * 100).toFixed(1)}%
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* NEW: Detailed Metric Analysis */}
                            {metricAnalysis && (
                                <div style={{ maxWidth: '1400px', margin: '0 auto 3rem auto' }}>
                                    <h2 style={{ ...styles.chartTitle, marginBottom: '1.5rem' }}>
                                        <Zap size={24} />
                                        Detailed Metric Analysis
                                    </h2>
                                    <div style={styles.chartsGrid}>
                                        {Object.keys(metricAnalysis).map(key => {
                                            const metric = metricAnalysis[key];
                                            const total = Object.values(metric.breakdown).reduce((a, b) => a + b, 0);

                                            return (
                                                <div key={key} style={styles.metricCard}>
                                                    <div style={styles.metricHeader}>
                                                        <div style={styles.metricTitle}>
                                                            <span style={{ fontSize: '1.5rem' }}>{metric.icon}</span>
                                                            {metric.name}
                                                        </div>
                                                        <div style={{
                                                            ...styles.metricValue,
                                                            color: metric.color
                                                        }}>
                                                            {metric.avg}
                                                        </div>
                                                    </div>

                                                    <div style={styles.metricStats}>
                                                        <div style={styles.metricStat}>
                                                            <div style={{ fontSize: '1.2rem', color: '#22c55e', fontWeight: 'bold' }}>
                                                                {metric.max}
                                                            </div>
                                                            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                                                                Highest
                                                            </div>
                                                        </div>
                                                        <div style={styles.metricStat}>
                                                            <div style={{ fontSize: '1.2rem', color: '#ef4444', fontWeight: 'bold' }}>
                                                                {metric.min}
                                                            </div>
                                                            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                                                                Lowest
                                                            </div>
                                                        </div>
                                                        <div style={styles.metricStat}>
                                                            <div style={{ fontSize: '1.2rem', color: '#fbbf24', fontWeight: 'bold' }}>
                                                                ±{metric.stdDev}
                                                            </div>
                                                            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                                                                Std Dev
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div style={{ marginTop: '1rem' }}>
                                                        <div style={{ fontSize: '0.9rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
                                                            Rating Distribution:
                                                        </div>
                                                        <div style={styles.breakdownBar}>
                                                            {[5, 4, 3, 2, 1].map(rating => {
                                                                const count = metric.breakdown[rating];
                                                                const percentage = total > 0 ? (count / total) * 100 : 0;

                                                                return percentage > 0 ? (
                                                                    <div
                                                                        key={rating}
                                                                        style={{
                                                                            ...styles.breakdownSegment,
                                                                            width: `${percentage}%`,
                                                                            background: COLORS[5 - rating],
                                                                        }}
                                                                        title={`${rating}★: ${count} responses (${percentage.toFixed(1)}%)`}
                                                                    >
                                                                        {percentage > 10 && `${rating}★`}
                                                                    </div>
                                                                ) : null;
                                                            })}
                                                        </div>
                                                        <div style={{ 
                                                            display: 'flex', 
                                                            justifyContent: 'space-between',
                                                            marginTop: '0.5rem',
                                                            fontSize: '0.75rem',
                                                            color: '#9ca3af'
                                                        }}>
                                                            {[5, 4, 3, 2, 1].map(rating => (
                                                                <span key={rating}>
                                                                    {rating}★: {metric.breakdown[rating]}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Enhanced Charts Grid */}
                            <div style={styles.chartsGrid}>
                                {/* Radar Chart */}
                                <div style={styles.chartCard}>
                                    <h3 style={styles.chartTitle}>
                                        <Target size={20} />
                                        Performance Radar
                                    </h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <RadarChart data={radarData}>
                                            <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                            <PolarAngleAxis dataKey="metric" stroke="#9ca3af" />
                                            <PolarRadiusAxis angle={90} domain={[0, 5]} stroke="#9ca3af" />
                                            <Radar
                                                name="Ratings"
                                                dataKey="value"
                                                stroke="#60a5fa"
                                                fill="#60a5fa"
                                                fillOpacity={0.5}
                                            />
                                            <Tooltip 
                                                contentStyle={{ 
                                                    background: '#1f2937', 
                                                    border: '1px solid #374151',
                                                    borderRadius: '0.5rem',
                                                    color: '#f3f4f6'
                                                }} 
                                            />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Trend Over Time */}
                                {stats.trendData.length > 1 && (
                                    <div style={styles.chartCard}>
                                        <h3 style={styles.chartTitle}>
                                            <TrendingUp size={20} />
                                            Rating Trend Over Time
                                        </h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <ComposedChart data={stats.trendData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                                <XAxis dataKey="date" stroke="#9ca3af" />
                                                <YAxis yAxisId="left" domain={[0, 5]} stroke="#9ca3af" />
                                                <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" />
                                                <Tooltip 
                                                    contentStyle={{ 
                                                        background: '#1f2937', 
                                                        border: '1px solid #374151',
                                                        borderRadius: '0.5rem',
                                                        color: '#f3f4f6'
                                                    }} 
                                                />
                                                <Legend />
                                                <Area
                                                    yAxisId="right"
                                                    type="monotone"
                                                    dataKey="count"
                                                    fill="#a78bfa"
                                                    stroke="#a78bfa"
                                                    fillOpacity={0.3}
                                                    name="Responses"
                                                />
                                                <Line
                                                    yAxisId="left"
                                                    type="monotone"
                                                    dataKey="avgRating"
                                                    stroke="#60a5fa"
                                                    strokeWidth={3}
                                                    dot={{ fill: '#60a5fa', r: 5 }}
                                                    name="Avg Rating"
                                                />
                                            </ComposedChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}

                                {/* Top Favorites */}
                                {stats.topFavorites.length > 0 && (
                                    <div style={styles.chartCard}>
                                        <h3 style={styles.chartTitle}>
                                            <Award size={20} />
                                            Top 10 Student Favorites
                                        </h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <BarChart data={stats.topFavorites} layout="vertical">
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                                <XAxis type="number" stroke="#9ca3af" />
                                                <YAxis 
                                                    dataKey="name" 
                                                    type="category" 
                                                    stroke="#9ca3af" 
                                                    width={120}
                                                    tick={{ fontSize: 12 }}
                                                />
                                                <Tooltip 
                                                    contentStyle={{ 
                                                        background: '#1f2937', 
                                                        border: '1px solid #374151',
                                                        borderRadius: '0.5rem',
                                                        color: '#f3f4f6'
                                                    }}
                                                    formatter={(value, name, props) => [
                                                        `${value} votes (${props.payload.percentage}%)`,
                                                        'Count'
                                                    ]}
                                                />
                                                <Bar dataKey="count" fill="#a78bfa" radius={[0, 8, 8, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}

                                {/* Overall Satisfaction Pie */}
                                <div style={styles.chartCard}>
                                    <h3 style={styles.chartTitle}>
                                        <PieIcon size={20} />
                                        Overall Satisfaction Distribution
                                    </h3>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Excellent (4.5+)', value: stats.satisfaction.excellent, color: SATISFACTION_COLORS.excellent },
                                                    { name: 'Good (3.5-4.5)', value: stats.satisfaction.good, color: SATISFACTION_COLORS.good },
                                                    { name: 'Average (2.5-3.5)', value: stats.satisfaction.average, color: SATISFACTION_COLORS.average },
                                                    { name: 'Poor (<2.5)', value: stats.satisfaction.poor, color: SATISFACTION_COLORS.poor }
                                                ].filter(item => item.value > 0)}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={true}
                                                label={({ name, value, percent }) => 
                                                    `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                                                }
                                                outerRadius={80}
                                                dataKey="value"
                                            >
                                                {[
                                                    { name: 'Excellent (4.5+)', value: stats.satisfaction.excellent, color: SATISFACTION_COLORS.excellent },
                                                    { name: 'Good (3.5-4.5)', value: stats.satisfaction.good, color: SATISFACTION_COLORS.good },
                                                    { name: 'Average (2.5-3.5)', value: stats.satisfaction.average, color: SATISFACTION_COLORS.average },
                                                    { name: 'Poor (<2.5)', value: stats.satisfaction.poor, color: SATISFACTION_COLORS.poor }
                                                ].filter(item => item.value > 0).map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ 
                                                    background: '#1f2937', 
                                                    border: '1px solid #374151',
                                                    borderRadius: '0.5rem',
                                                    color: '#f3f4f6'
                                                }} 
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </>
                    )}

                    {viewMode === 'detailed' && (
                        <>
                            <h2 style={{ 
                                ...styles.chartTitle, 
                                maxWidth: '1400px', 
                                margin: '0 auto 1.5rem auto',
                                fontSize: '1.5rem'
                            }}>
                                <Eye size={24} />
                                Individual Responses ({filteredAndSortedData.length})
                            </h2>
                            <div style={styles.detailsGrid}>
                                {filteredAndSortedData.map((response, index) => {
                                    const overallAvg = ((response.teacher_rating || 0) + (response.coaching_experience_rating || 0) + 
                                                       (response.facilities_rating || 0) + (response.personal_growth_rating || 0)) / 4;

                                    return (
                                        <div 
                                            key={response.id} 
                                            style={styles.responseCard}
                                            onClick={() => setSelectedResponse(response)}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                                e.currentTarget.style.borderColor = 'rgba(96, 165, 250, 0.3)';
                                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(96, 165, 250, 0.2)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                                e.currentTarget.style.boxShadow = 'none';
                                            }}
                                        >
                                            <div style={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                marginBottom: '1rem',
                                                paddingBottom: '1rem',
                                                borderBottom: '2px solid rgba(96, 165, 250, 0.2)'
                                            }}>
                                                <span style={{ fontWeight: 'bold', color: '#60a5fa', fontSize: '1.1rem' }}>
                                                    Response #{index + 1}
                                                </span>
                                                <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                                                    {new Date(response.created_at).toLocaleDateString('en-IN', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: 'numeric'
                                                    })}
                                                </span>
                                            </div>

                                            <div style={{
                                                background: 'rgba(96, 165, 250, 0.1)',
                                                padding: '1rem',
                                                borderRadius: '0.5rem',
                                                marginBottom: '1rem',
                                                textAlign: 'center'
                                            }}>
                                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa' }}>
                                                    {overallAvg.toFixed(2)}
                                                </div>
                                                <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                                                    Overall Average
                                                </div>
                                            </div>

                                            <div style={styles.ratingRow}>
                                                <span style={{ color: '#9ca3af' }}>👨‍🏫 Teacher</span>
                                                <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>
                                                    {'★'.repeat(response.teacher_rating || 0)}{'☆'.repeat(5 - (response.teacher_rating || 0))}
                                                    {' '}{response.teacher_rating}/5
                                                </span>
                                            </div>

                                            <div style={styles.ratingRow}>
                                                <span style={{ color: '#9ca3af' }}>📚 Experience</span>
                                                <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>
                                                    {'★'.repeat(response.coaching_experience_rating || 0)}{'☆'.repeat(5 - (response.coaching_experience_rating || 0))}
                                                    {' '}{response.coaching_experience_rating}/5
                                                </span>
                                            </div>

                                            <div style={styles.ratingRow}>
                                                <span style={{ color: '#9ca3af' }}>🏢 Facilities</span>
                                                <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>
                                                    {'★'.repeat(response.facilities_rating || 0)}{'☆'.repeat(5 - (response.facilities_rating || 0))}
                                                    {' '}{response.facilities_rating}/5
                                                </span>
                                            </div>

                                            <div style={styles.ratingRow}>
                                                <span style={{ color: '#9ca3af' }}>🌱 Growth</span>
                                                <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>
                                                    {'★'.repeat(response.personal_growth_rating || 0)}{'☆'.repeat(5 - (response.personal_growth_rating || 0))}
                                                    {' '}{response.personal_growth_rating}/5
                                                </span>
                                            </div>

                                            {(response.fav_1 || response.fav_2 || response.fav_3) && (
                                                <div style={{
                                                    marginTop: '1rem',
                                                    padding: '0.75rem',
                                                    background: 'rgba(167, 139, 250, 0.1)',
                                                    borderRadius: '0.5rem',
                                                    fontSize: '0.85rem',
                                                    color: '#d1d5db'
                                                }}>
                                                    <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#a78bfa' }}>
                                                        💝 Favorites:
                                                    </div>
                                                    {[response.fav_1, response.fav_2, response.fav_3]
                                                        .filter(Boolean)
                                                        .slice(0, 3)
                                                        .map((fav, idx) => (
                                                            <div key={idx}>• {fav}</div>
                                                        ))
                                                    }
                                                    {(response.fav_4 || response.fav_5) && (
                                                        <div style={{ marginTop: '0.5rem', color: '#60a5fa', fontSize: '0.8rem' }}>
                                                            + more...
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <div style={{
                                                marginTop: '1rem',
                                                padding: '0.5rem',
                                                background: 'rgba(96, 165, 250, 0.05)',
                                                borderRadius: '0.25rem',
                                                textAlign: 'center',
                                                fontSize: '0.8rem',
                                                color: '#60a5fa',
                                                cursor: 'pointer'
                                            }}>
                                                👁️ Click to view full details
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </>
            )}

            {/* Response Detail Modal */}
            {selectedResponse && (
                <ResponseDetailModal 
                    response={selectedResponse} 
                    onClose={() => setSelectedResponse(null)} 
                />
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                select:focus, input:focus {
                    border-color: #60a5fa !important;
                    box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.2);
                }

                @media (max-width: 768px) {
                    .recharts-wrapper {
                        font-size: 0.75rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
