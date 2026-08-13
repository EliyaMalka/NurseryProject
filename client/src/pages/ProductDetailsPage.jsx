import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch, toImageUrl } from '../services/api';
import { getCurrentUser } from '../services/auth';

const ProductDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = getCurrentUser();
    const isClient = user?.role === 'client';
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                const data = await apiFetch(`/products/${id}`, 'GET');
                setProduct(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProductDetails();
    }, [id]);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען פרטי מוצר...</div>;
    if (!product) return <div style={{ textAlign: 'center', marginTop: '50px' }}>המוצר לא נמצא.</div>;

    let images = [];
    if (product.images) {
        images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    }

    const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
    const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

    const addToCart = async () => {
        try {
            await apiFetch('/cart', 'POST', { product_id: product.id, quantity: 1 });
            alert('המוצר נוסף לעגלה בהצלחה!');
        } catch (err) {
            alert('שגיאה בהוספה לעגלה');
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <button onClick={() => navigate('/products')} style={{ marginBottom: '20px', padding: '8px 15px', cursor: 'pointer' }}>← חזרה לקטלוג</button>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                {/* קרוסלה */}
                <div style={{ position: 'relative', textAlign: 'center' }}>
                    {images.length > 0 ? (
                        <div>
                            <img 
                                src={toImageUrl(images[currentImageIndex])} 
                                alt={product.name} 
                                style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '8px' }} 
                            />
                            {images.length > 1 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                                    <button onClick={prevImage} style={{ padding: '5px 15px', cursor: 'pointer' }}>❮ הקודם</button>
                                    <span>{currentImageIndex + 1} / {images.length}</span>
                                    <button onClick={nextImage} style={{ padding: '5px 15px', cursor: 'pointer' }}>הבא ❯</button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ width: '100%', height: '300px', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>אין תמונה</div>
                    )}
                </div>

                <div>
                    <h2 style={{ color: '#2E7D32', marginTop: 0 }}>{product.name}</h2>
                    <p style={{ fontSize: '14px', backgroundColor: '#e8f5e9', display: 'inline-block', padding: '5px 10px', borderRadius: '15px', color: '#2E7D32' }}>{product.category}</p>
                    <p style={{ color: '#666', lineHeight: '1.5' }}>{product.description}</p>
                    <h3 style={{ color: '#4CAF50', fontSize: '24px' }}>₪{product.price}</h3>
                    <p style={{ fontSize: '14px', color: '#555' }}>במלאי: {product.stock_quantity} יחידות</p>
                    <p style={{ fontSize: '13px', color: '#999' }}>נמכר על ידי: {product.supplier_name}</p>

                    {/* רק לקוחות יכולים להוסיף לעגלה */}
                    {isClient && (
                        <button onClick={addToCart} style={{ width: '100%', padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px' }}>
                            הוסף לעגלה
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetailsPage;