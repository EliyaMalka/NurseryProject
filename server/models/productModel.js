const db = require('../config/db');

// שליפת כל המוצרים כולל שם הספק (משמש גם כ"שם החנות") עבור סינון בצד הלקוח
const getAllProducts = async () => {
    const [rows] = await db.execute(`
        SELECT p.*, u.name AS supplier_name
        FROM products p
        JOIN users u ON p.supplier_id = u.id
        ORDER BY p.created_at DESC
    `);
    return rows;
};

// שליפת מוצר בודד לפי מזהה
const getProductById = async (productId) => {
    const [rows] = await db.execute(`
        SELECT p.*, u.name AS supplier_name
        FROM products p
        JOIN users u ON p.supplier_id = u.id
        WHERE p.id = ?
    `, [productId]);
    return rows[0];
};

// שליפת המוצרים של ספק ספציפי (החנות שלו)
const getProductsBySupplier = async (supplierId) => {
    const [rows] = await db.execute(
        'SELECT * FROM products WHERE supplier_id = ? ORDER BY created_at DESC',
        [supplierId]
    );
    return rows;
};

const createProduct = async (productData) => {
    const { supplier_id, name, description, price, category, stock_quantity, images } = productData;
    const [result] = await db.execute(
        'INSERT INTO products (supplier_id, name, description, price, category, stock_quantity, images) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [supplier_id, name, description, price, category, stock_quantity || 0, images ? JSON.stringify(images) : null]
    );
    return result;
};

const updateProduct = async (productId, supplierId, productData) => {
    const { name, description, price, category, stock_quantity, images } = productData;
    const [result] = await db.execute(
        'UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock_quantity = ?, images = ? WHERE id = ? AND supplier_id = ?',
        [name, description, price, category, stock_quantity || 0, images ? JSON.stringify(images) : null, productId, supplierId]
    );
    return result;
};

// עדכון מוצר על ידי מנהל - ללא הגבלת בעלות
const updateProductAsAdmin = async (productId, productData) => {
    const { name, description, price, category, stock_quantity, images } = productData;
    const [result] = await db.execute(
        'UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock_quantity = ?, images = ? WHERE id = ?',
        [name, description, price, category, stock_quantity || 0, images ? JSON.stringify(images) : null, productId]
    );
    return result;
};

// מחיקת מוצר - ספק מוחק רק את שלו (supplierId), מנהל מוחק הכל (supplierId=null)
const deleteProduct = async (productId, supplierId = null) => {
    let result;
    if (supplierId === null) {
        [result] = await db.execute('DELETE FROM products WHERE id = ?', [productId]);
    } else {
        [result] = await db.execute('DELETE FROM products WHERE id = ? AND supplier_id = ?', [productId, supplierId]);
    }
    return result;
};

module.exports = {
    getAllProducts,
    getProductById,
    getProductsBySupplier,
    createProduct,
    updateProduct,
    updateProductAsAdmin,
    deleteProduct
};
