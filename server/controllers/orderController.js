const Order = require('../models/orderModel');

// ביצוע הזמנה מתוך העגלה (לקוח בלבד)
const checkout = async (req, res) => {
    try {
        if (req.user.role !== 'client') {
            return res.status(403).json({ message: 'רק לקוחות יכולים לבצע הזמנה' });
        }
        const result = await Order.createOrderFromCart(req.user.id);
        res.status(201).json({ message: 'ההזמנה נקלטה בהצלחה!', ...result });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(400).json({ message: error.message || 'שגיאה בביצוע ההזמנה' });
    }
};

// היסטוריית ההזמנות של הלקוח המחובר
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.getOrdersByClient(req.user.id);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת ההזמנות' });
    }
};

// ההזמנות של הספק (או כל ההזמנות עבור מנהל)
const getSupplierOrders = async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            const orders = await Order.getAllOrders();
            return res.json({ isAdmin: true, orders });
        }
        if (req.user.role === 'supplier') {
            const orders = await Order.getOrdersBySupplier(req.user.id);
            return res.json({ isAdmin: false, orders });
        }
        return res.status(403).json({ message: 'פעולה זו מורשית לספקים ולמנהלים בלבד' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת ההזמנות' });
    }
};

// עדכון סטטוס הזמנה (ספק/מנהל)
const changeOrderStatus = async (req, res) => {
    try {
        if (req.user.role !== 'supplier' && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'פעולה זו מורשית לספקים ולמנהלים בלבד' });
        }
        const { status } = req.body;
        const allowed = ['new', 'processing', 'shipped', 'done'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ message: 'סטטוס לא תקין' });
        }
        const result = await Order.updateOrderStatus(req.params.id, status);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'ההזמנה לא נמצאה' });
        }
        res.json({ message: 'סטטוס ההזמנה עודכן' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בעדכון סטטוס ההזמנה' });
    }
};

module.exports = { checkout, getMyOrders, getSupplierOrders, changeOrderStatus };
