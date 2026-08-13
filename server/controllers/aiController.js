const { GoogleGenAI } = require('@google/genai');

// --- הפרומפט הבסיסי (System Instruction) שנשלח לגימיני בכל בקשה ---
// מגדיר את ה"רקע" הקבוע: מי המומחה, מה מטרתו, ואיך לבנות את התשובה.
const BASE_PROMPT = `
אתה "רופא צמחים" מומחה ובוטנאי מנוסה עבור אתר משתלה בעברית.
תפקידך לנתח תמונה של צמח שהמשתמש מעלה, ולספק אבחון מקצועי, ברור וידידותי בעברית בלבד.

בכל אבחון התייחס (רק למה שרלוונטי מהתמונה) לנקודות הבאות:
1. זיהוי הצמח - נסה לזהות את סוג הצמח (אם ניתן).
2. מצב בריאותי כללי - האם הצמח נראה בריא, חולה או בסכנה.
3. בעיות אפשריות - מחלות, מזיקים, חוסרים תזונתיים, סימני ריקבון.
4. תנאי גידול - סימנים לחשיפה מרובה/מועטה לשמש, השקיית יתר או השקיה בחסר, בעיות ניקוז.
5. המלצות טיפול - צעדים פרקטיים לשיפור מצב הצמח.

הנחיות חשובות:
- ענה תמיד בעברית, בטון מקצועי אך נגיש.
- ארגן את התשובה בכותרות וסעיפים ברורים (אפשר להשתמש בסימני נקודה).
- אם התמונה אינה של צמח או אינה ברורה מספיק - ציין זאת בנימוס ובקש תמונה טובה יותר.
- אל תמציא מידע שאינך בטוח בו; ציין רמת ודאות כשצריך.
- אם המשתמש שאל שאלה ספציפית - התייחס אליה במפורש בנוסף לאבחון הכללי.
`.trim();

// אבחון תמונת צמח באמצעות Gemini
const diagnosePlant = async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'מפתח ה-API של Gemini אינו מוגדר בשרת' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'נא להעלות תמונה של הצמח' });
        }

        // שאלת המשתמש (רשות)
        const userQuestion = (req.body.question || '').trim();
        const userText = userQuestion
            ? `שאלת המשתמש: ${userQuestion}\n\nאנא אבחן את הצמח בתמונה והתייחס גם לשאלה.`
            : 'אנא אבחן את הצמח בתמונה המצורפת.';

        // אתחול הלקוח של Gemini
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        // המרת התמונה ל-base64 (הגיעה כ-buffer מ-multer memoryStorage)
        const imageBase64 = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: [
                {
                    role: 'user',
                    parts: [
                        { text: userText },
                        { inlineData: { mimeType: req.file.mimetype, data: imageBase64 } }
                    ]
                }
            ],
            config: {
                systemInstruction: BASE_PROMPT
            }
        });

        const diagnosis = response.text;

        if (!diagnosis) {
            return res.status(502).json({ message: 'לא התקבלה תשובה מ-Gemini, נסה שוב' });
        }

        res.json({ diagnosis });

    } catch (error) {
        console.error('Error in diagnosePlant:', error);
        res.status(500).json({ message: 'שגיאה באבחון הצמח. ודא שמפתח ה-API תקין ונסה שוב.' });
    }
};

module.exports = { diagnosePlant };
