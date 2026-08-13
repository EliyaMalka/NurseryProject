const Cart = require('../models/cartModel');

const getCart = async (req, res) => {
    try {
        const cartItems = await Cart.getUserCart(req.user.id);
        res.json(cartItems);
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בשליפת עגלת הקניות' });
    }
};

const addItem = async (req, res) => {
    try {
        const { product_id, quantity } = req.body;
        if (!product_id) return res.status(400).json({ message: 'חסר מזהה מוצר' });

        await Cart.addToCart(req.user.id, product_id, quantity || 1);
        res.status(200).json({ message: 'המוצר נוסף לעגלה בהצלחה' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בהוספת מוצר לעגלה' });
    }
};

const removeItem = async (req, res) => {
    try {
        const cartItemId = req.params.id;
        await Cart.removeFromCart(cartItemId, req.user.id);
        res.status(200).json({ message: 'המוצר הוסר מהעגלה' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה בהסרת המוצר' });
    }
};

const clearCart = async (req, res) => {
    try {
        await Cart.clearUserCart(req.user.id);
        res.status(200).json({ message: 'העגלה רוקנה' });
    } catch (error) {
        res.status(500).json({ message: 'שגיאה ברישום הרכישה' });
    }
};

module.exports = { getCart, addItem, removeItem, clearCart };