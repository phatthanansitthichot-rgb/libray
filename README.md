# ระบบการยืมคืนหนังสือบนอุปกรณ์เคลื่อนที่ (SmartLib Mobile Web App)

เว็บแอปพลิเคชันแบบ Mobile-First สำหรับการยืม-คืนหนังสือและบริหารจัดการห้องสมุด ครอบคลุมหัวข้อ **2.1** และ **2.2**

## โครงสร้างไฟล์
- `index.html` — หน้าจอแอปพลิเคชันทั้งหมด (Home, Books, Auth, Borrow, Return, History, Admin, Database Inspector)
- `css/styles.css` — สไตล์ UI สำหรับอุปกรณ์เคลื่อนที่ (Mobile Frame & Responsive Layout)
- `js/db.js` — ชั้นจัดการฐานข้อมูลเชิงสัมพันธ์ (4 ตาราง: `members`, `admins`, `books`, `borrow_records`) พร้อมตรวจสอบ PK/FK และบันทึกถาวรด้วย `localStorage`
- `js/app.js` — ระบบควบคุมหน้าจอ การสมัครสมาชิก เข้าสู่ระบบ ยืม/คืนหนังสือ และระบบผู้ดูแลระบบ
- `database/library_db.sql` — สคริปต์ SQL สำหรับสร้างตาราง (DDL) และข้อมูลตัวอย่าง (DML)
- `start-app.bat` / `start-server.ps1` — ตัวเปิดเว็บเซิร์ฟเวอร์ในเครื่อง (`http://localhost:8080`)

## วิธีเปิดใช้งาน
1. **วิธีที่ 1 (แนะนำ):** ดับเบิลคลิกไฟล์ `start-app.bat` เพื่อเปิดเซิร์ฟเวอร์ที่ `http://localhost:8080`
2. **วิธีที่ 2:** เปิดไฟล์ `index.html` ด้วยเว็บเบราว์เซอร์ (Chrome / Edge / Safari บนมือถือ) ได้ทันที

## บัญชีทดสอบ
- **สมาชิก (Member):** `somchai` / `1234` (หรือ `somying` / `1234`, `kitti` / `1234`)
- **ผู้ดูแลระบบ (Admin):** `admin` / `admin1234` (หรือ `staff01` / `staff1234`)
