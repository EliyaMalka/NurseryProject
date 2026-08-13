import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, toImageUrl } from '../services/api';

const CartPage = () => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchCart = async () => {
        try {
            const data = await apiFetch('/cart', 'GET');
            setCart(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const removeFromCart = async (cartItemId) => {
        try {
            await apiFetch(`/cart/${cartItemId}`, 'DELETE');
            fetchCart();
        } catch (err) {
            alert('שגיאה בהסרת הפריט');
        }
    };

    const handleCheckout = async () => {
        try {
            const result = await apiFetch('/orders', 'POST');
            alert(`ההזמנה בוצעה בהצלחה! 🌱\nמספר הזמנה: ${result.orderId}\nסכום: ₪${Number(result.totalPrice).toFixed(2)}\nההזמנה נשלחה לספקים הרלוונטיים.`);
            setCart([]);
            navigate('/my-orders');
        } catch (err) {
            alert('שגיאה בתהליך הרכישה: ' + err.message);
        }
    };

    const totalPrice = cart.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען עגלה...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>עגלת הקניות שלי</h2>
            
            {cart.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <p style={{ fontSize: '18px', color: '#666' }}>העגלה שלך ריקה.</p>
                    <button onClick={() => navigate('/products')} style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        חזרה לקטלוג
                    </button>
                </div>
            ) : (
                <div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                        {cart.map((item) => {
                            let imageUrl = null;
                            if (item.images) {
                                try {
                                    const parsedImages = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
                                    if (parsedImages.length > 0) imageUrl = toImageUrl(parsedImages[0]);
                                } catch { /* ignore parse errors */ }
                            }

                            return (
                                <div key={item.cart_item_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: 'white' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        {imageUrl ? (
                                            <img src={imageUrl} alt={item.name} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '5px' }} />
                                        ) : (
                                            <div style={{ width: '70px', height: '70px', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '5px', fontSize: '28px' }}>🌱</div>
                                        )}
                                        <div>
                                            <h4 style={{ margin: '0 0 5px 0' }}>{item.name}</h4>
                                            <p style={{ margin: 0, color: '#666' }}>כמות: {item.quantity} | מחיר ליחידה: ₪{item.price}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => removeFromCart(item.cart_item_id)} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer' }}>
                                        הסר
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ backgroundColor: '#f1f8e9', padding: '20px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>סכום לתשלום: ₪{totalPrice.toFixed(2)}</h3>
                        <button onClick={handleCheckout} style={{ padding: '12px 25px', backgroundColor: '#2E7D32', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                            בצע הזמנה
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPage;