import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

const YearlySurvey = () => {
    // Bacho ke Interests (Hindi + Icons)
const interests = [
    { n: "नयी चीज़ें सीखना 💡", id: "learning" },
    { n: "विज्ञान के प्रयोग 🧪", id: "science" },
    { n: "होमवर्क समय पर पूरा करना ✅", id: "tasks" },
    { n: "क्लास में सवाल पूछना 🙋‍♂️", id: "questions" },
    { n: "ड्राइंग और क्रिएटिविटी 🎨", id: "art" },
    { n: "किताबें और कहानियाँ पढ़ना 📚", id: "reading" },
    { n: "खाना बनाना ", id: "cooking-food" },
    { n: "दोस्तों के साथ बाहर खेलना  👥", id: "group_study" },
    { n: "स्कूल जाना 🏫", id: "puzzles" },
    { n: "मोबाईल देखना ", id: "see-mobile"}
];
    const [step, setStep] = useState(0); 
    const [ratings, setRatings] = useState({ teacher: 5, coaching: 5, infra: 5, growth: 5 });
    const [favs, setFavs] = useState([]); 
    const [loading, setLoading] = useState(false);

    // Mood & Color Feedback Logic
    const getMoodInfo = (val) => {
        if (val <= 3) return { e: "😟", c: "#FF4B2B", t: "सुधार की ज़रूरत है" };
        if (val <= 6) return { e: "😐", c: "#FDC830", t: "ठीक रहा, पर और अच्छा हो सकता है" };
        if (val <= 8) return { e: "😊", c: "#00b09b", t: "बहुत ही बढ़िया साल रहा!" };
        return { e: "🤩", c: "#00d2ff", t: "एकदम लाजवाब अनुभव!" };
    };

    const handleNext = () => setStep(step + 1);

    const toggleFav = (name) => {
        if (favs.includes(name)) setFavs(favs.filter(i => i !== name));
        else if (favs.length < 5) setFavs([...favs, name]);
    };

    const submitSurvey = async () => {
        setLoading(true);
        try {
            const { error } = await supabase.from('yearly_coaching_survey').insert([{
                review_year: "2025",
                teacher_rating: ratings.teacher,
                coaching_experience_rating: ratings.coaching,
                facilities_rating: ratings.infra,
                personal_growth_rating: ratings.growth,
                fav_1: favs[0], fav_2: favs[1], fav_3: favs[2], fav_4: favs[3], fav_5: favs[4]
            }]);

            if (error) throw error;
            confetti({ particleCount: 250, spread: 100, origin: { y: 0.6 } });
            setStep(6);
            
            // 3 Second Auto-Reset for Next Student
            setTimeout(() => {
                setStep(0);
                setRatings({ teacher: 5, coaching: 5, infra: 5, growth: 5 });
                setFavs([]);
                setLoading(false);
            }, 3000);
        } catch (err) {
            alert("Error: " + err.message);
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <AnimatePresence mode="wait">
                {/* START SCREEN */}
                {step === 0 && (
                    <motion.div key="intro" initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} style={styles.card}>
                        <div style={{fontSize:'5rem'}}>🗓️</div>
                        <h1 style={styles.title}>सालाना फीडबैक - 2025</h1>
                        <p style={styles.subtitle}>नमस्ते! इस पूरे साल का आपका अनुभव हमारे लिए बहुत कीमती है।</p>
                        <motion.button whileTap={{scale:0.9}} onClick={() => setStep(1)} style={styles.btnFull}>शुरू करें ➔</motion.button>
                    </motion.div>
                )}

                {/* YEARLY RATINGS (1-4) */}
                {step >= 1 && step <= 4 && (
                    <motion.div key={`step${step}`} initial={{x:50, opacity:0}} animate={{x:0, opacity:1}} exit={{x:-50, opacity:0}} style={styles.card}>
                        <div style={styles.badge}>सवाल {step} / 5</div>
                        <h2 style={styles.question}>
                            {step === 1 && "इस पूरे साल आपके टीचर्स (Teachers) का साथ कैसा रहा?"}
                            {step === 2 && "साल भर कोचिंग में आपको कैसा महसूस हुआ (Overall Experience)?"}
                            {step === 3 && "कोचिंग की सुविधाओं (Lights, Class, Benches) से आप कितने खुश हैं?"}
                            {step === 4 && "इस साल आपने अपनी पढ़ाई में कितनी तरक्की महसूस की?"}
                        </h2>

                        <motion.div key={Object.values(ratings)[step-1]} initial={{scale:0.5}} animate={{scale:1}} style={{fontSize:'6.5rem', margin:'20px 0'}}>
                            {getMoodInfo(Object.values(ratings)[step-1]).e}
                        </motion.div>

                        <div style={{fontSize:'1.3rem', fontWeight:'800', color: getMoodInfo(Object.values(ratings)[step-1]).c}}>
                            {Object.values(ratings)[step-1]} - {getMoodInfo(Object.values(ratings)[step-1]).t}
                        </div>

                        <input 
                            type="range" min="1" max="10" 
                            value={Object.values(ratings)[step-1]}
                            onChange={(e) => {
                                const keys = ['teacher', 'coaching', 'infra', 'growth'];
                                setRatings({...ratings, [keys[step-1]]: Number(e.target.value)});
                            }}
                            className="kids-slider"
                            style={{ '--c': getMoodInfo(Object.values(ratings)[step-1]).c }}
                        />

                        <button onClick={handleNext} style={styles.btnNext}>अगला (Next) ➔</button>
                    </motion.div>
                )}

                {/* YEARLY INTERESTS (STEP 5) */}
                {step === 5 && (
                    <motion.div key="interests" initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} style={styles.card}>
                        <h2 style={styles.question}>इस साल आपको सबसे ज़्यादा क्या करना पसंद आया?</h2>
                        <p style={{color:'#777', marginBottom:'15px'}}>अपनी 5 पसंद चुनें (जो सबसे अच्छी लगे उसे पहले)</p>

                        <div style={styles.grid}>
                            {interests.map((item) => (
                                <button 
                                    key={item.id}
                                    onClick={() => toggleFav(item.n)}
                                    style={{
                                        ...styles.gridBtn,
                                        background: favs.includes(item.n) ? '#00b09b' : '#1a1a1a',
                                        borderColor: favs.includes(item.n) ? '#fff' : '#333'
                                    }}
                                >
                                    {item.n}
                                    {favs.includes(item.n) && <div style={styles.rank}>{favs.indexOf(item.n)+1}</div>}
                                </button>
                            ))}
                        </div>

                        <button 
                            disabled={favs.length < 1 || loading}
                            onClick={submitSurvey}
                            style={{...styles.btnNext, background: favs.length > 0 ? '#fff' : '#333', color: favs.length > 0 ? '#000' : '#888'}}
                        >
                            {loading ? "सुरक्षित किया जा रहा है..." : "रिपोर्ट सबमिट करें ✅"}
                        </button>
                    </motion.div>
                )}

                {/* SUCCESS SCREEN */}
                {step === 6 && (
                    <motion.div key="finish" initial={{scale:0.8}} animate={{scale:1}} style={styles.card}>
                        <div style={{fontSize:'6rem'}}>✨</div>
                        <h1 style={styles.title}>शानदार साल!</h1>
                        <p>आपका फीडबैक सुरक्षित कर लिया गया है। शुक्रिया!</p>
                        <div className="reset-bar"></div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .kids-slider { -webkit-appearance: none; width: 100%; height: 15px; border-radius: 10px; background: #222; outline: none; margin: 40px 0; }
                .kids-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 38px; height: 38px; border-radius: 50%; background: #fff; cursor: pointer; border: 5px solid var(--c); box-shadow: 0 0 15px var(--c); }
                .reset-bar { height: 4px; background: #00d2ff; width: 100%; margin-top: 30px; border-radius: 10px; animation: shrink 3s linear; }
                @keyframes shrink { from { width: 100%; } to { width: 0%; } }
            `}</style>
        </div>
    );
};

const styles = {
    container: { minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'system-ui' },
    card: { background: '#121212', padding: '40px 30px', borderRadius: '40px', width: '100%', maxWidth: '450px', textAlign: 'center', color: '#fff', border: '1px solid #222', boxShadow: '0 25px 60px rgba(0,0,0,0.7)' },
    title: { fontSize: '2.5rem', fontWeight: '900', margin: '20px 0' },
    subtitle: { color: '#888', marginBottom: '30px', lineHeight: '1.5' },
    btnFull: { width: '100%', padding: '22px', borderRadius: '25px', border: 'none', background: '#fff', color: '#000', fontSize: '1.3rem', fontWeight: '800', cursor: 'pointer' },
    btnNext: { width: '100%', padding: '20px', borderRadius: '20px', border: 'none', background: '#333', color: '#fff', fontSize: '1.2rem', fontWeight: '800', cursor: 'pointer', marginTop: '20px' },
    question: { fontSize: '1.6rem', fontWeight: '700', margin: '15px 0', lineHeight: '1.4' },
    badge: { fontSize: '0.8rem', color: '#555', letterSpacing: '2px', textTransform: 'uppercase' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', margin: '20px 0', maxHeight: '320px', overflowY: 'auto', padding: '5px' },
    gridBtn: { padding: '15px 10px', borderRadius: '15px', border: '2px solid transparent', color: '#fff', fontSize: '0.9rem', cursor: 'pointer', position: 'relative', textAlign: 'center', fontWeight: 'bold' },
    rank: { position: 'absolute', top: '-10px', right: '-10px', background: '#fff', color: '#000', width: '28px', height: '28px', borderRadius: '50%', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }
};

export default YearlySurvey;