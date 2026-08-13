import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// רכיב שמגן על נתיבים בצד הלקוח.
// allowedRoles (רשות): מערך תפקידים שמורשים לגשת לנתיב. אם לא הועבר - כל משתמש מחובר מורשה.
const ProtectedRoute = ({ children, allowedRoles }) => {
    const location = useLocation();
    const token = localStorage.getItem('token');

    // אין טוקן => המשתמש לא מחובר, מפנים להתחברות
    if (!token) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    let decoded;
    try {
        decoded = jwtDecode(token);
    } catch (error) {
        // טוקן פגום - מנקים ומפנים להתחברות
        localStorage.removeItem('token');
        return <Navigate to="/login" replace />;
    }

    // בדיקת פקיעת תוקף (exp נשמר בשניות)
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
        localStorage.removeItem('token');
        return <Navigate to="/login" replace />;
    }

    // בדיקת הרשאה לפי תפקיד (אם הוגדרה)
    if (allowedRoles && !allowedRoles.includes(decoded.role)) {
        return <Navigate to="/products" replace />;
    }

    return children;
};

export default ProtectedRoute;
