const db = require('../config/db');

// שליפת פריטי העגלה של המשתמש כולל פרטי המוצר
const getUserCart = async (userId) => {
    const [rows] = await db.execute(`
        SELECT c.id as cart_item_id, c.quantity, p.* 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
    `, [userId]);
    return rows;
};

// הוספת מוצר לעגלה או עדכון כמויות אם כבר קיים
const addToCart = async (userId, productId, quantity = 1) => {
    const [existing] = await db.execute(
        'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
        [userId, productId]
    );

    if (existing.length > 0) {
        const newQty = existing[0].quantity + quantity;
        await db.execute(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [newQty, existing[0].id]
        );
    } else {
        await db.execute(
            'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
            [userId, productId, quantity]
        );
    }
};

// הסרת פריט מהעגלה
const removeFromCart = async (cartItemId, userId) => {
    await db.execute(
        'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
        [cartItemId, userId]
    );
};

// ריקון העגלה לאחר רכישה
const clearUserCart = async (userId) => {
    await db.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
};

module.exports = { getUserCart, addToCart, removeFromCart, clearUserCart };