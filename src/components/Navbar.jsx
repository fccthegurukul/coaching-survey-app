import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const styles = {
        nav: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            padding: '1.5rem 0',
            transition: 'all 0.3s ease',
            zIndex: 1000,
            background: scrolled ? 'rgba(10, 10, 10, 0.8)' : 'transparent',
            backdropFilter: scrolled ? 'blur(10px)' : 'none',
            borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
        },
        container: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        logo: {
            fontSize: '1.5rem',
            fontWeight: '700',
            letterSpacing: '-0.05em',
        },
        links: {
            display: 'flex',
            gap: '2rem',
        },
        link: {
            fontSize: '0.9rem',
            fontWeight: '500',
            opacity: 0.8,
            transition: 'opacity 0.2s',
        },
    };

    return (
        <nav style={styles.nav}>
            <div className="container" style={styles.container}>
                <div style={styles.logo}>
                    FCC <span className="text-gradient">THE GURUKUL</span>
                </div>
                <div style={styles.links}>
                    <a href="#" style={styles.link} onClick={() => navigate('/')}>Home</a>
                    <a href="#" style={styles.link} onClick={() => navigate('/teachers')}>Teachers</a>
                    <a href="#" style={styles.link} onClick={() => navigate('/admin')}>Admin</a>
                    <a href="#" style={styles.link}>Features</a>
                    <a href="#" style={styles.link}>About</a>
                    <a href="#" style={styles.link}>Contact</a>
                </div>
                <button
                    className="btn-primary"
                    style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
                    onClick={() => navigate('/feedback')}
                >
                    Give Feedback
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
