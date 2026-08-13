import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const STATUS_LABELS = {
    new: 'חדשה',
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

const SupplierOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOrders = async () => {
        try {
            const data = await apiFetch('/orders/supplier', 'GET');
            setIsAdmin(data.isAdmin);
            // נרמול המבנה לשני המקרים (ספק / מנהל)
            const normalized = data.orders.map((o) => ({
                id: o.order_id ?? o.id,
                status: o.status,
                created_at: o.created_at,
                client_name: o.client_name,
                client_email: o.client_email,
                items: o.items || [],
                total: o.supplier_total ?? Number(o.total_price)
            }));
            setOrders(normalized);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = async (orderId, status) => {
        try {
            await apiFetch(`/orders/${orderId}/status`, 'PATCH', { status });
            setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
        } catch (err) {
            alert('שגיאה בעדכון הסטטוס: ' + err.message);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען הזמנות...</div>;
    if (error) return <div style={{ textAlign: 'center', color: 'red', marginTop: '50px' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>{isAdmin ? 'כל ההזמנות במערכת' : 'ההזמנות שלי'}</h2>

            {orders.length === 0 ? (
                <p style={{ textAlign: 'center', marginTop: '40px', color: '#666' }}>עדיין לא בוצעו הזמנות.</p>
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

                            <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#555' }}>
                                לקוח: <strong>{order.client_name}</strong> ({order.client_email})
                            </p>

                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                                <thead>
                                    <tr style={{ textAlign: 'right', color: '#777' }}>
                                        <th style={{ padding: '6px 0' }}>מוצר</th>
                                        <th style={{ padding: '6px 0' }}>כמות</th>
                                        <th style={{ padding: '6px 0' }}>מחיר ליחידה</th>
                                        <th style={{ padding: '6px 0' }}>סה"כ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map((item) => (
                                        <tr key={item.item_id || item.id} style={{ borderTop: '1px solid #f0f0f0' }}>
                                            <td style={{ padding: '8px 0' }}>{item.product_name}</td>
                                            <td style={{ padding: '8px 0' }}>{item.quantity}</td>
                                            <td style={{ padding: '8px 0' }}>₪{Number(item.price).toFixed(2)}</td>
                                            <td style={{ padding: '8px 0' }}>₪{(Number(item.price) * item.quantity).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '15px' }}>
                                <strong style={{ color: '#2E7D32', fontSize: '16px' }}>
                                    {isAdmin ? 'סכום ההזמנה' : 'סכום עבורך'}: ₪{Number(order.total).toFixed(2)}
                                </strong>
                                <label style={{ fontSize: '14px' }}>
                                    עדכון סטטוס:{' '}
                                    <select value={order.status} onChange={(e) => handleStatusChange(order.id, e.target.value)} style={{ padding: '6px', borderRadius: '5px', border: '1px solid #ccc' }}>
                                        {Object.entries(STATUS_LABELS).map(([val, label]) => (
                                            <option key={val} value={val}>{label}</option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SupplierOrdersPage;
