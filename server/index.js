const express = require('express');
const cors = require('cors');
require('dotenv').config();

// ייבוא קובץ החיבור ל-MySQL
const db = require('./config/db');

// אתחול אפליקציית Express
const app = express();

// --- שילוב פונקציות טיפול ב-Express Middleware Pipeline ---
app.use(cors()); // מאפשר תקשורת מאובטחת מצד הלקוח (React) שיושב על פורט אחר
app.use(express.json()); // מאפשר לשרת לקרוא נתונים שנשלחים בפורמט JSON מהלקוח
app.use('/uploads', express.static('uploads')); // הפיכת תיקיית ההעלאות לזמינה ציבורית (סטטית) כדי שנוכל להציג את התמונות בלקוח

// חיבור ראוטים (Routes)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/plants', require('./routes/plantRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// נתיב בדיקה בסיסי כדי לוודא שהשרת עובד
app.get('/', (req, res) => {
    res.send('🌱 Nursery Management API is running...');
});

// --- טיפול בנתיב שלא קיים (404) ---
app.use((req, res) => {
    res.status(404).json({ message: 'הנתיב המבוקש לא נמצא' });
});

// --- Middleware גלובלי לטיפול בשגיאות ---
// תופס שגיאות שנזרקות (למשל שגיאת סוג קובץ ב-multer) ומחזיר תשובה אחידה
app.use((err, req, res, next) => {
    console.error('Global error handler:', err.message);
    res.status(err.status || 500).json({ message: err.message || 'שגיאת שרת פנימית' });
});

// הגדרת הפורט והפעלת השרת
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});