// כתובת השרת (מקור) - משמשת גם לבניית כתובות תמונות מהתיקייה הסטטית /uploads
export const SERVER_URL = 'http://localhost:5000';

// הכתובת הבסיסית של שרת ה-NodeJS שלנו
const BASE_URL = `${SERVER_URL}/api`;

// עוזר לבניית כתובת תמונה מלאה מתוך נתיב יחסי שנשמר במסד
export const toImageUrl = (path) => (path ? `${SERVER_URL}${path}` : null);

// פונקציה גנרית לביצוע קריאות לשרת
export const apiFetch = async (endpoint, method = 'GET', body = null) => {
    // שליפת הטוקן מהזיכרון של הדפדפן כדי שנוכל לשלוח אותו לשרת בנתיבים מוגנים
    const token = localStorage.getItem('token');
    
    const headers = {};
    
    // אם זו לא שליחת קובץ (FormData), נגדיר שאנחנו שולחים JSON
    if (!(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers,
    };

    if (body) {
        config.body = body instanceof FormData ? body : JSON.stringify(body);
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'שגיאה בתקשורת מול השרת');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};