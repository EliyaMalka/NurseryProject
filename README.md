# 🌱 Nursery Project — המשתלה

אתר Full-Stack לניהול משתלה: חנות שתילים וזרעים, מעקב אישי אחרי צמחים, והזמנות לספקים — כולל אבחון תמונת צמח באמצעות Gemini.

## סוגי משתמשים

| תפקיד | הרשאות |
|--------|--------|
| **לקוח** | חנות, עגלה, הזמנות, יומן גידול, רופא הצמחים (Gemini) |
| **ספק** | נרשם וממתין לאישור מנהל. לאחר אישור: ניהול המוצרים שלו והזמנות שהגיעו אליו |
| **מנהל** | אישור/דחיית ספקים, ניהול כל המוצרים, צפייה בכל ההזמנות, סטטיסטיקות |

## דרישות מקדימות

- Node.js
- Docker Desktop (ל-MySQL + phpMyAdmin)
- מפתח [Google Gemini API](https://aistudio.google.com/app/apikey)

## התקנה והרצה

### 1. מסד נתונים

```bash
docker compose up -d
```

phpMyAdmin זמין בכתובת [http://localhost:8080](http://localhost:8080).

ייבא את הסכמה:

```bash
# מתוך תיקיית server, או דרך phpMyAdmin -> Import
mysql -u root -p nursery_db < schema.sql
```

### 2. שרת

```bash
cd server
cp .env.example .env
# ערוך את .env: סיסמת MySQL, JWT_SECRET, ומפתח Gemini
npm install
npm run dev
```

השרת רץ ב-[http://localhost:5000](http://localhost:5000).

### 3. לקוח

```bash
cd client
npm install
npm run dev
```

הלקוח רץ ב-[http://localhost:5173](http://localhost:5173).

## מבנה הפרויקט

```
NurseryProject/
├── client/          # React + Vite
├── server/          # Node.js + Express + MySQL
│   └── schema.sql   # מבנה מסד הנתונים
└── docker-compose.yml
```

## טכנולוגיות

- React, React Router, Fetch
- Express, JWT, bcrypt, Multer
- MySQL
- Google Gemini (`gemini-flash-latest`) לאבחון תמונות צמחים
