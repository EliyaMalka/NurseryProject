const express = require('express');
const router = express.Router();
const { getCart, addItem, removeItem, clearCart } = require('../controllers/cartController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getCart);
router.post('/', addItem);
router.delete('/:id', removeItem);
router.delete('/', clearCart);

module.exports = router;