import React, { useState, useEffect } from 'react';
import { apiFetch, toImageUrl } from '../services/api';

const MyPlantsPage = () => {
    const [plants, setPlants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // סטייטים לטופס הוספת צמח חדש
    const [plantName, setPlantName] = useState('');
    const [plantingDate, setPlantingDate] = useState('');
    const [notes, setNotes] = useState('');
    const [image, setImage] = useState(null);

    // פונקציה לשליפת כל הצמחים של המשתמש מהשרת
    const fetchPlants = async () => {
        try {
            const data = await apiFetch('/plants', 'GET');
            setPlants(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // הפעלה אוטומטית של השליפה בעת טעינת העמוד
    useEffect(() => {
        fetchPlants();
    }, []);

    // פונקציה לטיפול בשליחת הטופס והעלאת התמונה
    const handleAddPlant = async (e) => {
        e.preventDefault();
        
        // אנו חייבים להשתמש ב-FormData כי אנחנו מעבירים קובץ מדיה פיזי
        const formData = new FormData();
        formData.append('plant_name', plantName);
        if (plantingDate) formData.append('planting_date', plantingDate);
        if (notes) formData.append('notes', notes);
        if (image) formData.append('image', image); // צירוף קובץ התמונה

        try {
            await apiFetch('/plants', 'POST', formData);
            alert('הצמח נוסף בהצלחה ליומן!');
            
            // איפוס הטופס לאחר הצלחה
            setPlantName('');
            setPlantingDate('');
            setNotes('');
            setImage(null);
            
            // משיכת הנתונים מחדש כדי להציג את הצמח החדש
            fetchPlants();
        } catch (err) {
            alert('שגיאה בהוספת הצמח: ' + err.message);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>טוען את יומן הגידול...</div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>יומן הגידול שלי</h2>
            
            {/* טופס הוספת צמח חדש למעקב */}
            <div style={{ backgroundColor: '#f1f8e9', padding: '25px', borderRadius: '10px', marginBottom: '40px', border: '1px solid #c5e1a5' }}>
                <h3 style={{ marginTop: 0, color: '#33691E' }}>תיעוד צמח חדש</h3>
                <form onSubmit={handleAddPlant} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <input type="text" placeholder="שם הצמח (לדוגמה: זרעי ארז דאודר)" value={plantName} onChange={(e) => setPlantName(e.target.value)} required style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                    <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                    <textarea placeholder="הערות, תנאי תאורה, כמויות השקיה..." value={notes} onChange={(e) => setNotes(e.target.value)} style={{ padding: '10px', minHeight: '80px', borderRadius: '5px', border: '1px solid #ccc' }} />
                    <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} style={{ padding: '10px', backgroundColor: 'white', borderRadius: '5px', border: '1px solid #ccc' }} />
                    <button type="submit" style={{ padding: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>הוסף ליומן</button>
                </form>
            </div>

            {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

            {/* רשת תצוגת הצמחים (Grid) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px' }}>
                {plants.length === 0 ? (
                    <p style={{ textAlign: 'center', gridColumn: '1 / -1', fontSize: '18px', color: '#666' }}>עוד לא תיעדת צמחים ביומן. הוסף את הצמח הראשון שלך למעלה!</p>
                ) : (
                    plants.map((plant) => (
                        <div key={plant.id} style={{ border: '1px solid #e0e0e0', padding: '20px', borderRadius: '10px', backgroundColor: 'white', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                            <h4 style={{ margin: '0 0 10px 0', fontSize: '20px', color: '#2E7D32' }}>{plant.plant_name}</h4>
                            <p style={{ fontSize: '13px', color: '#757575', marginBottom: '10px' }}>
                                תאריך תחילת מעקב: {plant.planting_date ? new Date(plant.planting_date).toLocaleDateString('he-IL') : 'לא צוין'}
                            </p>
                            <p style={{ fontSize: '15px', color: '#333', minHeight: '50px' }}>{plant.notes}</p>
                            
                            {/* הצגת התמונה - אנו משתמשים בכתובת השרת המלאה בשילוב עם הנתיב שנשמר ב-MySQL */}
                            {plant.image_url && (
                                <img 
                                    src={toImageUrl(plant.image_url)} 
                                    alt={plant.plant_name} 
                                    style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginTop: '15px' }} 
                                />
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MyPlantsPage;