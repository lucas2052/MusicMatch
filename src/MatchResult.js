import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MatchResult() {
    const [result, setResult] = useState(null);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        fetch(`http://localhost:3001/api/match?username=${user.username}`)
            .then(res => res.json())
            .then(data => setResult(data));
    }, [user.username]);

    const getInterpretation = (energy) => {
        if (energy > 0.7) return "Passionate and explosive,you are a natural master of rhythm!！";
        if (energy < 0.4) return "Elegant and reserved,you tend to find resonance in quiet melodies.";
        return "Balanced and versatile,you can find your comfort zone across different genres.";
    };

    if (!result) return <div style={containerStyle}>Analyzing your musical DNA...</div>;

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <h2 style={{ color: '#1DB954' }}>Music Personality Report</h2>
                <div style={statBoxStyle}>
                    <p>Average Energy Score: <strong>{result.myStats.energy}</strong></p>
                    <p>Average Sharpness Score: <strong>{result.myStats.sharpness}</strong></p>
                </div>
                <p style={{ fontStyle: 'italic', margin: '20px 0', lineHeight: '1.6' }}>
                    "{getInterpretation(result.myStats.energy)}"
                </p>
                
                <hr style={{ borderColor: '#333', margin: '20px 0' }} />
                
                <h3>Find Your Soul Match</h3>
                <div style={matchBoxStyle}>
                    <span style={{ fontSize: '24px' }}>🔥</span>
                    <div>
                        <p style={{ margin: 0 }}> Find Your Match: <strong>{result.matchWith}</strong></p>
                        <p style={{ margin: 0, color: '#1DB954', fontWeight: 'bold' }}>
                          Match Rate:{result.score}%
                        </p>
                    </div>
                </div>

                <button onClick={() => navigate('/home')} style={backButtonStyle}>Back to Home</button>
            </div>
        </div>
    );
}


const containerStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#121212', color: 'white', padding: '20px' };
const cardStyle = { backgroundColor: '#181818', padding: '40px', borderRadius: '16px', textAlign: 'center', width: '100%', maxWidth: '450px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' };
const statBoxStyle = { backgroundColor: '#282828', padding: '15px', borderRadius: '8px', margin: '20px 0' };
const matchBoxStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px', backgroundColor: '#1DB95422', padding: '20px', borderRadius: '12px', border: '1px solid #1DB954' };
const backButtonStyle = { marginTop: '30px', background: 'none', border: 'none', color: '#b3b3b3', cursor: 'pointer', textDecoration: 'underline' };

export default MatchResult;