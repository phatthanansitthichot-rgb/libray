/**
 * ============================================================================
 * Mobile Library Relational Database Layer (js/db.js)
 * เชื่อมต่อโครงสร้างตารางข้อมูลทั้ง 4 ตาราง (ตามข้อ 2.1.3 - 2.1.4 และ 2.2.2):
 *   1. members        (PK: member_id)
 *   2. admins         (PK: admin_id)
 *   3. books          (PK: book_id)
 *   4. borrow_records (PK: record_id, FK: member_id -> members, FK: book_id -> books)
 * บันทึกข้อมูลถาวรในเบราว์เซอร์ด้วย localStorage พร้อมตรวจสอบความถูกต้องของ PK/FK
 * ============================================================================
 */

const DB_STORAGE_KEY = 'mobile_library_db_v1';

const SEED_DATA = {
  sequences: {
    members: 4,
    admins: 3,
    books: 6,
    borrow_records: 4
  },
  members: [
    {
      member_id: 1,
      student_code: 'STD67001',
      full_name: 'สมชาย ใจดี',
      email: 'somchai@example.ac.th',
      phone: '081-234-5678',
      username: 'somchai',
      password: '1234',
      created_at: '2026-12-01 09:00:00'
    },
    {
      member_id: 2,
      student_code: 'STD67002',
      full_name: 'สมหญิง รักเรียน',
      email: 'somying@example.ac.th',
      phone: '082-345-6789',
      username: 'somying',
      password: '1234',
      created_at: '2026-12-02 10:30:00'
    },
    {
      member_id: 3,
      student_code: 'STD67003',
      full_name: 'กิตติพงษ์ พัฒนา',
      email: 'kittipong@example.ac.th',
      phone: '083-456-7890',
      username: 'kitti',
      password: '1234',
      created_at: '2026-12-03 14:15:00'
    },
    {
      member_id: 4,
      student_code: 'STD67004',
      full_name: 'นภัสสร สุขสันต์',
      email: 'napassorn@example.ac.th',
      phone: '084-567-8901',
      username: 'napat',
      password: '1234',
      created_at: '2026-12-04 11:20:00'
    }
  ],
  admins: [
    {
      admin_id: 1,
      full_name: 'อ.วิชัย บรรณารักษ์',
      username: 'admin',
      password: 'admin1234',
      role: 'หัวหน้าบรรณารักษ์',
      created_at: '2026-11-25 08:00:00'
    },
    {
      admin_id: 2,
      full_name: 'คุณสุภาวดี จัดเก็บ',
      username: 'staff01',
      password: 'staff1234',
      role: 'เจ้าหน้าที่บริการ',
      created_at: '2026-11-26 08:30:00'
    },
    {
      admin_id: 3,
      full_name: 'คุณธนากร ดูแลระบบ',
      username: 'sysadmin',
      password: 'sys1234',
      role: 'ผู้ดูแลระบบไอที',
      created_at: '2026-11-27 09:00:00'
    }
  ],
  books: [
    {
      book_id: 1,
      isbn: '978-616-001-001-1',
      title: 'การพัฒนาเว็บแอปพลิเคชันสมัยใหม่',
      author: 'ดร.สมศักดิ์ เทคโนโลยี',
      category: 'เทคโนโลยีสารสนเทศ',
      publisher: 'ซีเอ็ดยูเคชั่น',
      publish_year: 2567,
      cover_color: '#2563eb',
      status: 'available',
      created_at: '2026-12-01 08:00:00'
    },
    {
      book_id: 2,
      isbn: '978-616-001-002-8',
      title: 'พื้นฐานการออกแบบฐานข้อมูลเชิงสัมพันธ์',
      author: 'ผศ.อรุณี ข้อมูลดี',
      category: 'ฐานข้อมูล',
      publisher: 'โปรวิชั่น',
      publish_year: 2566,
      cover_color: '#7c3aed',
      status: 'borrowed',
      created_at: '2026-12-01 08:10:00'
    },
    {
      book_id: 3,
      isbn: '978-616-001-003-5',
      title: 'การเขียนโปรแกรมบนอุปกรณ์เคลื่อนที่',
      author: 'อ.ภาคภูมิ โมบายล์',
      category: 'พัฒนาแอปพลิเคชัน',
      publisher: 'ไอดีซี พรีเมียร์',
      publish_year: 2568,
      cover_color: '#0891b2',
      status: 'available',
      created_at: '2026-12-01 08:20:00'
    },
    {
      book_id: 4,
      isbn: '978-616-001-004-2',
      title: 'UX/UI Design สำหรับมือถือยุคใหม่',
      author: 'พิมพ์ชนก ดีไซน์',
      category: 'การออกแบบ',
      publisher: 'อมรินทร์',
      publish_year: 2567,
      cover_color: '#db2777',
      status: 'borrowed',
      created_at: '2026-12-01 08:30:00'
    },
    {
      book_id: 5,
      isbn: '978-616-001-005-9',
      title: 'โครงสร้างข้อมูลและอัลกอริทึม',
      author: 'รศ.ณัฐพล ตรรกะ',
      category: 'วิทยาการคอมพิวเตอร์',
      publisher: 'จุฬาลงกรณ์ฯ',
      publish_year: 2566,
      cover_color: '#059669',
      status: 'available',
      created_at: '2026-12-01 08:40:00'
    },
    {
      book_id: 6,
      isbn: '978-616-001-006-6',
      title: 'ปัญญาประดิษฐ์เบื้องต้นสำหรับนักศึกษา',
      author: 'ดร.ธีรภัทร เอไอ',
      category: 'ปัญญาประดิษฐ์',
      publisher: 'ซีเอ็ดยูเคชั่น',
      publish_year: 2568,
      cover_color: '#d97706',
      status: 'available',
      created_at: '2026-12-01 08:50:00'
    }
  ],
  borrow_records: [
    {
      record_id: 1,
      member_id: 1,
      book_id: 1,
      borrow_date: '2026-12-05',
      due_date: '2026-12-12',
      return_date: '2026-12-10',
      status: 'returned',
      note: 'คืนหนังสือสภาพสมบูรณ์'
    },
    {
      record_id: 2,
      member_id: 1,
      book_id: 2,
      borrow_date: '2026-12-14',
      due_date: '2026-12-21',
      return_date: null,
      status: 'borrowed',
      note: 'ยืมเพื่อทำโครงงานฐานข้อมูล'
    },
    {
      record_id: 3,
      member_id: 2,
      book_id: 4,
      borrow_date: '2026-12-15',
      due_date: '2026-12-22',
      return_date: null,
      status: 'borrowed',
      note: 'ยืมเพื่อศึกษางานออกแบบหน้าจอ'
    },
    {
      record_id: 4,
      member_id: 3,
      book_id: 5,
      borrow_date: '2026-12-06',
      due_date: '2026-12-13',
      return_date: '2026-12-12',
      status: 'returned',
      note: 'ส่งคืนตรงเวลา'
    }
  ]
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function todayDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

class LibraryDatabase {
  constructor() {
    this.data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.members && parsed.admins && parsed.books && parsed.borrow_records) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Database read warning, initializing seed data:', e);
    }
    const seeded = clone(SEED_DATA);
    this._save(seeded);
    return seeded;
  }

  _save(state = this.data) {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save database to localStorage:', e);
    }
  }

  resetToSeed() {
    this.data = clone(SEED_DATA);
    this._save();
    return this.getStats();
  }

  // ---- Statistics ----
  getStats() {
    const books = this.data.books;
    const availableCount = books.filter((b) => b.status === 'available').length;
    const borrowedCount = books.filter((b) => b.status === 'borrowed').length;
    return {
      totalBooks: books.length,
      availableBooks: availableCount,
      borrowedBooks: borrowedCount,
      totalMembers: this.data.members.length,
      totalAdmins: this.data.admins.length,
      totalRecords: this.data.borrow_records.length
    };
  }

  // ---- Table: members (ข้อ 2.2.4, 2.2.5, 2.2.12) ----
  getAllMembers() {
    return this.data.members.map((m) => {
      const activeBorrows = this.data.borrow_records.filter(
        (r) => r.member_id === m.member_id && r.status === 'borrowed'
      ).length;
      const totalBorrows = this.data.borrow_records.filter(
        (r) => r.member_id === m.member_id
      ).length;
      return { ...m, activeBorrows, totalBorrows };
    });
  }

  registerMember({ student_code, full_name, email, phone, username, password }) {
    const code = student_code.trim();
    const uname = username.trim().toLowerCase();
    const mail = email.trim().toLowerCase();

    if (this.data.members.some((m) => m.student_code.toLowerCase() === code.toLowerCase())) {
      throw new Error('รหัสนักศึกษา/รหัสสมาชิกนี้ถูกใช้งานแล้ว');
    }
    if (this.data.members.some((m) => m.username.toLowerCase() === uname)) {
      throw new Error('ชื่อผู้ใช้งาน (Username) นี้มีในระบบแล้ว');
    }
    if (this.data.members.some((m) => m.email.toLowerCase() === mail)) {
      throw new Error('อีเมลนี้ถูกลงทะเบียนไว้แล้ว');
    }

    const newId = ++this.data.sequences.members;
    const member = {
      member_id: newId,
      student_code: code,
      full_name: full_name.trim(),
      email: mail,
      phone: phone.trim(),
      username: uname,
      password,
      created_at: nowTimestamp()
    };
    this.data.members.push(member);
    this._save();
    return { ...member };
  }

  authenticateMember(username, password) {
    const uname = username.trim().toLowerCase();
    const member = this.data.members.find(
      (m) => m.username.toLowerCase() === uname && m.password === password
    );
    if (!member) {
      throw new Error('ชื่อผู้ใช้หรือรหัสผ่านสมาชิกไม่ถูกต้อง');
    }
    return { ...member };
  }

  // ---- Table: admins (ข้อ 2.2.11) ----
  authenticateAdmin(username, password) {
    const uname = username.trim().toLowerCase();
    const admin = this.data.admins.find(
      (a) => a.username.toLowerCase() === uname && a.password === password
    );
    if (!admin) {
      throw new Error('ชื่อผู้ใช้หรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง');
    }
    return { ...admin };
  }

  // ---- Table: books (ข้อ 2.2.6, 2.2.7, 2.2.13) ----
  getAllBooks({ query = '', statusFilter = 'all' } = {}) {
    const q = query.trim().toLowerCase();
    return this.data.books
      .filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (!q) return true;
        return (
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q)
        );
      })
      .map((b) => {
        // JOIN with active borrow_record & member if borrowed
        const activeRecord = this.data.borrow_records.find(
          (r) => r.book_id === b.book_id && r.status === 'borrowed'
        );
        const borrower = activeRecord
          ? this.data.members.find((m) => m.member_id === activeRecord.member_id)
          : null;
        return {
          ...b,
          activeRecord: activeRecord ? { ...activeRecord } : null,
          borrowerName: borrower ? borrower.full_name : null
        };
      })
      .sort((a, b) => b.book_id - a.book_id);
  }

  addBook({ isbn, title, author, category, publisher, publish_year, cover_color }) {
    const cleanIsbn = isbn.trim();
    if (this.data.books.some((b) => b.isbn.toLowerCase() === cleanIsbn.toLowerCase())) {
      throw new Error('รหัส ISBN นี้มีอยู่ในฐานข้อมูลหนังสือแล้ว');
    }
    const newId = ++this.data.sequences.books;
    const book = {
      book_id: newId,
      isbn: cleanIsbn,
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      publisher: publisher.trim(),
      publish_year: Number(publish_year) || 2568,
      cover_color: cover_color || '#2563eb',
      status: 'available',
      created_at: nowTimestamp()
    };
    this.data.books.push(book);
    this._save();
    return { ...book };
  }

  // ---- Table: borrow_records (ข้อ 2.2.8, 2.2.9, 2.2.10, 2.2.14) ----
  borrowBook({ member_id, book_id, days = 7, note = '' }) {
    // Enforce Foreign Key checks
    const member = this.data.members.find((m) => m.member_id === Number(member_id));
    if (!member) {
      throw new Error('ไม่พบข้อมูลสมาชิกในฐานข้อมูล (FK member_id ไม่ถูกต้อง)');
    }
    const book = this.data.books.find((b) => b.book_id === Number(book_id));
    if (!book) {
      throw new Error('ไม่พบข้อมูลหนังสือในฐานข้อมูล (FK book_id ไม่ถูกต้อง)');
    }
    if (book.status !== 'available') {
      throw new Error('หนังสือเล่มนี้ถูกยืมไปแล้ว ไม่สามารถยืมซ้ำได้');
    }

    const durationDays = Math.max(1, Math.min(30, Number(days) || 7));
    const newId = ++this.data.sequences.borrow_records;
    const record = {
      record_id: newId,
      member_id: member.member_id,
      book_id: book.book_id,
      borrow_date: todayDateStr(0),
      due_date: todayDateStr(durationDays),
      return_date: null,
      status: 'borrowed',
      note: note.trim() || 'ยืมหนังสือผ่านระบบอุปกรณ์เคลื่อนที่'
    };

    book.status = 'borrowed';
    this.data.borrow_records.push(record);
    this._save();
    return { ...record };
  }

  returnBook(record_id, actingMemberId = null) {
    const record = this.data.borrow_records.find((r) => r.record_id === Number(record_id));
    if (!record) {
      throw new Error('ไม่พบรายการยืมหนังสือในฐานข้อมูล');
    }
    if (actingMemberId !== null && record.member_id !== Number(actingMemberId)) {
      throw new Error('คุณไม่มีสิทธิ์คืนหนังสือรายการของผู้อื่น');
    }
    if (record.status === 'returned') {
      throw new Error('รายการนี้ถูกบันทึกการคืนเรียบร้อยแล้ว');
    }

    const book = this.data.books.find((b) => b.book_id === record.book_id);
    record.status = 'returned';
    record.return_date = todayDateStr(0);
    if (book) {
      book.status = 'available';
    }
    this._save();
    return { ...record };
  }

  getBorrowRecords({ member_id = null, statusFilter = 'all' } = {}) {
    return this.data.borrow_records
      .filter((r) => {
        if (member_id !== null && r.member_id !== Number(member_id)) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        return true;
      })
      .map((r) => {
        const book = this.data.books.find((b) => b.book_id === r.book_id);
        const member = this.data.members.find((m) => m.member_id === r.member_id);
        return {
          ...r,
          book_title: book ? book.title : '(ไม่พบหนังสือ)',
          book_isbn: book ? book.isbn : '-',
          book_author: book ? book.author : '-',
          book_color: book ? book.cover_color : '#64748b',
          member_name: member ? member.full_name : '(ไม่พบสมาชิก)',
          student_code: member ? member.student_code : '-',
          member_phone: member ? member.phone : '-'
        };
      })
      .sort((a, b) => b.record_id - a.record_id);
  }

  getRawTables() {
    return {
      members: clone(this.data.members),
      admins: clone(this.data.admins),
      books: clone(this.data.books),
      borrow_records: clone(this.data.borrow_records)
    };
  }
}

window.libraryDB = new LibraryDatabase();
