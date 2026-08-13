const Product = require('../models/productModel');

const isSupplierOrAdmin = (user) => user && (user.role === 'supplier' || user.role === 'admin');

// שליפת כל המוצרים (לתצוגת החנות של הלקוחות)
const getProducts = async (req, res) => {
    try {
        const products = await Product.getAllProducts();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת מוצרים' });
    }
};

// שליפת מוצר בודד לפי מזהה
const getProduct = async (req, res) => {
    try {
        const product = await Product.getProductById(req.params.id);
        if (!product) return res.status(404).json({ message: 'המוצר לא נמצא' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת המוצר' });
    }
};

// שליפת המוצרים של הספק המחובר (החנות שלי)
const getMyProducts = async (req, res) => {
    try {
        if (!isSupplierOrAdmin(req.user)) {
            return res.status(403).json({ message: 'פעולה זו מורשית לספקים ולמנהלים בלבד' });
        }
        const products = await Product.getProductsBySupplier(req.user.id);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת המוצרים שלך' });
    }
};

const addProduct = async (req, res) => {
    try {
        if (!isSupplierOrAdmin(req.user)) {
            return res.status(403).json({ message: 'פעולה זו מורשית לספקים בלבד' });
        }

        const { name, description, price, category, stock_quantity } = req.body;
        if (!name || !price) return res.status(400).json({ message: 'נא לספק שם מוצר ומחיר' });

        let images = [];
        if (req.files && req.files.length > 0) {
            images = req.files.map(file => `/uploads/${file.filename}`);
        }

        const result = await Product.createProduct({
            supplier_id: req.user.id,
            name, description, price, category, stock_quantity, images
        });

        res.status(201).json({ message: 'המוצר נוסף בהצלחה', productId: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בהוספת מוצר' });
    }
};

const editProduct = async (req, res) => {
    try {
        if (!isSupplierOrAdmin(req.user)) {
            return res.status(403).json({ message: 'פעולה זו מורשית לספקים בלבד' });
        }

        const productId = req.params.id;
        const { name, description, price, category, stock_quantity, existing_images } = req.body;

        let finalImages = existing_images ? JSON.parse(existing_images) : [];
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => `/uploads/${file.filename}`);
            finalImages = [...finalImages, ...newImages];
        }

        const productData = { name, description, price, category, stock_quantity, images: finalImages };

        // מנהל יכול לערוך כל מוצר, ספק רק את שלו
        const result = req.user.role === 'admin'
            ? await Product.updateProductAsAdmin(productId, productData)
            : await Product.updateProduct(productId, req.user.id, productData);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'המוצר לא נמצא או שאינך מורשה לערוך אותו' });
        }

        res.json({ message: 'המוצר עודכן בהצלחה' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בעדכון המוצר' });
    }
};

const removeProduct = async (req, res) => {
    try {
        if (!isSupplierOrAdmin(req.user)) {
            return res.status(403).json({ message: 'פעולה זו מורשית לספקים בלבד' });
        }

        // מנהל מוחק כל מוצר, ספק רק את שלו
        const supplierScope = req.user.role === 'admin' ? null : req.user.id;
        const result = await Product.deleteProduct(req.params.id, supplierScope);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'המוצר לא נמצא או שאינך מורשה למחוק אותו' });
        }

        res.json({ message: 'המוצר נמחק בהצלחה' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה במחיקת המוצר' });
    }
};

module.exports = { getProducts, getProduct, getMyProducts, addProduct, editProduct, removeProduct };
