const db = require('../config/db');

// פונקציה למציאת משתמש לפי אימייל (כדי לוודא שלא נרשמים פעמיים עם אותו אימייל)
const findUserByEmail = async (email) => {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
};

// מציאת משתמש לפי מזהה
const findUserById = async (id) => {
    const [rows] = await db.execute('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
};

// פונקציה ליצירת משתמש חדש במסד הנתונים (כולל סטטוס - לספקים נשמור 'pending')
const createUser = async (userData) => {
    const { name, email, hashedPassword, role, status } = userData;
    const [result] = await db.execute(
        'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
        [name, email, hashedPassword, role || 'client', status || 'active']
    );
    return result;
};

// שליפת כל הספקים לפי סטטוס (למשל 'pending' - ממתינים לאישור מנהל)
const getSuppliersByStatus = async (status) => {
    const [rows] = await db.execute(
        'SELECT id, name, email, status, created_at FROM users WHERE role = ? AND status = ? ORDER BY created_at DESC',
        ['supplier', status]
    );
    return rows;
};

// עדכון סטטוס של משתמש (אישור/דחיית ספק על ידי מנהל)
const updateUserStatus = async (userId, status) => {
    const [result] = await db.execute(
        'UPDATE users SET status = ? WHERE id = ? AND role = ?',
        [status, userId, 'supplier']
    );
    return result;
};

// שליפת סטטיסטיקות בסיסיות עבור לוח הבקרה של המנהל
const getStatistics = async () => {
    const [[clients]] = await db.execute("SELECT COUNT(*) AS count FROM users WHERE role = 'client'");
    const [[suppliers]] = await db.execute("SELECT COUNT(*) AS count FROM users WHERE role = 'supplier' AND status = 'active'");
    const [[pendingSuppliers]] = await db.execute("SELECT COUNT(*) AS count FROM users WHERE role = 'supplier' AND status = 'pending'");
    const [[products]] = await db.execute('SELECT COUNT(*) AS count FROM products');
    const [[plants]] = await db.execute('SELECT COUNT(*) AS count FROM plant_trackers');
    const [byCategory] = await db.execute(
        'SELECT category, COUNT(*) AS count FROM products GROUP BY category ORDER BY count DESC'
    );

    return {
        clients: clients.count,
        activeSuppliers: suppliers.count,
        pendingSuppliers: pendingSuppliers.count,
        products: products.count,
        trackedPlants: plants.count,
        productsByCategory: byCategory
    };
};

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    getSuppliersByStatus,
    updateUserStatus,
    getStatistics
};
