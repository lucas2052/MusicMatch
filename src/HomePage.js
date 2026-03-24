import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
    const [songCount, setSongCount] = useState(0);
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (!user.username) {
            navigate('/login');
            return;
        }

        const fetchSongCount = async () => {
            try {
                const response = await fetch(`http://localhost:3001/api/user-songs?username=${user.username}`);
                const data = await response.json();
                setSongCount(data.length);
            } catch (error) {
                console.error("Failed to retrieve song count", error);
            }
        };
        fetchSongCount();
    }, [user.username, navigate]);


    const handleLogout = () => {
        localStorage.removeItem('user'); 
        navigate('/login'); 
    };

return (
        <div style={{ ...containerStyle, position: 'relative', minHeight: '100vh', backgroundColor: '#121212' }}>
            
            {/* --- Logout Button --- */}
            <button onClick={handleLogout} style={logoutBtnStyle}>
                Log Out
            </button>

            <div style={{ textAlign: 'center' }}>
                <h1 style={{ color: '#ffffff', fontSize: '2.5rem', marginBottom: '10px' }}>
                    Welcome back, {user?.username}!
                </h1>
                <p style={{ color: '#b3b3b3', fontSize: '1.1rem' }}>
                    You have uploaded <span style={{ color: '#1DB954', fontWeight: 'bold' }}>{songCount}</span> {songCount === 1 ? 'song' : 'songs'}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '320px', margin: '40px auto' }}>
                    
                    <button onClick={() => navigate('/upload')} style={btnStyle}>
                        ➕ Upload Song Manually
                    </button>

                    {/* --- View My Library --- */}
                    <button onClick={() => navigate('/my-songs')} style={{...btnStyle, border: '1px solid #555', backgroundColor: 'transparent'}}>
                        📂 View My Library
                    </button>
                    
                    <button onClick={() => alert('Spotify integration coming soon...')} style={{...btnStyle, backgroundColor: '#1DB954'}}>
                        🎵 Import Spotify Playlist
                    </button>

                    <button 
                        onClick={() => navigate('/match')} 
                        disabled={songCount < 5}
                        style={{
                            ...btnStyle, 
                            backgroundColor: songCount < 5 ? '#333' : '#1DB954',
                            color: songCount < 5 ? '#777' : 'white',
                            opacity: songCount < 5 ? 0.6 : 1,
                            border: songCount < 5 ? '1px solid #444' : 'none',
                            transform: songCount < 5 ? 'scale(1)' : 'scale(1.05)',
                            cursor: songCount < 5 ? 'not-allowed' : 'pointer',
                            fontWeight: 'bold',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {songCount < 5 
                            ? `Upload ${5 - songCount} more to unlock` 
                            : '🔥 Find My Match Now'}
                    </button>
                </div>
            </div>
        </div>
    );
}


const containerStyle = {
    backgroundColor: '#121212',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '20px'
};

const btnStyle = { 
    padding: '15px', 
    fontSize: '16px', 
    borderRadius: '50px',
    border: 'none', 
    color: 'white', 
    backgroundColor: '#282828', 
    cursor: 'pointer',
    transition: 'all 0.3s'
};

const logoutBtnStyle = {
    position: 'absolute',
    top: '20px',
    right: '20px',
    padding: '8px 16px',
    backgroundColor: '#333',
    color: '#b3b3b3',
    border: '1px solid #444',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
};

export default HomePage;