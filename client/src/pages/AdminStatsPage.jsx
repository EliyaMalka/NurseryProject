import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';

const StatCard = ({ label, value, color }) => (
    <div style={{ backgroundColor: 'white', border: '1px solid #e0e0e0', borderRadius: '10px', padding: '25px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <div style={{ fontSize: '40px', fontWeight: 'bold', color }}>{value}</div>
        <div style={{ fontSize: '15px', color: '#666', marginTop: '8px' }}>{label}</div>
    </div>
);

const AdminStatsPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await apiFetch('/admin/stats', 'GET');
                setStats(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען סטטיסטיקות...</div>;
    if (error) return <div style={{ textAlign: 'center', color: 'red', marginTop: '50px' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>לוח סטטיסטיקות</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '20px', marginTop: '25px' }}>
                <StatCard label="לקוחות רשומים" value={stats.clients} color="#2196F3" />
                <StatCard label="ספקים פעילים" value={stats.activeSuppliers} color="#4CAF50" />
                <StatCard label="ספקים ממתינים לאישור" value={stats.pendingSuppliers} color="#FF9800" />
                <StatCard label="מוצרים בקטלוג" value={stats.products} color="#9C27B0" />
                <StatCard label="צמחים במעקב" value={stats.trackedPlants} color="#009688" />
                <StatCard label='סה"כ הזמנות' value={stats.totalOrders} color="#E91E63" />
                <StatCard label='סה"כ הכנסות (₪)' value={Number(stats.totalRevenue || 0).toFixed(0)} color="#795548" />
            </div>

            <h3 style={{ color: '#33691E', marginTop: '40px' }}>מוצרים לפי קטגוריה</h3>
            {stats.productsByCategory.length === 0 ? (
                <p style={{ color: '#666' }}>אין עדיין מוצרים.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px' }}>
                    {stats.productsByCategory.map((row) => {
                        const max = Math.max(...stats.productsByCategory.map(r => r.count));
                        const widthPct = max > 0 ? (row.count / max) * 100 : 0;
                        return (
                            <div key={row.category || 'ללא קטגוריה'} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ width: '120px', fontSize: '14px', textAlign: 'left' }}>{row.category || 'ללא קטגוריה'}</span>
                                <div style={{ flex: 1, backgroundColor: '#f1f8e9', borderRadius: '5px', overflow: 'hidden' }}>
                                    <div style={{ width: `${widthPct}%`, backgroundColor: '#4CAF50', color: 'white', padding: '6px 10px', fontSize: '13px', fontWeight: 'bold', borderRadius: '5px', minWidth: '30px' }}>
                                        {row.count}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminStatsPage;
