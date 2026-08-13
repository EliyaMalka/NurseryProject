const jwt = require('jsonwebtoken');

// פונקציית הגנה (Protect) - מוודאת שהמשתמש מחובר ויש לו טוקן תקין
const protect = (req, res, next) => {
    let token;

    // בודקים אם קיימת כותרת Authorization שמתחילה במילה Bearer (זה הסטנדרט)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // חילוץ הטוקן מהמחרוזת: [0] Bearer, [1] token
            token = req.headers.authorization.split(' ')[1];

            // פענוח ואימות הטוקן באמצעות המפתח הסודי שלנו מה-.env
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // אנחנו "מלבישים" על אובייקט הבקשה (req) את פרטי המשתמש שחילצנו מהטוקן
            req.user = decoded;

            // אם הכל תקין, מעבירים את השרביט לפונקציה הבאה (הקונטרולר)
            next();
        } catch (error) {
            console.error('Token verification failed:', error.message);
            return res.status(401).json({ message: 'לא מורשה, טוקן שגוי או פג תוקף' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'לא מורשה, אין טוקן' });
    }
};

// פונקציה נוספת שנוכל להלביש על נתיבים שדורשים הרשאת מנהל בלבד
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'גישה נדחתה: נדרשת הרשאת מנהל' });
    }
};

module.exports = { protect, adminOnly };