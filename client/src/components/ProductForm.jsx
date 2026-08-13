import React, { useState } from 'react';
import { toImageUrl } from '../services/api';

const CATEGORIES = ['זרעים', 'שתילים', 'צמחי בית', 'עצים', 'ציוד גינון'];

// טופס מוצר משותף לשימוש גם בהוספה וגם בעריכה.
// props:
//   initial   - אובייקט מוצר קיים (לעריכה) או null (להוספה)
//   onSubmit  - פונקציה אסינכרונית שמקבלת FormData מוכן
//   submitLabel - טקסט הכפתור
const ProductForm = ({ initial = null, onSubmit, submitLabel = 'שמור' }) => {
    const [name, setName] = useState(initial?.name || '');
    const [description, setDescription] = useState(initial?.description || '');
    const [price, setPrice] = useState(initial?.price || '');
    const [category, setCategory] = useState(initial?.category || CATEGORIES[0]);
    const [stockQuantity, setStockQuantity] = useState(initial?.stock_quantity ?? '');
    const [newImages, setNewImages] = useState([]);
    const [loading, setLoading] = useState(false);

    // תמונות קיימות (במצב עריכה) - מאפשרים להסיר בודדות
    const parseImages = (imgs) => {
        if (!imgs) return [];
        try {
            return typeof imgs === 'string' ? JSON.parse(imgs) : imgs;
        } catch {
            return [];
        }
    };
    const [existingImages, setExistingImages] = useState(parseImages(initial?.images));

    const removeExistingImage = (path) => {
        setExistingImages(existingImages.filter(img => img !== path));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('price', price);
        formData.append('category', category);
        formData.append('stock_quantity', stockQuantity || 0);
        // התמונות הקיימות שנשארו (רלוונטי לעריכה)
        formData.append('existing_images', JSON.stringify(existingImages));
        // תמונות חדשות שנוספו
        newImages.forEach((file) => formData.append('images', file));

        try {
            await onSubmit(formData);
        } finally {
            setLoading(false);
        }
    };

    const fieldStyle = { padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '15px' };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#f9f9f9', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
            <input type="text" placeholder="שם המוצר" value={name} onChange={(e) => setName(e.target.value)} required style={fieldStyle} />
            <textarea placeholder="תיאור המוצר" value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...fieldStyle, minHeight: '80px' }} />
            <input type="number" placeholder="מחיר (₪)" value={price} onChange={(e) => setPrice(e.target.value)} required min="0" step="0.01" style={fieldStyle} />

            <select value={category} onChange={(e) => setCategory(e.target.value)} style={fieldStyle}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <input type="number" placeholder="כמות במלאי" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} min="0" style={fieldStyle} />

            {/* תמונות קיימות (עריכה) */}
            {existingImages.length > 0 && (
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>תמונות קיימות:</label>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {existingImages.map((path) => (
                            <div key={path} style={{ position: 'relative' }}>
                                <img src={toImageUrl(path)} alt="" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                                <button type="button" onClick={() => removeExistingImage(path)}
                                    style={{ position: 'absolute', top: '-8px', insetInlineEnd: '-8px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '50%', width: '22px', height: '22px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>הוספת תמונות (עד 5):</label>
                <input type="file" accept="image/*" multiple onChange={(e) => setNewImages(Array.from(e.target.files))} style={{ ...fieldStyle, backgroundColor: 'white', width: '100%', boxSizing: 'border-box' }} />
            </div>

            <button type="submit" disabled={loading} style={{ padding: '15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                {loading ? 'שומר...' : submitLabel}
            </button>
        </form>
    );
};

export default ProductForm;
