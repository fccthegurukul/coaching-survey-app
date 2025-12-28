import React from 'react';

const Home = () => {
    const styles = {
        section: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            paddingTop: '80px', // for navbar
            position: 'relative',
            overflow: 'hidden',
        },
        bgObject: {
            position: 'absolute',
            width: '600px',
            height: '600px',
            background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, rgba(0,0,0,0) 70%)',
            top: '-10%',
            right: '-10%',
            zIndex: -1,
            borderRadius: '50%',
            filter: 'blur(60px)',
        },
        bgObject2: {
            position: 'absolute',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, rgba(0,0,0,0) 70%)',
            bottom: '10%',
            left: '-5%',
            zIndex: -1,
            borderRadius: '50%',
            filter: 'blur(60px)',
        },
        content: {
            maxWidth: '600px',
        },
        title: {
            fontSize: '4rem',
            lineHeight: '1.1',
            fontWeight: '800',
            marginBottom: '1.5rem',
            letterSpacing: '-0.02em',
        },
        subtitle: {
            fontSize: '1.25rem',
            color: 'var(--color-text-secondary)',
            marginBottom: '2.5rem',
            maxWidth: '480px',
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem',
            padding: '4rem 0',
        }
    };

    return (
        <>
            <section style={styles.section}>
                <div style={styles.bgObject} />
                <div style={styles.bgObject2} />

                <div className="container">
                    <div style={styles.content}>
                        <h1 style={styles.title}>
                            Build the <br />
                            <span className="text-gradient">Future Today</span>
                        </h1>
                        <p style={styles.subtitle}>
                            Experience the next generation of web design. Fast, responsive, and breathtakingly beautiful.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn-primary">Start Building</button>
                            <button className="glass-card" style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', cursor: 'pointer', fontWeight: '600' }}>
                                Learn More
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container" style={{ paddingBottom: '4rem' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>Why Choose Us</h2>
                <div style={styles.grid}>
                    <div className="glass-card">
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Lighting Fast</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Optimized for speed and performance, ensuring your users never wait.</p>
                    </div>
                    <div className="glass-card">
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Premium Design</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Crafted with attention to detail, modern aesthetics, and fluid animations.</p>
                    </div>
                    <div className="glass-card">
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Secure Core</h3>
                        <p style={{ color: 'var(--color-text-secondary)' }}>Built on a foundation of security best practices to keep your data safe.</p>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
