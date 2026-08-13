import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, toImageUrl } from '../services/api';
import { getCurrentUser } from '../services/auth';

const getFirstImage = (product) => {
    if (!product.images) return null;
    try {
        const parsed = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
        return parsed && parsed.length > 0 ? toImageUrl(parsed[0]) : null;
    } catch {
        return null;
    }
};

const ManageProductsPage = () => {
    const navigate = useNavigate();
    const user = getCurrentUser();
    const isAdmin = user?.role === 'admin';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // מנהל רואה את כל המוצרים, ספק רק את שלו
    const endpoint = isAdmin ? '/products' : '/products/mine';

    const fetchProducts = async () => {
        try {
            const data = await apiFetch(endpoint, 'GET');
            setProducts(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('האם למחוק את המוצר לצמיתות?')) return;
        try {
            await apiFetch(`/products/${id}`, 'DELETE');
            setProducts(products.filter(p => p.id !== id));
        } catch (err) {
            alert('שגיאה במחיקת המוצר: ' + err.message);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען מוצרים...</div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ color: '#2E7D32', margin: 0 }}>{isAdmin ? 'ניהול כל המוצרים' : 'המוצרים שלי'}</h2>
                <button onClick={() => navigate('/add-product')} style={{ padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                    + הוספת מוצר
                </button>
            </div>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {products.length === 0 ? (
                <p style={{ textAlign: 'center', marginTop: '40px', color: '#666' }}>עדיין אין מוצרים. לחץ על "הוספת מוצר" כדי להתחיל.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '25px' }}>
                    {products.map((product) => {
                        const imageUrl = getFirstImage(product);
                        return (
                            <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: 'white', gap: '15px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={product.name} style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '5px' }} />
                                    ) : (
                                        <div style={{ width: '70px', height: '70px', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '5px', fontSize: '28px' }}>🌱</div>
                                    )}
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0' }}>{product.name}</h4>
                                        <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>₪{product.price} | מלאי: {product.stock_quantity} | {product.category}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => navigate(`/products/${product.id}/edit`)} style={{ backgroundColor: '#2196F3', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}>
                                        עריכה
                                    </button>
                                    <button onClick={() => handleDelete(product.id)} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer' }}>
                                        מחיקה
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ManageProductsPage;
