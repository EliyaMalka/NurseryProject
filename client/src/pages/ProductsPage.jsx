import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, toImageUrl } from '../services/api';

// עוזר לחלץ את התמונה הראשונה של המוצר (השדה images נשמר כ-JSON במסד)
const getFirstImage = (product) => {
    if (!product.images) return null;
    try {
        const parsed = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
        return parsed && parsed.length > 0 ? toImageUrl(parsed[0]) : null;
    } catch {
        return null;
    }
};

const inputStyle = { padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '15px', flex: '1 1 180px' };

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // מצבי הסינון
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [supplier, setSupplier] = useState('all');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await apiFetch('/products', 'GET');
                setProducts(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // רשימות ערכים ייחודיות עבור תפריטי הסינון
    const categories = useMemo(
        () => [...new Set(products.map(p => p.category).filter(Boolean))],
        [products]
    );
    const suppliers = useMemo(
        () => [...new Set(products.map(p => p.supplier_name).filter(Boolean))],
        [products]
    );

    // סינון המוצרים לפי כל הקריטריונים
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = category === 'all' || p.category === category;
            const matchesSupplier = supplier === 'all' || p.supplier_name === supplier;
            return matchesSearch && matchesCategory && matchesSupplier;
        });
    }, [products, search, category, supplier]);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען את קטלוג המשתלה...</div>;
    if (error) return <div style={{ textAlign: 'center', color: 'red', marginTop: '50px' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>קטלוג המשתלה שלנו</h2>

            {/* סרגל סינון */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '25px', backgroundColor: '#f1f8e9', padding: '15px', borderRadius: '10px' }}>
                <input
                    type="text"
                    placeholder="🔍 חיפוש לפי שם מוצר..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={inputStyle}
                />
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                    <option value="all">כל הקטגוריות</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={supplier} onChange={(e) => setSupplier(e.target.value)} style={inputStyle}>
                    <option value="all">כל הספקים / החנויות</option>
                    {suppliers.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
                {filteredProducts.length === 0 ? (
                    <p style={{ textAlign: 'center', gridColumn: '1 / -1' }}>לא נמצאו מוצרים התואמים לסינון.</p>
                ) : (
                    filteredProducts.map((product) => {
                        const imageUrl = getFirstImage(product);
                        return (
                            <Link key={product.id} to={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <div style={{ border: '1px solid #ddd', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', backgroundColor: 'white', overflow: 'hidden', height: '100%', transition: 'transform 0.15s' }}>
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={product.name} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '180px', backgroundColor: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>🌱</div>
                                    )}
                                    <div style={{ padding: '18px' }}>
                                        <h3 style={{ margin: '0 0 6px 0', color: '#333' }}>{product.name}</h3>
                                        <p style={{ fontSize: '12px', color: '#999', margin: '0 0 8px 0' }}>מאת: {product.supplier_name}</p>
                                        <p style={{ fontSize: '14px', color: '#666', minHeight: '40px', margin: 0 }}>{product.description}</p>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '18px', color: '#4CAF50' }}>₪{product.price}</span>
                                            <span style={{ fontSize: '12px', backgroundColor: '#e8f5e9', padding: '5px 10px', borderRadius: '15px', color: '#2E7D32' }}>
                                                {product.category}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default ProductsPage;
