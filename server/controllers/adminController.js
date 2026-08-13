const User = require('../models/userModel');
const Order = require('../models/orderModel');

// שליפת רשימת הספקים הממתינים לאישור
const getPendingSuppliers = async (req, res) => {
    try {
        const suppliers = await User.getSuppliersByStatus('pending');
        res.json(suppliers);
    } catch (error) {
        console.error('Error fetching pending suppliers:', error);
        res.status(500).json({ message: 'שגיאה בשליפת ספקים ממתינים' });
    }
};

// אישור ספק - שינוי הסטטוס ל-active
const approveSupplier = async (req, res) => {
    try {
        const result = await User.updateUserStatus(req.params.id, 'active');
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'ספק לא נמצא' });
        }
        res.json({ message: 'הספק אושר בהצלחה' });
    } catch (error) {
        console.error('Error approving supplier:', error);
        res.status(500).json({ message: 'שגיאה באישור הספק' });
    }
};

// דחיית ספק - שינוי הסטטוס ל-rejected
const rejectSupplier = async (req, res) => {
    try {
        const result = await User.updateUserStatus(req.params.id, 'rejected');
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'ספק לא נמצא' });
        }
        res.json({ message: 'בקשת הספק נדחתה' });
    } catch (error) {
        console.error('Error rejecting supplier:', error);
        res.status(500).json({ message: 'שגיאה בדחיית הספק' });
    }
};

// שליפת סטטיסטיקות למנהל
const getStats = async (req, res) => {
    try {
        const stats = await User.getStatistics();
        const orderStats = await Order.getOrderStats();
        res.json({ ...stats, ...orderStats });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({ message: 'שגיאה בשליפת הסטטיסטיקות' });
    }
};

module.exports = { getPendingSuppliers, approveSupplier, rejectSupplier, getStats };
