const db = require('../config/db');

// שליפת כל הצמחים במעקב של משתמש ספציפי
const getUserPlants = async (userId) => {
    const [rows] = await db.execute(
        'SELECT * FROM plant_trackers WHERE user_id = ? ORDER BY created_at DESC', 
        [userId]
    );
    return rows;
};

// הוספת תיעוד צמח חדש (עם אפשרות לנתיב תמונה ותנאים ספציפיים)
const addPlantLog = async (plantData) => {
    const { user_id, plant_name, planting_date, notes, image_url, specific_conditions } = plantData;
    const [result] = await db.execute(
        'INSERT INTO plant_trackers (user_id, plant_name, planting_date, notes, image_url, specific_conditions) VALUES (?, ?, ?, ?, ?, ?)',
        [user_id, plant_name, planting_date || null, notes || null, image_url || null, specific_conditions || null]
    );
    return result;
};

module.exports = { getUserPlants, addPlantLog };