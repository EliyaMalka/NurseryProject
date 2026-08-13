const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

// ייבוא פונקציית שומר הסף שיצרנו
const { protect } = require('../middlewares/authMiddleware');

// נתיבים פתוחים לכולם
router.post('/register', registerUser);
router.post('/login', loginUser);

// --- נתיבים מוגנים (דורשים טוקן) ---
// שימוש ב-protect באמצע אומר: קודם תוודא טוקן, ורק אז תריץ את הפונקציה
router.get('/me', protect, (req, res) => {
    // אם המשתמש הגיע לכאן, זה אומר שהטוקן תקין ויש לנו את הנתונים שלו ב-req.user
    res.json({
        message: 'הגעת לנתיב המוגן בהצלחה!',
        user_details: req.user
    });
});

module.exports = router;