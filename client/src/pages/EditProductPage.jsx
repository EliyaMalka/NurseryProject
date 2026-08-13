import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import ProductForm from '../components/ProductForm';

const EditProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await apiFetch(`/products/${id}`, 'GET');
                setProduct(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleEdit = async (formData) => {
        try {
            await apiFetch(`/products/${id}`, 'PUT', formData);
            alert('המוצר עודכן בהצלחה!');
            navigate('/my-products');
        } catch (err) {
            alert('שגיאה בעדכון המוצר: ' + err.message);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען פרטי מוצר...</div>;
    if (error) return <div style={{ textAlign: 'center', color: 'red', marginTop: '50px' }}>{error}</div>;
    if (!product) return <div style={{ textAlign: 'center', marginTop: '50px' }}>המוצר לא נמצא.</div>;

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>עריכת מוצר</h2>
            <ProductForm initial={product} onSubmit={handleEdit} submitLabel="שמור שינויים" />
        </div>
    );
};

export default EditProductPage;
