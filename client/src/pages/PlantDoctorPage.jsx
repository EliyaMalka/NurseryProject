import React, { useState } from 'react';
import { apiFetch } from '../services/api';
import Spinner from '../components/Spinner';

const PlantDoctorPage = () => {
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [question, setQuestion] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
        setDiagnosis('');
        setError('');
        setPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) {
            setError('נא להעלות תמונה של הצמח');
            return;
        }
        setLoading(true);
        setError('');
        setDiagnosis('');

        const formData = new FormData();
        formData.append('image', image);
        if (question.trim()) formData.append('question', question.trim());

        try {
            const data = await apiFetch('/ai/diagnose', 'POST', formData);
            setDiagnosis(data.diagnosis);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '750px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>🩺 רופא הצמחים החכם</h2>
            <p style={{ textAlign: 'center', color: '#666', marginTop: '-5px' }}>
                העלה תמונה של הצמח שלך וקבל אבחון מבוסס בינה מלאכותית (Gemini)
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#f1f8e9', padding: '25px', borderRadius: '10px', border: '1px solid #c5e1a5', marginTop: '20px' }}>
                <input type="file" accept="image/*" onChange={handleImageChange} style={{ padding: '10px', backgroundColor: 'white', borderRadius: '5px', border: '1px solid #ccc' }} />

                {preview && (
                    <img src={preview} alt="תצוגה מקדימה" style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: '8px', backgroundColor: 'white' }} />
                )}

                <textarea
                    placeholder="שאלה ספציפית (רשות) - לדוגמה: העלים מצהיבים, מה הסיבה?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    style={{ padding: '10px', minHeight: '70px', borderRadius: '5px', border: '1px solid #ccc' }}
                />

                <button type="submit" disabled={loading} style={{ padding: '13px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
                    {loading ? '🔬 מאבחן את הצמח...' : 'אבחן את הצמח'}
                </button>
            </form>

            {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '15px' }}>{error}</p>}

            {loading && (
                <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', marginTop: '25px', border: '1px solid #e0e0e0' }}>
                    <Spinner size={56} text="גימיני מנתח את הצמח שלך... 🌱" />
                </div>
            )}

            {diagnosis && (
                <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', marginTop: '25px', border: '1px solid #e0e0e0' }}>
                    <h3 style={{ color: '#2E7D32', marginTop: 0 }}>תוצאת האבחון:</h3>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.7', color: '#333' }}>{diagnosis}</div>
                </div>
            )}
        </div>
    );
};

export default PlantDoctorPage;
