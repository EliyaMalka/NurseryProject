const multer = require('multer');
const path = require('path');

// הגדרת מקום האחסון ושם הקובץ
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // הנתיב שבו יישמרו הקבצים
        cb(null, 'uploads/'); 
    },
    filename: (req, file, cb) => {
        // יצירת שם ייחודי: תאריך מדויק במילי-שניות + הסיומת המקורית של הקובץ (.jpg, .png)
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// פילטר אבטחה: מוודא שהקובץ הוא תמונה בלבד
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('רק קבצי תמונה מורשים!'), false);
    }
};

// אתחול המידלוור עם ההגדרות
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // הגבלת גודל הקובץ ל-5 מגה-בייט
    fileFilter: fileFilter
});

module.exports = upload;