import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';

const STATUS_LABELS = {
    new: 'התקבלה',
    processing: 'בטיפול',
    shipped: 'נשלחה',
    done: 'הושלמה'
};

const STATUS_COLORS = {
    new: '#FF9800',
    processing: '#2196F3',
    shipped: '#9C27B0',
    done: '#4CAF50'
};

const MyOrdersPage = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const data = await apiFetch('/orders/mine', 'GET');
                setOrders(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען את ההזמנות שלך...</div>;
    if (error) return <div style={{ textAlign: 'center', color: 'red', marginTop: '50px' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>ההזמנות שלי</h2>

            {orders.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <p style={{ fontSize: '18px', color: '#666' }}>עדיין לא ביצעת הזמנות.</p>
                    <button onClick={() => navigate('/products')} style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        למעבר לחנות
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '25px' }}>
                    {orders.map((order) => (
                        <div key={order.id} style={{ border: '1px solid #ddd', borderRadius: '10px', backgroundColor: 'white', padding: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #eee', paddingBottom: '12px', marginBottom: '12px' }}>
                                <div>
                                    <strong>הזמנה #{order.id}</strong>
                                    <span style={{ color: '#999', fontSize: '13px', marginRight: '10px' }}>
                                        {new Date(order.created_at).toLocaleString('he-IL')}
                                    </span>
                                </div>
                                <span style={{ backgroundColor: STATUS_COLORS[order.status] || '#999', color: 'white', padding: '4px 12px', borderRadius: '15px', fontSize: '13px', fontWeight: 'bold' }}>
                                    {STATUS_LABELS[order.status] || order.status}
                                </span>
                            </div>

                            {order.items.map((item) => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '14px', color: '#555' }}>
                                    <span>{item.product_name} × {item.quantity}</span>
                                    <span>₪{(Number(item.price) * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}

                            <div style={{ textAlign: 'left', marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                                <strong style={{ color: '#2E7D32', fontSize: '16px' }}>סה"כ: ₪{Number(order.total_price).toFixed(2)}</strong>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrdersPage;
