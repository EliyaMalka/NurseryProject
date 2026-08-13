-- ============================================================
--  Nursery Project - MySQL Schema
--  מבנה מסד הנתונים המלא של הפרויקט.
--  להרצה: mysql -u root -p < schema.sql   (או דרך phpMyAdmin -> Import)
-- ============================================================

CREATE DATABASE IF NOT EXISTS nursery_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE nursery_db;

-- ------------------------------------------------------------
--  טבלת משתמשים - לקוחות, ספקים ומנהלים
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)                        NOT NULL,
    email       VARCHAR(150)                        NOT NULL UNIQUE,
    password    VARCHAR(255)                        NOT NULL, -- מוצפן ב-bcrypt
    role        ENUM('client', 'supplier', 'admin') NOT NULL DEFAULT 'client',
    status      VARCHAR(20)                         NOT NULL DEFAULT 'active',
    created_at  TIMESTAMP                           DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
--  טבלת מוצרים - קטלוג המשתלה
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    supplier_id    INT            NOT NULL,
    name           VARCHAR(150)   NOT NULL,
    description    TEXT,
    price          DECIMAL(10, 2) NOT NULL DEFAULT 0,
    category       VARCHAR(100),
    stock_quantity INT            NOT NULL DEFAULT 0,
    images         JSON,          -- מערך של נתיבי תמונות יחסיים, למשל: ["/uploads/123.jpg"]
    created_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_supplier
        FOREIGN KEY (supplier_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
--  טבלת מעקב צמחים - יומן הגידול האישי של כל משתמש
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plant_trackers (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    user_id             INT          NOT NULL,
    plant_name          VARCHAR(150) NOT NULL,
    planting_date       DATE,
    notes               TEXT,
    image_url           VARCHAR(255),
    specific_conditions JSON,        -- תנאים ספציפיים (תאורה, השקיה וכו')
    created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_plants_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
--  טבלת עגלת קניות - פריטים בעגלה לכל משתמש
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cart_items (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cart_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT uq_cart_user_product UNIQUE (user_id, product_id)
);

-- ------------------------------------------------------------
--  טבלת הזמנות - הזמנה שבוצעה על ידי לקוח
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    client_id   INT            NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    status      VARCHAR(30)    NOT NULL DEFAULT 'new', -- new / processing / shipped / done
    created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_client
        FOREIGN KEY (client_id) REFERENCES users (id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
--  טבלת פריטי הזמנה - כל שורה שייכת לספק שלה (כדי שכל ספק יראה רק את הפריטים שלו)
--  שם ומחיר המוצר נשמרים כ-snapshot כדי שההזמנה תישאר תקינה גם אם המוצר ישתנה/יימחק
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    order_id     INT            NOT NULL,
    product_id   INT,
    supplier_id  INT            NOT NULL,
    product_name VARCHAR(150)   NOT NULL,
    price        DECIMAL(10, 2) NOT NULL,
    quantity     INT            NOT NULL DEFAULT 1,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL,
    CONSTRAINT fk_order_items_supplier
        FOREIGN KEY (supplier_id) REFERENCES users (id) ON DELETE CASCADE
);
