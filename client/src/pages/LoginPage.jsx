import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await apiFetch('/auth/login', 'POST', { email, password });
            localStorage.setItem('token', data.token);
            navigate('/products');
            // כרגע רק נציג הודעה, בהמשך ננווט לעמוד החנות
            
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center', fontFamily: 'Arial' }}>
            <h2>התחברות למערכת המשתלה</h2>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input 
                    type="email" 
                    placeholder="אימייל" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px' }}
                />
                <input 
                    type="password" 
                    placeholder="סיסמה" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px' }}
                />
                <button 
                    type="submit" 
                    disabled={loading}
                    style={{ padding: '10px', fontSize: '16px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}
                >
                    {loading ? 'מתחבר...' : 'התחבר'}
                </button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            
            <div style={{ marginTop: '20px' }}>
                <span>אין לך חשבון עדיין? </span>
                <Link to="/register" style={{ color: '#4CAF50', textDecoration: 'none' }}>הירשם כאן</Link>
            </div>
        </div>
    );
};

export default LoginPage;