import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const AdminSuppliersPage = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchPending = async () => {
        try {
            const data = await apiFetch('/admin/suppliers/pending', 'GET');
            setSuppliers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleDecision = async (id, action) => {
        try {
            await apiFetch(`/admin/suppliers/${id}/${action}`, 'PATCH');
            setSuppliers(suppliers.filter(s => s.id !== id));
        } catch (err) {
            alert('שגיאה בעדכון הספק: ' + err.message);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען בקשות ספקים...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>ניהול בקשות ספקים</h2>

            {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

            {suppliers.length === 0 ? (
                <p style={{ textAlign: 'center', marginTop: '40px', color: '#666' }}>אין כרגע ספקים הממתינים לאישור.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '25px' }}>
                    {suppliers.map((s) => (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #ddd', padding: '15px 20px', borderRadius: '8px', backgroundColor: 'white', gap: '15px', flexWrap: 'wrap' }}>
                            <div>
                                <h4 style={{ margin: '0 0 5px 0' }}>{s.name}</h4>
                                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>{s.email}</p>
                                <p style={{ margin: '4px 0 0 0', color: '#999', fontSize: '12px' }}>
                                    נרשם: {new Date(s.created_at).toLocaleDateString('he-IL')}
                                </p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={() => handleDecision(s.id, 'approve')} style={{ backgroundColor: '#4CAF50', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    אישור
                                </button>
                                <button onClick={() => handleDecision(s.id, 'reject')} style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    דחייה
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminSuppliersPage;
