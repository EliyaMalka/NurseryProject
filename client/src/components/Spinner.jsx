import React from 'react';

// ספינר טעינה לשימוש חוזר בכל האפליקציה
const Spinner = ({ size = 48, color = '#4CAF50', text = '' }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '15px', padding: '20px' }}>
            <div
                style={{
                    width: size,
                    height: size,
                    border: `${Math.max(3, size / 12)}px solid #e0e0e0`,
                    borderTopColor: color,
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                }}
            />
            {text && <p style={{ margin: 0, color: '#2E7D32', fontWeight: 'bold', animation: 'pulse 1.5s ease-in-out infinite' }}>{text}</p>}
        </div>
    );
};

export default Spinner;
