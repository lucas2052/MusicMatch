import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registration successful! Please log in.");
        navigate('/login');
      } else {
        setError(data.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError("Cannot connect to server. Please check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={headerStyle}>Create Account</h2>
        
        {error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={formStyle}>
          <div style={inputGroupStyle}>
            <label style={labelStyle}>Username</label>
            <input
              type="text"
              name="username"
              required
              placeholder="Enter your username"
              style={inputStyle}
              value={formData.username}
              onChange={handleChange}
            />
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              name="password"
              required
              placeholder="Create a password"
              style={inputStyle}
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              required
              placeholder="Repeat your password"
              style={inputStyle}
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
                ...submitBtnStyle,
                opacity: loading ? 0.6 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Processing...' : 'Sign Up'}
          </button>
        </form>

        <p style={footerTextStyle}>
          Already have an account? <Link to="/login" style={linkStyle}>Log in here</Link>
        </p>
      </div>
    </div>
  );
};

// --- Spotify Style Objects ---
const containerStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  backgroundColor: '#121212', // Pure Dark
  color: 'white'
};

const cardStyle = {
  backgroundColor: '#181818',
  padding: '40px',
  borderRadius: '12px',
  width: '100%',
  maxWidth: '400px',
  boxShadow: '0 15px 35px rgba(0,0,0,0.5)',
  textAlign: 'center'
};

const headerStyle = {
  fontSize: '28px',
  fontWeight: 'bold',
  marginBottom: '30px',
  color: '#ffffff'
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px'
};

const inputGroupStyle = {
  textAlign: 'left'
};

const labelStyle = {
  display: 'block',
  fontSize: '14px',
  fontWeight: 'bold',
  marginBottom: '8px',
  color: '#b3b3b3'
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '4px',
  border: '1px solid #727272',
  backgroundColor: '#121212',
  color: 'white',
  boxSizing: 'border-box',
  outline: 'none',
  fontSize: '16px'
};

const errorStyle = {
  backgroundColor: '#e91429',
  color: 'white',
  padding: '10px',
  borderRadius: '4px',
  marginBottom: '20px',
  fontSize: '14px'
};

const submitBtnStyle = {
  backgroundColor: '#1DB954', // Spotify Green
  color: 'black',
  padding: '14px',
  borderRadius: '500px',
  border: 'none',
  fontSize: '16px',
  fontWeight: 'bold',
  marginTop: '10px',
  transition: 'transform 0.2s ease'
};

const footerTextStyle = {
  marginTop: '25px',
  fontSize: '14px',
  color: '#b3b3b3'
};

const linkStyle = {
  color: 'white',
  textDecoration: 'underline',
  fontWeight: 'bold'
};

export default Register;