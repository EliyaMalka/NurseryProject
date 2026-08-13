import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('client'); // ברירת מחדל - לקוח רגיל
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    // כלי של React Router שמאפשר לנו להעביר את המשתמש לעמוד אחר
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // שליחת נתוני ההרשמה לשרת
            const data = await apiFetch('/auth/register', 'POST', { name, email, password, role });

            // הודעה מותאמת: ספק ממתין לאישור מנהל, לקוח יכול להתחבר מיד
            alert(data.message || 'המשתמש נוצר בהצלחה! כעת תוכל להתחבר.');
            navigate('/login');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', textAlign: 'center', fontFamily: 'Arial' }}>
            <h2>הרשמה למערכת המשתלה</h2>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input 
                    type="text" 
                    placeholder="שם מלא" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px' }}
                />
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
                    placeholder="סיסמה (לפחות 6 תווים)" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px' }}
                />
                <select 
                    value={role} 
                    onChange={(e) => setRole(e.target.value)}
                    style={{ padding: '10px', fontSize: '16px' }}
                >
                    <option value="client">לקוח (חנות + יומן מעקב צמחים)</option>
                    <option value="supplier">ספק (הוספת מוצרים לחנות)</option>
                </select>

                {role === 'supplier' && (
                    <p style={{ fontSize: '13px', color: '#E65100', backgroundColor: '#FFF3E0', padding: '10px', borderRadius: '5px', margin: 0 }}>
                        שים לב: חשבון ספק דורש אישור מנהל לפני שתוכל להתחבר ולהוסיף מוצרים.
                    </p>
                )}
                
                <button 
                    type="submit" 
                    disabled={loading}
                    style={{ padding: '10px', fontSize: '16px', backgroundColor: '#2196F3', color: 'white', border: 'none', cursor: 'pointer' }}
                >
                    {loading ? 'יוצר משתמש...' : 'הירשם'}
                </button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            
            <div style={{ marginTop: '20px' }}>
                <span>כבר יש לך חשבון? </span>
                <Link to="/login" style={{ color: '#2196F3', textDecoration: 'none' }}>התחבר כאן</Link>
            </div>
        </div>
    );
};

export default RegisterPage;