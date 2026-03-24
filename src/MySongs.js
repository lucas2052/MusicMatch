import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function MySongs() {
    const [songs, setSongs] = useState([]);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchSongs = async () => {
            const response = await fetch(`http://localhost:3001/api/user-songs?username=${user.username}`);
            const data = await response.json();
            setSongs(data);
        };
        fetchSongs();
    }, [user.username]);

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <h2 style={{ color: '#1DB954' }}>My Music Library</h2>
                <p style={{ color: '#b3b3b3' }}>Total Songs: {songs.length} </p>
                
                <div style={listStyle}>
                    {songs.length > 0 ? songs.map(song => (
                        <div key={song.id} style={songItemStyle}>
                            <span style={{ fontWeight: 'bold' }}>{song.title}</span>
                            <span style={{ color: '#b3b3b3', fontSize: '12px' }}> - {song.artist}</span>
                        </div>
                    )) : <p>No songs available</p>}
                </div>

                <button onClick={() => navigate('/home')} style={backButtonStyle}>
                    ← Back to Home
                </button>
            </div>
        </div>
    );
}


const containerStyle = { display: 'flex', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#121212', padding: '20px' };
const cardStyle = { backgroundColor: '#181818', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '500px' };
const listStyle = { marginTop: '20px', textAlign: 'left' };
const songItemStyle = { padding: '10px', borderBottom: '1px solid #333', color: 'white' };
const backButtonStyle = { marginTop: '30px', background: 'none', border: 'none', color: '#1DB954', cursor: 'pointer', fontSize: '16px' };

export default MySongs;