import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

const SurveyForm = () => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async () => {
        if (rating === 0) return;
        setLoading(true);
        setError(null);

        try {
            const { data, error } = await supabase
                .from('coaching_ratings')
                .insert([
                    {
                        rating: rating,
                        form_id: 'coaching_feedback_v1',
                        // created_at is auto-handled by Supabase
                    },
                ]);

            if (error) throw error;
            setSubmitted(true);
        } catch (err) {
            console.error('Error submitting rating:', err);
            setError('Failed to submit. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        container: {
            padding: '4rem 0',
            display: 'flex',
            justifyContent: 'center',
        },
        card: {
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '1.5rem',
            padding: '3rem',
            maxWidth: '500px',
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        },
        title: {
            fontSize: '2rem',
            fontWeight: '700',
            marginBottom: '1rem',
        },
        description: {
            color: 'var(--color-text-secondary)',
            marginBottom: '2rem',
        },
        stars: {
            display: 'flex',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: '2rem',
        },
        star: {
            fontSize: '2.5rem',
            cursor: 'pointer',
            transition: 'transform 0.2s, color 0.2s',
            background: 'none',
            border: 'none',
            outline: 'none',
        },
        button: {
            width: '100%',
            marginTop: '1rem',
        }
    };

    return (
        <section id="survey" style={styles.container}>
            <div style={styles.card}>
                {!submitted ? (
                    <>
                        <h2 style={styles.title}>How was your experience?</h2>
                        <p style={styles.description}>
                            Rate our coaching session. Your feedback helps us improve and is completely anonymous.
                        </p>

                        <div style={styles.stars}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    style={{
                                        ...styles.star,
                                        color: star <= (hover || rating) ? '#fbbf24' : '#4b5563',
                                        transform: star <= hover ? 'scale(1.1)' : 'scale(1)',
                                    }}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(rating)}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        {error && <p style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</p>}

                        <button
                            className="btn-primary"
                            style={{ ...styles.button, opacity: rating === 0 || loading ? 0.5 : 1, cursor: rating === 0 || loading ? 'not-allowed' : 'pointer' }}
                            onClick={handleSubmit}
                            disabled={rating === 0 || loading}
                        >
                            {loading ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </>
                ) : (
                    <div style={{ padding: '2rem 0' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Thank You!</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>
                            Your feedback has been recorded anonymously.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default SurveyForm;
