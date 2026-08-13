const express = require('express');
const router = express.Router();
const { getPendingSuppliers, approveSupplier, rejectSupplier, getStats } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// כל נתיבי הניהול דורשים משתמש מחובר בעל הרשאת מנהל
router.use(protect, adminOnly);

router.get('/suppliers/pending', getPendingSuppliers);
router.patch('/suppliers/:id/approve', approveSupplier);
router.patch('/suppliers/:id/reject', rejectSupplier);
router.get('/stats', getStats);

module.exports = router;
