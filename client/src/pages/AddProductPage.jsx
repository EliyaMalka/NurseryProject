import React from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import ProductForm from '../components/ProductForm';

const AddProductPage = () => {
    const navigate = useNavigate();

    const handleAdd = async (formData) => {
        try {
            await apiFetch('/products', 'POST', formData);
            alert('המוצר נוסף בהצלחה לקטלוג!');
            navigate('/my-products');
        } catch (error) {
            alert('שגיאה בהוספת המוצר: ' + error.message);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
            <h2 style={{ textAlign: 'center', color: '#2E7D32' }}>הוספת מוצר חדש למשתלה</h2>
            <ProductForm onSubmit={handleAdd} submitLabel="הוסף לקטלוג" />
        </div>
    );
};

export default AddProductPage;
