const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // הוספנו ייבוא של ספריית ה-JWT
const User = require('../models/userModel');

// --- פונקציית ההרשמה (קיימת) ---
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'נא למלא את כל שדות החובה' });
        }

        // הרשמה מותרת רק כלקוח או כספק. מנהל לא נרשם דרך הטופס הציבורי.
        const allowedRoles = ['client', 'supplier'];
        const requestedRole = allowedRoles.includes(role) ? role : 'client';

        const userExists = await User.findUserByEmail(email);
        if (userExists) {
            return res.status(400).json({ message: 'משתמש עם אימייל זה כבר קיים במערכת' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // ספק נכנס במצב "ממתין לאישור מנהל", לקוח פעיל מיד
        const status = requestedRole === 'supplier' ? 'pending' : 'active';

        const result = await User.createUser({ name, email, hashedPassword, role: requestedRole, status });

        res.status(201).json({
            message: requestedRole === 'supplier'
                ? 'ההרשמה כספק נקלטה! החשבון ממתין לאישור מנהל לפני שתוכל להתחבר.'
                : 'המשתמש נוצר בהצלחה!',
            userId: result.insertId,
            pendingApproval: requestedRole === 'supplier'
        });

    } catch (error) {
        console.error('Error in registerUser:', error);
        res.status(500).json({ message: 'שגיאת שרת פנימית בעת יצירת המשתמש' });
    }
};

// --- פונקציית ההתחברות (חדשה!) ---
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. וידוא שהמשתמש הזין נתונים
        if (!email || !password) {
            return res.status(400).json({ message: 'נא למלא אימייל וסיסמה' });
        }

        // 2. חיפוש המשתמש במסד הנתונים
        const user = await User.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'אימייל או סיסמה שגויים' });
        }

        // 3. השוואת הסיסמה שהוזנה מול הסיסמה המוצפנת במסד הנתונים
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'אימייל או סיסמה שגויים' });
        }

        // 3.5 חסימת התחברות לספק שטרם אושר על ידי מנהל
        if (user.role === 'supplier') {
            if (user.status === 'pending') {
                return res.status(403).json({ message: 'החשבון שלך ממתין לאישור מנהל. נסה שוב לאחר האישור.' });
            }
            if (user.status === 'rejected') {
                return res.status(403).json({ message: 'בקשת ההרשמה שלך כספק נדחתה על ידי המנהל.' });
            }
        }

        // 4. יצירת הטוקן (JWT) שכולל את מזהה המשתמש, התפקיד והסטטוס שלו
        const token = jwt.sign(
            { 
                id: user.id, 
                role: user.role, 
                status: user.status 
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' } // הטוקן יפוג בעוד יום אחד
        );

        // 5. שליחת התשובה ללקוח עם הטוקן ופרטי המשתמש הבסיסיים (ללא הסיסמה!)
        res.json({
            message: 'התחברות בוצעה בהצלחה',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error in loginUser:', error);
        res.status(500).json({ message: 'שגיאת שרת פנימית בעת התחברות' });
    }
};

// חשיפת שתי הפונקציות החוצה
module.exports = {
    registerUser,
    loginUser
};