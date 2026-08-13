import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, logout } from '../services/auth';
import './Navbar.css';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getCurrentUser();
    const userRole = user ? user.role : null;
    const [menuOpen, setMenuOpen] = useState(false);

    // לא מציגים סרגל ניווט בדפי התחברות/הרשמה
    if (location.pathname === '/login' || location.pathname === '/register') {
        return null;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const closeMenu = () => setMenuOpen(false);

    const roleLabel = userRole === 'admin' ? 'מנהל' : userRole === 'supplier' ? 'ספק' : 'לקוח';

    return (
        <nav className="navbar">
            <Link to="/products" className="navbar-brand" onClick={closeMenu}>
                <h3>🌱 המשתלה</h3>
                {userRole && <span className="role-badge">מחובר כ: {roleLabel}</span>}
            </Link>

            <button className="navbar-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="תפריט">
                {menuOpen ? '✕' : '☰'}
            </button>

            <div className={`navbar-links ${menuOpen ? 'open' : ''}`} onClick={closeMenu}>
                <Link to="/products">החנות</Link>

                {/* לקוח: יומן צמחים, רופא צמחים, הזמנות, עגלה */}
                {userRole === 'client' && (
                    <>
                        <Link to="/my-plants">יומן הגידול שלי</Link>
                        <Link to="/plant-doctor">🩺 רופא הצמחים</Link>
                        <Link to="/my-orders">ההזמנות שלי</Link>
                        <Link to="/cart">🛒 העגלה שלי</Link>
                    </>
                )}

                {/* ספק: ניהול המוצרים שלו + ההזמנות שלו */}
                {userRole === 'supplier' && (
                    <>
                        <Link to="/my-products" className="highlight">המוצרים שלי</Link>
                        <Link to="/supplier-orders">ההזמנות שלי</Link>
                    </>
                )}

                {/* מנהל: ניהול מוצרים, הזמנות, ניהול ספקים, סטטיסטיקות */}
                {userRole === 'admin' && (
                    <>
                        <Link to="/my-products" className="highlight">ניהול מוצרים</Link>
                        <Link to="/supplier-orders">הזמנות</Link>
                        <Link to="/admin/suppliers">ניהול ספקים</Link>
                        <Link to="/admin/stats">סטטיסטיקות</Link>
                    </>
                )}

                {user && (
                    <button onClick={handleLogout} className="navbar-logout">התנתק</button>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
