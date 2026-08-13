const express = require('express');
const router = express.Router();
const { getProducts, getProduct, getMyProducts, addProduct, editProduct, removeProduct } = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// חשוב: '/mine' חייב לבוא לפני '/:id' כדי שלא ייחשב כמזהה מוצר
router.get('/', getProducts);
router.get('/mine', protect, getMyProducts);
router.get('/:id', getProduct);

router.post('/', protect, upload.array('images', 5), addProduct);
router.put('/:id', protect, upload.array('images', 5), editProduct);
router.delete('/:id', protect, removeProduct);

module.exports = router;
