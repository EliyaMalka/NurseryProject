import { jwtDecode } from 'jwt-decode';

// שליפת פרטי המשתמש המחובר מתוך הטוקן (או null אם אין/פג תוקף)
export const getCurrentUser = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
        const decoded = jwtDecode(token);
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
            localStorage.removeItem('token');
            return null;
        }
        return decoded; // { id, role, status, iat, exp }
    } catch {
        localStorage.removeItem('token');
        return null;
    }
};

export const logout = () => {
    localStorage.removeItem('token');
};
