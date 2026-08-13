const express = require('express');
const router = express.Router();
const { checkout, getMyOrders, getSupplierOrders, changeOrderStatus } = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

// כל נתיבי ההזמנות דורשים משתמש מחובר
router.use(protect);

router.post('/', checkout);              // לקוח מבצע הזמנה
router.get('/mine', getMyOrders);        // היסטוריית הזמנות של הלקוח
router.get('/supplier', getSupplierOrders); // הזמנות של הספק / כל ההזמנות למנהל
router.patch('/:id/status', changeOrderStatus); // עדכון סטטוס (ספק/מנהל)

module.exports = router;
