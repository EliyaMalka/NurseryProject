const Plant = require('../models/plantModel');

// צפייה ביומן המעקב האישי
const getMyPlants = async (req, res) => {
    try {
        const userId = req.user.id; // נלקח אוטומטית מהטוקן על ידי המידלוור protect
        const plants = await Plant.getUserPlants(userId);
        res.json(plants);
    } catch (error) {
        console.error('Error fetching plants:', error);
        res.status(500).json({ message: 'שגיאה בשליפת נתוני המעקב' });
    }
};

// הוספת תיעוד חדש ליומן (כולל תמונה)
const createPlantLog = async (req, res) => {
    try {
        const { plant_name, planting_date, notes, specific_conditions } = req.body;
        
        if (!plant_name) {
            return res.status(400).json({ message: 'חובה להזין את שם הצמח' });
        }

        const user_id = req.user.id;
        
        // בדיקה אם המידלוור של multer קלט קובץ מהמשתמש
        let image_url = null;
        if (req.file) {
            // אם כן, ניצור את הקישור היחסי שיישמר ב-MySQL
            image_url = `/uploads/${req.file.filename}`;
        }

        const result = await Plant.addPlantLog({
            user_id,
            plant_name,
            planting_date,
            notes,
            image_url,
            specific_conditions: specific_conditions ? JSON.stringify(specific_conditions) : null
        });

        res.status(201).json({
            message: 'יומן המעקב עודכן בהצלחה',
            plantId: result.insertId,
            image_url: image_url
        });

    } catch (error) {
        console.error('Error adding plant log:', error);
        res.status(500).json({ message: 'שגיאה בהוספת תיעוד לצמח' });
    }
};

module.exports = { getMyPlants, createPlantLog };