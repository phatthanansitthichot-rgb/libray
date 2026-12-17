-- ============================================================================
-- ระบบการยืมคืนหนังสือบนอุปกรณ์เคลื่อนที่ (Mobile Book Borrowing & Returning System)
-- หัวข้อ 2.1.3 - 2.1.4: โครงสร้างฐานข้อมูล (4 ตาราง) พร้อม Primary Key (PK),
-- Foreign Key (FK) และข้อมูลตัวอย่างไม่น้อยกว่า 3 รายการต่อตาราง
-- รองรับ SQLite / MySQL
-- ============================================================================

-- 1. ตารางข้อมูลสมาชิก (members)
CREATE TABLE members (
    member_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    student_code VARCHAR(20)  NOT NULL UNIQUE,
    full_name    VARCHAR(100) NOT NULL,
    email        VARCHAR(100) NOT NULL UNIQUE,
    phone        VARCHAR(20)  NOT NULL,
    username     VARCHAR(50)  NOT NULL UNIQUE,
    password     VARCHAR(255) NOT NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. ตารางข้อมูลผู้ดูแลระบบ (admins)
CREATE TABLE admins (
    admin_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name  VARCHAR(100) NOT NULL,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(50)  NOT NULL DEFAULT 'บรรณารักษ์',
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. ตารางข้อมูลหนังสือ (books)
CREATE TABLE books (
    book_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    isbn         VARCHAR(20)  NOT NULL UNIQUE,
    title        VARCHAR(200) NOT NULL,
    author       VARCHAR(100) NOT NULL,
    category     VARCHAR(80)  NOT NULL,
    publisher    VARCHAR(100) NOT NULL,
    publish_year INTEGER      NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'available', -- 'available' = ว่างสามารถยืมได้, 'borrowed' = ถูกยืมแล้ว
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. ตารางข้อมูลการยืมคืนหนังสือ (borrow_records)
CREATE TABLE borrow_records (
    record_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id   INTEGER     NOT NULL,
    book_id     INTEGER     NOT NULL,
    borrow_date DATE        NOT NULL,
    due_date    DATE        NOT NULL,
    return_date DATE        NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'borrowed', -- 'borrowed' = กำลังยืม, 'returned' = คืนแล้ว
    note        TEXT        NULL,
    FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (book_id)   REFERENCES books(book_id)     ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ============================================================================
-- ข้อมูลตัวอย่างสำหรับทดสอบ (ไม่น้อยกว่า 3 รายการต่อตาราง)
-- ============================================================================

-- ข้อมูลสมาชิกตัวอย่าง (4 รายการ)
INSERT INTO members (member_id, student_code, full_name, email, phone, username, password, created_at) VALUES
(1, 'STD67001', 'สมชาย ใจดี',       'somchai@example.ac.th',   '081-234-5678', 'somchai', '1234', '2026-12-01 09:00:00'),
(2, 'STD67002', 'สมหญิง รักเรียน',  'somying@example.ac.th',   '082-345-6789', 'somying', '1234', '2026-12-02 10:30:00'),
(3, 'STD67003', 'กิตติพงษ์ พัฒนา', 'kittipong@example.ac.th', '083-456-7890', 'kitti',   '1234', '2026-12-03 14:15:00'),
(4, 'STD67004', 'นภัสสร สุขสันต์', 'napassorn@example.ac.th', '084-567-8901', 'napat',   '1234', '2026-12-04 11:20:00');

-- ข้อมูลผู้ดูแลระบบตัวอย่าง (3 รายการ)
INSERT INTO admins (admin_id, full_name, username, password, role, created_at) VALUES
(1, 'อ.วิชัย บรรณารักษ์', 'admin',      'admin1234', 'หัวหน้าบรรณารักษ์', '2026-11-25 08:00:00'),
(2, 'คุณสุภาวดี จัดเก็บ',  'staff01',    'staff1234', 'เจ้าหน้าที่บริการ',  '2026-11-26 08:30:00'),
(3, 'คุณธนากร ดูแลระบบ', 'sysadmin',   'sys1234',   'ผู้ดูแลระบบไอที',   '2026-11-27 09:00:00');

-- ข้อมูลหนังสือตัวอย่าง (6 รายการ)
INSERT INTO books (book_id, isbn, title, author, category, publisher, publish_year, status, created_at) VALUES
(1, '978-616-001-001-1', 'การพัฒนาเว็บแอปพลิเคชันสมัยใหม่',     'ดร.สมศักดิ์ เทคโนโลยี', 'เทคโนโลยีสารสนเทศ', 'ซีเอ็ดยูเคชั่น',     2567, 'available', '2026-12-01 08:00:00'),
(2, '978-616-001-002-8', 'พื้นฐานการออกแบบฐานข้อมูลเชิงสัมพันธ์', 'ผศ.อรุณี ข้อมูลดี',     'ฐานข้อมูล',          'โปรวิชั่น',          2566, 'borrowed',  '2026-12-01 08:10:00'),
(3, '978-616-001-003-5', 'การเขียนโปรแกรมบนอุปกรณ์เคลื่อนที่',    'อ.ภาคภูมิ โมบายล์',     'พัฒนาแอปพลิเคชัน',  'ไอดีซี พรีเมียร์',   2568, 'available', '2026-12-01 08:20:00'),
(4, '978-616-001-004-2', 'UX/UI Design สำหรับมือถือยุคใหม่',     'พิมพ์ชนก ดีไซน์',       'การออกแบบ',         'อมรินทร์',           2567, 'borrowed',  '2026-12-01 08:30:00'),
(5, '978-616-001-005-9', 'โครงสร้างข้อมูลและอัลกอริทึม',          'รศ.ณัฐพล ตรรกะ',        'วิทยาการคอมพิวเตอร์', 'จุฬาลงกรณ์ฯ',      2566, 'available', '2026-12-01 08:40:00'),
(6, '978-616-001-006-6', 'ปัญญาประดิษฐ์เบื้องต้นสำหรับนักศึกษา',  'ดร.ธีรภัทร เอไอ',       'ปัญญาประดิษฐ์',     'ซีเอ็ดยูเคชั่น',     2568, 'available', '2026-12-01 08:50:00');

-- ข้อมูลประวัติการยืมคืนตัวอย่าง (4 รายการ)
INSERT INTO borrow_records (record_id, member_id, book_id, borrow_date, due_date, return_date, status, note) VALUES
(1, 1, 1, '2026-12-05', '2026-12-12', '2026-12-10', 'returned', 'คืนหนังสือสภาพสมบูรณ์'),
(2, 1, 2, '2026-12-14', '2026-12-21', NULL,         'borrowed', 'ยืมเพื่อทำโครงงานฐานข้อมูล'),
(3, 2, 4, '2026-12-15', '2026-12-22', NULL,         'borrowed', 'ยืมเพื่อศึกษางานออกแบบหน้าจอ'),
(4, 3, 5, '2026-12-06', '2026-12-13', '2026-12-12', 'returned', 'ส่งคืนตรงเวลา');
