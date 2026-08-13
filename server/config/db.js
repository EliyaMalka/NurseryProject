const mysql = require('mysql2/promise');
require('dotenv').config();

// יצירת 'בריכת חיבורים' (Pool) - יעיל יותר מחיבור בודד ומאפשר מספר פניות במקביל
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// בדיקת החיבור למסד הנתונים בעת עליית השרת
pool.getConnection()
    .then(connection => {
        console.log('✅ Connected to MySQL database successfully!');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Error connecting to MySQL:', err.message);
        console.log('💡 טיפ: אם השגיאה היא "Access denied", כנראה שצריך לעדכן את DB_PASSWORD בקובץ .env');
    });

module.exports = pool;