const db = require('../config/db');

// יצירת הזמנה מתוך עגלת הקניות של הלקוח.
// מבוצע בתוך טרנזקציה: יצירת ההזמנה, פירוק לפריטים לפי ספק, הורדת מלאי וריקון העגלה.
const createOrderFromCart = async (clientId) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // שליפת פריטי העגלה כולל פרטי המוצר (מחיר, ספק, מלאי)
        const [cartItems] = await connection.execute(`
            SELECT c.quantity, p.id AS product_id, p.name, p.price, p.supplier_id, p.stock_quantity
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = ?
        `, [clientId]);

        if (cartItems.length === 0) {
            throw new Error('העגלה ריקה - לא ניתן לבצע הזמנה');
        }

        // חישוב סכום כולל
        const totalPrice = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

        // יצירת רשומת ההזמנה
        const [orderResult] = await connection.execute(
            'INSERT INTO orders (client_id, total_price, status) VALUES (?, ?, ?)',
            [clientId, totalPrice, 'new']
        );
        const orderId = orderResult.insertId;

        // הוספת פריטי ההזמנה + הורדת מלאי
        for (const item of cartItems) {
            await connection.execute(
                'INSERT INTO order_items (order_id, product_id, supplier_id, product_name, price, quantity) VALUES (?, ?, ?, ?, ?, ?)',
                [orderId, item.product_id, item.supplier_id, item.name, item.price, item.quantity]
            );

            // הורדת מלאי (לא יורד מתחת ל-0)
            await connection.execute(
                'UPDATE products SET stock_quantity = GREATEST(stock_quantity - ?, 0) WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        // ריקון העגלה
        await connection.execute('DELETE FROM cart_items WHERE user_id = ?', [clientId]);

        await connection.commit();
        return { orderId, totalPrice, itemsCount: cartItems.length };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// שליפת כל ההזמנות של לקוח כולל הפריטים
const getOrdersByClient = async (clientId) => {
    const [orders] = await db.execute(
        'SELECT * FROM orders WHERE client_id = ? ORDER BY created_at DESC',
        [clientId]
    );
    for (const order of orders) {
        const [items] = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
        order.items = items;
    }
    return orders;
};

// שליפת ההזמנות של ספק - רק הפריטים ששייכים לו, מקובצים לפי הזמנה
const getOrdersBySupplier = async (supplierId) => {
    const [rows] = await db.execute(`
        SELECT oi.id AS item_id, oi.product_name, oi.price, oi.quantity,
               o.id AS order_id, o.status, o.created_at,
               u.name AS client_name, u.email AS client_email
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        JOIN users u ON o.client_id = u.id
        WHERE oi.supplier_id = ?
        ORDER BY o.created_at DESC
    `, [supplierId]);

    // קיבוץ הפריטים לפי הזמנה
    const ordersMap = new Map();
    for (const row of rows) {
        if (!ordersMap.has(row.order_id)) {
            ordersMap.set(row.order_id, {
                order_id: row.order_id,
                status: row.status,
                created_at: row.created_at,
                client_name: row.client_name,
                client_email: row.client_email,
                items: [],
                supplier_total: 0
            });
        }
        const order = ordersMap.get(row.order_id);
        order.items.push({
            item_id: row.item_id,
            product_name: row.product_name,
            price: row.price,
            quantity: row.quantity
        });
        order.supplier_total += Number(row.price) * row.quantity;
    }
    return Array.from(ordersMap.values());
};

// שליפת כל ההזמנות (למנהל) - כולל שם הלקוח והפריטים
const getAllOrders = async () => {
    const [orders] = await db.execute(`
        SELECT o.*, u.name AS client_name, u.email AS client_email
        FROM orders o
        JOIN users u ON o.client_id = u.id
        ORDER BY o.created_at DESC
    `);
    for (const order of orders) {
        const [items] = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
        order.items = items;
    }
    return orders;
};

// עדכון סטטוס הזמנה
const updateOrderStatus = async (orderId, status) => {
    const [result] = await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    return result;
};

// ספירת הזמנות וסך הכנסות (לסטטיסטיקות)
const getOrderStats = async () => {
    const [[orders]] = await db.execute('SELECT COUNT(*) AS count FROM orders');
    const [[revenue]] = await db.execute('SELECT COALESCE(SUM(total_price), 0) AS total FROM orders');
    return { totalOrders: orders.count, totalRevenue: Number(revenue.total) };
};

module.exports = {
    createOrderFromCart,
    getOrdersByClient,
    getOrdersBySupplier,
    getAllOrders,
    updateOrderStatus,
    getOrderStats
};
