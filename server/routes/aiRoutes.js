const express = require('express');
const multer = require('multer');
const router = express.Router();
const { diagnosePlant } = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');

// אחסון בזיכרון בלבד - התמונה נשלחת ל-Gemini ואינה נשמרת בדיסק
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // עד 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('רק קבצי תמונה מורשים!'), false);
    }
});

// אבחון צמח - דורש התחברות
router.post('/diagnose', protect, upload.single('image'), diagnosePlant);

module.exports = router;
