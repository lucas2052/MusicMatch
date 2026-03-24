import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:3001/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (response.ok) {

                localStorage.setItem('user', JSON.stringify(data.user));
                alert('Login successful! Redirecting to Home...');
                navigate('/home');
            } else {
                setMessage(data.message);
            }
        } catch (error) {
            setMessage('Failed to connect to the server');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center' }}>
            <h2>Login MusicMatch</h2>
            <form onSubmit={handleSubmit}>
                <input 
                    type="text" placeholder="User Name" 
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    style={{ display: 'block', width: '100%', marginBottom: '10px', padding: '10px' }}
                />
                <input 
                    type="password" placeholder="password" 
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    style={{ display: 'block', width: '100%', marginBottom: '10px', padding: '10px' }}
                />
                <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '5px' }}>
                    Login
                </button>
            </form>
            {message && <p style={{ color: 'red' }}>{message}</p>}
            <p onClick={() => navigate('/register')} style={{ cursor: 'pointer', color: 'blue' }}>No Account? Sing In</p>
        </div>
    );
}

export default Login;