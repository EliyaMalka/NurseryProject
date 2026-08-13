const express = require('express');
const router = express.Router();
const { getMyPlants, createPlantLog } = require('../controllers/plantController');

// ייבוא המידלוורים שלנו
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware'); // המידלוור שאחראי על התמונות

// כל הנתיבים פה מוגנים - רק משתמש מחובר יכול לנהל יומן מעקב
router.use(protect); 

// נתיב לשליפת יומן המעקב שלי (GET /api/plants)
router.get('/', getMyPlants);

// נתיב להוספת תיעוד עם תמונה (POST /api/plants)
// שימוש ב-upload.single('image') מורה ל-multer לחפש קובץ בשדה בשם 'image'
router.post('/', upload.single('image'), createPlantLog);

module.exports = router;