import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function UploadSong() {
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    // --- 逻辑部分：处理上传 ---
    const handleUpload = async (e) => {
        e.preventDefault();

        const userString = localStorage.getItem('user');
        if (!userString) {
            alert('Please log in first!');
            navigate('/login');
            return;
        }

        const user = JSON.parse(userString);
        const username = user.username;

        const formData = new FormData();
        formData.append('username', username);
        formData.append('title', title);
        formData.append('artist', artist);
        formData.append('musicFile', selectedFile); 

        setMessage('Uploading, please wait...');

        try {
            const response = await fetch('http://localhost:3001/api/upload-song', {
                method: 'POST',
                body: formData, 
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(`✅ Upload successful！"${title}"Saved to your library.`);
                setTitle('');
                setArtist('');
                setSelectedFile(null);
            } else {
                setMessage('❌ Upload failed:' + data.message);
            }
        } catch (error) {
            console.error("Upload error:", error);
            setMessage('❌ Unable to connect to the server');
        }
    };

    // --- 渲染部分：用户看到的界面 ---
    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                <h2 style={{ color: '#1DB954', marginBottom: '10px' }}>🎵 Upload your music</h2>
                <p style={{ color: '#b3b3b3', fontSize: '14px', marginBottom: '25px' }}>
                    Upload MP3/WAV，Start your music matching journey.
                </p>
                
                <form onSubmit={handleUpload}>
                    <input 
                        type="text" placeholder="SONG NAME" value={title}
                        onChange={(e) => setTitle(e.target.value)} required
                        style={inputStyle}
                    />
                    <input 
                        type="text" placeholder="ARTIST / SONGER" value={artist}
                        onChange={(e) => setArtist(e.target.value)}
                        style={inputStyle}
                    />

                    {/* 模拟文件上传框 */}
                    <div style={uploadBoxStyle}>
                        <label style={{ display: 'block', cursor: 'pointer' }}>
                            <span style={{ fontSize: '24px' }}>📁</span>
                            <p style={{ margin: '5px 0', fontSize: '14px', color: '#ccc' }}>
                                {selectedFile ? selectedFile.name : "Click to select an audio file"}
                            </p>
                            <input 
                                type="file" accept=".mp3, .wav, .m4a, .ogg" 
                                onChange={(e) => setSelectedFile(e.target.files[0])}
                                required style={{ display: 'none' }} 
                            />
                        </label>
                    </div>

                    <button type="submit" style={buttonStyle}>Confirm Upload</button>
                </form>

                {message && <p style={messageStyle}>{message}</p>}
                
                <button onClick={() => navigate('/home')} style={backButtonStyle}>
                    ← Back to Home
                </button>
            </div>
        </div>
    );
}

// --- 样式对象 (保持在文件末尾即可) ---
const containerStyle = {
    display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#121212'
};

const cardStyle = {
    backgroundColor: '#181818', padding: '40px', borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.5)', width: '100%', maxWidth: '400px', textAlign: 'center'
};

const inputStyle = {
    width: '100%', padding: '12px', marginBottom: '15px', backgroundColor: '#282828',
    border: '1px solid #333', borderRadius: '4px', color: 'white', outline: 'none', boxSizing: 'border-box'
};

const uploadBoxStyle = {
    border: '2px dashed #333', borderRadius: '8px', padding: '20px', marginBottom: '20px',
    cursor: 'pointer', backgroundColor: '#282828'
};

const buttonStyle = {
    width: '100%', padding: '14px', backgroundColor: '#1DB954', color: 'white',
    border: 'none', borderRadius: '50px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer'
};

const messageStyle = { marginTop: '20px', fontSize: '14px', color: '#1DB954' };

const backButtonStyle = {
    marginTop: '20px', background: 'none', border: 'none', color: '#b3b3b3', cursor: 'pointer', textDecoration: 'underline'
};

export default UploadSong;