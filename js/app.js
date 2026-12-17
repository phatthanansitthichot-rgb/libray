/**
 * ============================================================================
 * SmartLib Plus Application Controller (js/app.js)
 * UI สไตล์ MANGA Plus Updates (Dark Editorial + 2:3 Cover Grid + Frosted Drawer)
 * ครอบคลุมการทำงานข้อ 2.2.3 - 2.2.14 ทั้งฝั่งสมาชิก (Member) และผู้ดูแลระบบ (Admin)
 * ============================================================================
 */

(function () {
  const db = window.libraryDB;

  const state = {
    currentView: 'home',
    currentMember: null,
    currentAdmin: null,
    bookSearch: '',
    bookStatusFilter: 'all',
    historyStatusFilter: 'all',
    selectedBorrowBookId: null,
    activeAdminTab: 'members',
    activeDbTable: 'books'
  };

  const BREADCRUMB_MAP = {
    home: 'updates',
    books: 'books',
    borrow: 'borrow',
    return: 'return',
    history: 'history',
    auth: 'member',
    admin: 'admin',
    db: 'database'
  };

  const BOOK_ICONS = ['📘', '🗄️', '📱', '🎨', '⚡', '🤖', '📚', '💻'];

  // ---- Utilities ----
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function formatDateDisplay(dateStr) {
    return dateStr || '-';
  }

  function addDaysFormatted(days) {
    const d = new Date();
    d.setDate(d.getDate() + Number(days));
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function getBookIcon(bookId) {
    return BOOK_ICONS[(Number(bookId) - 1) % BOOK_ICONS.length] || '📘';
  }

  function openDrawer(open) {
    const drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  // ---- Navigation & Session Bar ----
  function navigateTo(viewName, options = {}) {
    state.currentView = viewName;
    if (options.preselectBookId) {
      state.selectedBorrowBookId = Number(options.preselectBookId);
    }

    openDrawer(false);

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    const navTarget = viewName === 'return' ? 'borrow' : viewName;
    document.querySelectorAll('.desktop-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === navTarget);
    });
    document.querySelectorAll('.drawer-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    const bc = document.getElementById('breadcrumbCurrent');
    if (bc) bc.textContent = BREADCRUMB_MAP[viewName] || viewName;

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSessionStrip() {
    const text = document.getElementById('sessionText');
    const btn = document.getElementById('sessionActionBtn');
    const headerPill = document.getElementById('headerAccountPill');

    headerPill.classList.remove('is-member', 'is-admin');

    if (state.currentMember) {
      text.textContent = `👤 สมาชิก: ${state.currentMember.full_name} (${state.currentMember.student_code})`;
      btn.textContent = 'โปรไฟล์ / ออก';
      btn.onclick = () => navigateTo('auth');
      headerPill.textContent = `👤 ${state.currentMember.username}`;
      headerPill.classList.add('is-member');
      headerPill.dataset.nav = 'auth';
    } else if (state.currentAdmin) {
      text.textContent = `🛡️ ผู้ดูแลระบบ: ${state.currentAdmin.full_name}`;
      btn.textContent = 'จัดการระบบ';
      btn.onclick = () => navigateTo('admin');
      headerPill.textContent = `🛡️ ${state.currentAdmin.username}`;
      headerPill.classList.add('is-admin');
      headerPill.dataset.nav = 'admin';
    } else {
      text.textContent = 'สถานะ: ผู้เยี่ยมชม (เข้าสู่ระบบเพื่อยืม-คืนหนังสือ)';
      btn.textContent = 'เข้าสู่ระบบ';
      btn.onclick = () => navigateTo('auth');
      headerPill.textContent = 'เข้าสู่ระบบ';
      headerPill.dataset.nav = 'auth';
    }
  }

  // ---- MANGA Plus Style 2:3 Portrait Cover Card (2.2.6 & 2.2.7) ----
  function renderBookCard(book) {
    const isAvailable = book.status === 'available';
    const isNew = book.book_id >= 5;
    const codeTag = `#${String(book.book_id).padStart(3, '0')}`;
    const bgColor = escapeHtml(book.cover_color || '#dc0914');

    const cornerBadge = isAvailable
      ? `<span class="corner-badge is-available" style="background:#059669;">● ว่างพร้อมยืม</span>`
      : `<span class="corner-badge is-borrowed">● ถูกยืมแล้ว</span>`;

    const hoverAction = isAvailable
      ? `<button class="btn btn-primary btn-sm btn-full" type="button" data-borrow-book="${book.book_id}">📥 ยืมเล่มนี้</button>`
      : `<div style="font-size:11px; color:#b45309; font-weight:800; text-align:center; padding:6px; background:#fef3c7; border-radius:6px;">กำหนดคืน: ${escapeHtml(book.activeRecord ? book.activeRecord.due_date : '-')}</div>`;

    const mobileAction = isAvailable
      ? `<button class="btn btn-primary btn-sm btn-full mobile-borrow-btn" type="button" data-borrow-book="${book.book_id}">📥 ยืมเล่มนี้</button>`
      : '';

    return `
      <article class="manga-card" data-card-book="${book.book_id}">
        <div class="cover-frame">
          <div class="cover-corner">${cornerBadge}</div>
          <div class="cover-art" style="background: linear-gradient(155deg, ${bgColor} 0%, #0f172a 100%);">
            <div class="cover-art-inner">
              <span class="cover-cat-chip">${escapeHtml(book.category)}</span>
              <div class="cover-center-emblem">${getBookIcon(book.book_id)}</div>
              <div class="cover-footer-text">
                <div class="cover-footer-title">${escapeHtml(book.title)}</div>
                <div class="cover-footer-author">${escapeHtml(book.author)}</div>
              </div>
            </div>
          </div>

          <!-- Desktop Frosted Hover Overlay -->
          <div class="cover-hover-overlay">
            <div>
              <span class="hover-pill">${codeTag} • ${escapeHtml(book.category)}</span>
              <div class="hover-title">${escapeHtml(book.title)}</div>
              <div class="hover-meta">
                ผู้แต่ง: ${escapeHtml(book.author)}<br/>
                สำนักพิมพ์: ${escapeHtml(book.publisher)} (${escapeHtml(book.publish_year)})<br/>
                ISBN: ${escapeHtml(book.isbn)}
              </div>
            </div>
            ${hoverAction}
          </div>
        </div>

        <!-- 2 Compact Lines Below Cover -->
        <div class="card-caption">
          <div class="card-line-1">
            ${isNew ? '<span class="new-tag">NEW</span>' : ''}
            <span class="card-title-text" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</span>
          </div>
          <div class="card-line-2">
            <span class="card-code">${codeTag}</span>
            <span class="card-status-text ${isAvailable ? 'avail' : 'borrowed'}">
              ${isAvailable ? 'หนังสือว่างสามารถยืมได้' : 'หนังสือถูกยืมแล้ว'}
            </span>
          </div>
          ${mobileAction}
        </div>
      </article>
    `;
  }

  // ---- Sidebar (Desktop) ----
  function renderSidebar() {
    const accountBody = document.getElementById('sidebarAccountBody');
    const rankingList = document.getElementById('sidebarRankingList');
    if (!accountBody || !rankingList) return;

    const stats = db.getStats();

    if (state.currentMember) {
      accountBody.innerHTML = `
        <div style="font-size:13.5px; font-weight:800; color:#fff;">${escapeHtml(state.currentMember.full_name)}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">${escapeHtml(state.currentMember.student_code)} • @${escapeHtml(state.currentMember.username)}</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button class="btn btn-primary btn-sm" data-nav="borrow">📥 ยืมหนังสือ</button>
          <button class="btn btn-outline btn-sm" data-nav="return">📤 คืนหนังสือ</button>
        </div>
      `;
    } else if (state.currentAdmin) {
      accountBody.innerHTML = `
        <div style="font-size:13.5px; font-weight:800; color:var(--mp-yellow);">${escapeHtml(state.currentAdmin.full_name)}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">${escapeHtml(state.currentAdmin.role)}</div>
        <button class="btn btn-yellow btn-sm btn-full" data-nav="admin">🛡️ เปิดหน้าผู้ดูแลระบบ</button>
      `;
    } else {
      accountBody.innerHTML = `
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
          สมาชิกในระบบ ${stats.totalMembers} คน • หนังสือว่าง ${stats.availableBooks}/${stats.totalBooks} เล่ม
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button class="btn btn-primary btn-sm" data-nav="auth">👤 สมาชิก</button>
          <button class="btn btn-outline btn-sm" data-nav="admin">🛡️ ผู้ดูแล</button>
        </div>
      `;
    }

    // Popular / Ranking List (calculated from borrow_records + book_id)
    const allRecords = db.getBorrowRecords();
    const books = db.getAllBooks()
      .map((b) => {
        const count = allRecords.filter((r) => r.book_id === b.book_id).length;
        return { ...b, borrowCount: count, heatScore: 120 + count * 45 + (7 - b.book_id) * 10 };
      })
      .sort((a, b) => b.heatScore - a.heatScore)
      .slice(0, 6);

    rankingList.innerHTML = books
      .map((b, idx) => {
        const rank = idx + 1;
        const topClass = rank <= 3 ? `top-${rank}` : '';
        return `
          <div class="ranking-row" data-borrow-book="${b.book_id}" title="คลิกเพื่อยืมหนังสือเล่มนี้">
            <span class="rank-num ${topClass}">${rank}</span>
            <div class="rank-thumb" style="background: linear-gradient(150deg, ${escapeHtml(b.cover_color || '#dc0914')}, #111);">
              ${getBookIcon(b.book_id)}
            </div>
            <div class="rank-info">
              <div class="rank-title">${escapeHtml(b.title)}</div>
              <div class="rank-author">${escapeHtml(b.author)}</div>
              <div class="rank-heat">🔥 ยืมแล้ว ${b.borrowCount} ครั้ง • ${b.status === 'available' ? 'ว่าง' : 'ถูกยืม'}</div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // ---- 2.2.3 Home View ----
  function renderHome() {
    const stats = db.getStats();
    document.getElementById('statTotalBooks').textContent = stats.totalBooks;
    document.getElementById('statAvailableBooks').textContent = stats.availableBooks;
    document.getElementById('statBorrowedBooks').textContent = stats.borrowedBooks;

    const greeting = document.getElementById('heroGreeting');
    if (state.currentMember) {
      greeting.textContent = `สวัสดีคุณ ${state.currentMember.full_name}`;
    } else if (state.currentAdmin) {
      greeting.textContent = `ผู้ดูแลระบบ: ${state.currentAdmin.full_name}`;
    } else {
      greeting.textContent = 'ยินดีต้อนรับสู่ SmartLib Plus';
    }

    const books = db.getAllBooks();
    const spotlight = books.find((b) => b.status === 'available') || books[0];
    if (spotlight) {
      document.getElementById('heroArtTitle').textContent = spotlight.title;
      document.getElementById('heroHighlightMeta').textContent = `📘 แนะนำ: ${spotlight.title} (${spotlight.status === 'available' ? 'ว่างพร้อมยืม' : 'ถูกยืมแล้ว'})`;
    }

    document.getElementById('homeFeaturedBooks').innerHTML = books.map((b) => renderBookCard(b)).join('');
  }

  // ---- 2.2.6 & 2.2.7 Books Catalog ----
  function renderBooks() {
    const searchInput = document.getElementById('bookSearchInput');
    if (searchInput && searchInput.value !== state.bookSearch) {
      searchInput.value = state.bookSearch;
    }

    const books = db.getAllBooks({
      query: state.bookSearch,
      statusFilter: state.bookStatusFilter
    });

    const container = document.getElementById('booksListContainer');
    if (books.length === 0) {
      container.className = '';
      container.innerHTML = `
        <div class="empty-state">
          <div class="emoji">🔎</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">ไม่พบหนังสือที่ค้นหา</div>
          <div style="font-size:12.5px;">ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะหนังสือ</div>
        </div>`;
      return;
    }

    container.className = 'mp-grid';
    container.innerHTML = books.map((b) => renderBookCard(b)).join('');
  }

  // ---- 2.2.4 & 2.2.5 Member Auth ----
  function renderAuth() {
    const profileBox = document.getElementById('memberProfileBox');
    const authForms = document.getElementById('memberAuthForms');

    if (state.currentMember) {
      profileBox.style.display = 'block';
      authForms.style.display = 'none';
      document.getElementById('profileFullName').textContent = state.currentMember.full_name;
      document.getElementById('profileStudentCode').textContent = `รหัสสมาชิก: ${state.currentMember.student_code} (PK ID: ${state.currentMember.member_id})`;
      document.getElementById('profileUsername').textContent = state.currentMember.username;
      document.getElementById('profilePhone').textContent = state.currentMember.phone;
      document.getElementById('profileEmail').textContent = state.currentMember.email;
    } else {
      profileBox.style.display = 'none';
      authForms.style.display = 'block';
    }
  }

  function switchAuthTab(mode) {
    document.querySelectorAll('#authModeTabs .seg-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.authtab === mode);
    });
    document.getElementById('memberLoginPane').style.display = mode === 'login' ? 'block' : 'none';
    document.getElementById('memberRegisterPane').style.display = mode === 'register' ? 'block' : 'none';
  }

  // ---- 2.2.8 Borrow Book View ----
  function renderBorrow() {
    const body = document.getElementById('borrowViewBody');

    const toggleTabs = `
      <div class="seg-tabs" id="borrowReturnToggle">
        <button class="seg-tab active" data-br="borrow">📥 ยืมหนังสือ (2.2.8)</button>
        <button class="seg-tab" data-br="return">📤 คืนหนังสือ (2.2.9)</button>
      </div>
    `;

    if (!state.currentMember) {
      body.innerHTML = `
        ${toggleTabs}
        <div class="empty-state">
          <div class="emoji">🔐</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">กรุณาเข้าสู่ระบบสมาชิกก่อนทำรายการ</div>
          <div style="font-size:12.5px; margin-bottom:14px;">ระบบต้องเชื่อมโยงรหัสสมาชิก (FK: member_id) กับรายการยืมหนังสือ</div>
          <button class="btn btn-primary" data-nav="auth">เข้าสู่ระบบ / สมัครสมาชิก</button>
        </div>
      `;
      return;
    }

    const availableBooks = db.getAllBooks({ statusFilter: 'available' });

    if (availableBooks.length === 0) {
      body.innerHTML = `
        ${toggleTabs}
        <div class="empty-state">
          <div class="emoji">📚</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">ขณะนี้ไม่มีหนังสือว่างให้ยืม</div>
          <div style="font-size:12.5px;">หนังสือทุกเล่มถูกยืมออกหมดแล้ว กรุณาตรวจสอบอีกครั้งภายหลัง</div>
        </div>
      `;
      return;
    }

    const optionsHtml = availableBooks
      .map((b) => {
        const selected = state.selectedBorrowBookId === b.book_id ? 'selected' : '';
        return `<option value="${b.book_id}" ${selected}>[#${b.book_id}] ${escapeHtml(b.title)} — ${escapeHtml(b.author)}</option>`;
      })
      .join('');

    body.innerHTML = `
      ${toggleTabs}
      <div class="card">
        <div class="card-title">📋 แบบฟอร์มยืมหนังสือ</div>
        <div style="background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); border-radius:8px; padding:10px 12px; margin-bottom:14px; font-size:12.5px;">
          <strong>ผู้ยืม:</strong> ${escapeHtml(state.currentMember.full_name)} (${escapeHtml(state.currentMember.student_code)})
        </div>
        <form id="borrowBookForm">
          <div class="form-group">
            <label class="form-label" for="borrowBookSelect">เลือกหนังสือที่ต้องการยืม (เฉพาะเล่มที่ว่าง)</label>
            <select class="form-control" id="borrowBookSelect" required>
              ${optionsHtml}
            </select>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="borrowDaysSelect">ระยะเวลาการยืม</label>
              <select class="form-control" id="borrowDaysSelect">
                <option value="3">3 วัน</option>
                <option value="7" selected>7 วัน (มาตรฐาน)</option>
                <option value="14">14 วัน</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="borrowDuePreview">กำหนดส่งคืน</label>
              <input class="form-control" id="borrowDuePreview" type="text" readonly value="${addDaysFormatted(7)}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="borrowNote">หมายเหตุเพิ่มเติม (ถ้ามี)</label>
            <input class="form-control" id="borrowNote" type="text" placeholder="เช่น ยืมเพื่อใช้ประกอบการเรียน" />
          </div>
          <button class="btn btn-success btn-full" type="submit">✓ ยืนยันการยืมหนังสือ</button>
        </form>
      </div>
    `;

    const daysSelect = document.getElementById('borrowDaysSelect');
    const duePreview = document.getElementById('borrowDuePreview');
    daysSelect.addEventListener('change', () => {
      duePreview.value = addDaysFormatted(daysSelect.value);
    });

    document.getElementById('borrowBookForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const bookId = Number(document.getElementById('borrowBookSelect').value);
        const days = Number(daysSelect.value);
        const note = document.getElementById('borrowNote').value;
        db.borrowBook({
          member_id: state.currentMember.member_id,
          book_id: bookId,
          days,
          note
        });
        state.selectedBorrowBookId = null;
        showToast('บันทึกการยืมหนังสือสำเร็จ!', 'success');
        navigateTo('history');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  // ---- 2.2.9 Return Book View ----
  function renderReturn() {
    const body = document.getElementById('returnViewBody');

    const toggleTabs = `
      <div class="seg-tabs" id="borrowReturnToggle">
        <button class="seg-tab" data-br="borrow">📥 ยืมหนังสือ (2.2.8)</button>
        <button class="seg-tab active" data-br="return">📤 คืนหนังสือ (2.2.9)</button>
      </div>
    `;

    if (!state.currentMember) {
      body.innerHTML = `
        ${toggleTabs}
        <div class="empty-state">
          <div class="emoji">🔐</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">กรุณาเข้าสู่ระบบสมาชิกก่อนคืนหนังสือ</div>
          <div style="font-size:12.5px; margin-bottom:14px;">เข้าสู่ระบบเพื่อดูรายการหนังสือที่คุณกำลังยืมอยู่</div>
          <button class="btn btn-primary" data-nav="auth">เข้าสู่ระบบสมาชิก</button>
        </div>
      `;
      return;
    }

    const activeBorrows = db.getBorrowRecords({
      member_id: state.currentMember.member_id,
      statusFilter: 'borrowed'
    });

    if (activeBorrows.length === 0) {
      body.innerHTML = `
        ${toggleTabs}
        <div class="empty-state">
          <div class="emoji">✅</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">ไม่มีหนังสือที่ค้างส่งคืน</div>
          <div style="font-size:12.5px; margin-bottom:14px;">คุณได้ส่งคืนหนังสือครบทุกรายการแล้ว</div>
          <button class="btn btn-primary" data-nav="borrow">ไปหน้ายืมหนังสือ</button>
        </div>
      `;
      return;
    }

    const cards = activeBorrows
      .map(
        (r) => `
      <div class="info-card">
        <div class="info-card-top">
          <div>
            <div class="info-card-title">${escapeHtml(r.book_title)}</div>
            <div style="font-size:12px; color:var(--text-muted);">รหัสรายการ #${r.record_id} • ผู้แต่ง: ${escapeHtml(r.book_author)}</div>
          </div>
          <span class="status-badge status-borrowed">กำลังยืม</span>
        </div>
        <div class="info-grid" style="margin: 8px 0 14px;">
          <span><strong>วันที่ยืม:</strong> ${escapeHtml(r.borrow_date)}</span>
          <span><strong>กำหนดคืน:</strong> ${escapeHtml(r.due_date)}</span>
        </div>
        <button class="btn btn-yellow btn-full" data-return-record="${r.record_id}">📤 ยืนยันการคืนหนังสือเล่มนี้</button>
      </div>
    `
      )
      .join('');

    body.innerHTML = `${toggleTabs}<div class="list-stack">${cards}</div>`;
  }

  // ---- 2.2.10 History View ----
  function renderHistory() {
    const body = document.getElementById('historyViewBody');

    if (!state.currentMember && !state.currentAdmin) {
      body.innerHTML = `
        <div class="empty-state">
          <div class="emoji">🕒</div>
          <div style="font-weight:800; color:#fff; margin-bottom:4px;">กรุณาเข้าสู่ระบบเพื่อดูประวัติการยืม-คืน</div>
          <div style="font-size:12.5px; margin-bottom:14px;">ระบบจะแสดงประวัติเฉพาะบัญชีสมาชิกของคุณ (หรือทั้งหมดเมื่อเป็นผู้ดูแลระบบ)</div>
          <button class="btn btn-primary" data-nav="auth">เข้าสู่ระบบสมาชิก</button>
        </div>
      `;
      return;
    }

    const records = db.getBorrowRecords({
      member_id: state.currentAdmin ? null : state.currentMember.member_id,
      statusFilter: state.historyStatusFilter
    });

    if (records.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <div class="emoji">📭</div>
          <div style="font-weight:800; color:#fff;">ยังไม่มีประวัติการยืม-คืนในหมวดนี้</div>
        </div>
      `;
      return;
    }

    body.innerHTML = `<div class="list-stack">${records
      .map((r) => {
        const isBorrowed = r.status === 'borrowed';
        const statusBadge = isBorrowed
          ? '<span class="status-badge status-borrowed">กำลังยืม</span>'
          : '<span class="status-badge status-returned">คืนแล้ว</span>';
        return `
          <div class="info-card">
            <div class="info-card-top">
              <div>
                <div class="info-card-title">${escapeHtml(r.book_title)}</div>
                <div style="font-size:12px; color:var(--text-muted);">
                  รายการ #${r.record_id}${state.currentAdmin ? ` • ผู้ยืม: ${escapeHtml(r.member_name)}` : ''}
                </div>
              </div>
              ${statusBadge}
            </div>
            <div class="info-grid">
              <span><strong>วันที่ยืม:</strong> ${escapeHtml(r.borrow_date)}</span>
              <span><strong>กำหนดคืน:</strong> ${escapeHtml(r.due_date)}</span>
              <span><strong>วันที่คืนจริง:</strong> ${escapeHtml(formatDateDisplay(r.return_date))}</span>
              <span><strong>หมายเหตุ:</strong> ${escapeHtml(r.note || '-')}</span>
            </div>
          </div>
        `;
      })
      .join('')}</div>`;
  }

  // ---- 2.2.11 - 2.2.14 Admin View ----
  function renderAdmin() {
    const loginBox = document.getElementById('adminLoginBox');
    const dashBox = document.getElementById('adminDashboardBox');

    if (!state.currentAdmin) {
      loginBox.style.display = 'block';
      dashBox.style.display = 'none';
      return;
    }

    loginBox.style.display = 'none';
    dashBox.style.display = 'block';
    document.getElementById('adminDisplayName').textContent = state.currentAdmin.full_name;
    document.getElementById('adminDisplayRole').textContent = `ตำแหน่ง: ${state.currentAdmin.role} (@${state.currentAdmin.username})`;

    document.querySelectorAll('#adminSubTabs .seg-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.admintab === state.activeAdminTab);
    });

    ['members', 'addbook', 'borrowed'].forEach((pane) => {
      document.getElementById(`adminPane-${pane}`).style.display =
        state.activeAdminTab === pane ? 'block' : 'none';
    });

    if (state.activeAdminTab === 'members') {
      renderAdminMembers();
    } else if (state.activeAdminTab === 'borrowed') {
      renderAdminBorrowed();
    }
  }

  function renderAdminMembers() {
    const members = db.getAllMembers();
    const list = document.getElementById('adminMembersList');
    list.innerHTML = members
      .map(
        (m) => `
      <div class="info-card">
        <div class="info-card-top">
          <div>
            <div class="info-card-title">${escapeHtml(m.full_name)}</div>
            <div style="font-size:12px; color:var(--text-muted);">รหัสสมาชิก: ${escapeHtml(m.student_code)} • PK #${m.member_id}</div>
          </div>
          <span class="status-badge ${m.activeBorrows > 0 ? 'status-borrowed' : 'status-available'}">
            กำลังยืม ${m.activeBorrows} เล่ม
          </span>
        </div>
        <div class="info-grid">
          <span><strong>Username:</strong> ${escapeHtml(m.username)}</span>
          <span><strong>โทร:</strong> ${escapeHtml(m.phone)}</span>
          <span style="grid-column: span 2;"><strong>อีเมล:</strong> ${escapeHtml(m.email)}</span>
          <span><strong>ยืมทั้งหมด:</strong> ${m.totalBorrows} ครั้ง</span>
          <span><strong>สมัครเมื่อ:</strong> ${escapeHtml(m.created_at.split(' ')[0])}</span>
        </div>
      </div>
    `
      )
      .join('');
  }

  function renderAdminBorrowed() {
    const borrowed = db.getBorrowRecords({ statusFilter: 'borrowed' });
    const list = document.getElementById('adminBorrowedList');

    if (borrowed.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="emoji">📚</div>
          <div style="font-weight:800; color:#fff;">ขณะนี้ไม่มีหนังสือที่ถูกยืมค้างอยู่</div>
        </div>
      `;
      return;
    }

    list.innerHTML = borrowed
      .map(
        (r) => `
      <div class="info-card">
        <div class="info-card-top">
          <div>
            <div class="info-card-title">${escapeHtml(r.book_title)}</div>
            <div style="font-size:12px; color:var(--text-muted);">ISBN: ${escapeHtml(r.book_isbn)} • รายการ #${r.record_id}</div>
          </div>
          <span class="status-badge status-borrowed">ถูกยืมแล้ว</span>
        </div>
        <div class="info-grid" style="margin-bottom: 12px;">
          <span><strong>ผู้ยืม:</strong> ${escapeHtml(r.member_name)}</span>
          <span><strong>รหัส:</strong> ${escapeHtml(r.student_code)}</span>
          <span><strong>เบอร์โทร:</strong> ${escapeHtml(r.member_phone)}</span>
          <span><strong>กำหนดคืน:</strong> ${escapeHtml(r.due_date)}</span>
        </div>
        <button class="btn btn-sm btn-success btn-full" data-admin-return="${r.record_id}">✓ บันทึกรับคืนหนังสือ (Admin)</button>
      </div>
    `
      )
      .join('');
  }

  // ---- DB Inspector ----
  function renderDbInspector() {
    const tables = db.getRawTables();
    const tableName = state.activeDbTable;
    const rows = tables[tableName] || [];

    const keyLabels = {
      members: { member_id: 'PK' },
      admins: { admin_id: 'PK' },
      books: { book_id: 'PK' },
      borrow_records: { record_id: 'PK', member_id: 'FK', book_id: 'FK' }
    };

    const preview = document.getElementById('dbTablePreview');
    if (rows.length === 0) {
      preview.innerHTML = '<div style="padding:12px; color:var(--text-muted);">ไม่มีข้อมูล</div>';
      return;
    }

    const columns = Object.keys(rows[0]).filter((c) => c !== 'cover_color');
    const headersHtml = columns
      .map((col) => {
        const keyType = keyLabels[tableName]?.[col];
        const badge = keyType
          ? `<span class="key-badge ${keyType === 'PK' ? 'pk-badge' : 'fk-badge'}">${keyType}</span>`
          : '';
        return `<th>${escapeHtml(col)}${badge}</th>`;
      })
      .join('');

    const rowsHtml = rows
      .map(
        (row) =>
          `<tr>${columns
            .map((col) => {
              const val = col === 'password' ? '••••••' : row[col] === null ? 'NULL' : row[col];
              return `<td>${escapeHtml(val)}</td>`;
            })
            .join('')}</tr>`
      )
      .join('');

    preview.innerHTML = `
      <div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">
        ตาราง <strong>${escapeHtml(tableName)}</strong> — จำนวน ${rows.length} รายการ
      </div>
      <div class="db-table-wrap">
        <table class="db-table">
          <thead><tr>${headersHtml}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderCurrentView() {
    renderSessionStrip();
    renderSidebar();
    switch (state.currentView) {
      case 'home':
        renderHome();
        break;
      case 'books':
        renderBooks();
        break;
      case 'auth':
        renderAuth();
        break;
      case 'borrow':
        renderBorrow();
        break;
      case 'return':
        renderReturn();
        break;
      case 'history':
        renderHistory();
        break;
      case 'admin':
        renderAdmin();
        break;
      case 'db':
        renderDbInspector();
        break;
    }
  }

  // ---- Event Bindings ----
  function initEvents() {
    // Drawer Controls
    document.getElementById('openDrawerBtn').addEventListener('click', () => openDrawer(true));
    document.getElementById('closeDrawerBtn').addEventListener('click', () => openDrawer(false));

    // Header Search & Mobile Search Trigger
    const headerSearch = document.getElementById('headerSearchInput');
    if (headerSearch) {
      headerSearch.addEventListener('input', (e) => {
        state.bookSearch = e.target.value;
        if (state.currentView !== 'books') {
          navigateTo('books');
        } else {
          renderBooks();
        }
      });
    }

    document.getElementById('mobileSearchTrigger').addEventListener('click', () => {
      navigateTo('books');
      setTimeout(() => {
        const input = document.getElementById('bookSearchInput');
        if (input) input.focus();
      }, 60);
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const borrowBookBtn = e.target.closest('[data-borrow-book]');
      if (borrowBookBtn) {
        const bookId = Number(borrowBookBtn.dataset.borrowBook);
        const book = db.getAllBooks().find((b) => b.book_id === bookId);
        if (book && book.status !== 'available') {
          showToast(`"${book.title}" ถูกยืมแล้ว (กำหนดคืน ${book.activeRecord?.due_date || '-'})`, 'error');
          return;
        }
        navigateTo('borrow', { preselectBookId: bookId });
        return;
      }

      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const brToggle = e.target.closest('[data-br]');
      if (brToggle) {
        navigateTo(brToggle.dataset.br);
        return;
      }

      const returnBtn = e.target.closest('[data-return-record]');
      if (returnBtn) {
        try {
          db.returnBook(returnBtn.dataset.returnRecord, state.currentMember.member_id);
          showToast('คืนหนังสือเรียบร้อยแล้ว สถานะหนังสือกลับมาว่าง!', 'success');
          renderCurrentView();
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      const adminReturnBtn = e.target.closest('[data-admin-return]');
      if (adminReturnBtn) {
        try {
          db.returnBook(adminReturnBtn.dataset.adminReturn, null);
          showToast('ผู้ดูแลระบบบันทึกรับคืนหนังสือเรียบร้อยแล้ว!', 'success');
          renderCurrentView();
        } catch (err) {
          showToast(err.message, 'error');
        }
        return;
      }

      const demoMember = e.target.closest('[data-demo-member]');
      if (demoMember) {
        document.getElementById('loginUsername').value = demoMember.dataset.demoMember;
        document.getElementById('loginPassword').value = demoMember.dataset.demoPass;
        return;
      }

      const demoAdmin = e.target.closest('[data-demo-admin]');
      if (demoAdmin) {
        document.getElementById('adminUsername').value = demoAdmin.dataset.demoAdmin;
        document.getElementById('adminPassword').value = demoAdmin.dataset.demoPass;
        return;
      }

      // Clicking a book card body directly (on touch devices) opens borrow if available
      const card = e.target.closest('[data-card-book]');
      if (card && !e.target.closest('button')) {
        const bookId = Number(card.dataset.cardBook);
        const book = db.getAllBooks().find((b) => b.book_id === bookId);
        if (book && book.status === 'available') {
          navigateTo('borrow', { preselectBookId: bookId });
        } else if (book) {
          showToast(`"${book.title}" ถูกยืมแล้ว (กำหนดคืน ${book.activeRecord?.due_date || '-'})`, 'info');
        }
      }
    });

    // Book search & filter
    document.getElementById('bookSearchInput').addEventListener('input', (e) => {
      state.bookSearch = e.target.value;
      if (headerSearch) headerSearch.value = state.bookSearch;
      renderBooks();
    });

    document.getElementById('bookFilterPills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-filter]');
      if (!pill) return;
      state.bookStatusFilter = pill.dataset.filter;
      document.querySelectorAll('#bookFilterPills .pill-btn').forEach((b) => {
        b.classList.toggle('active', b === pill);
      });
      renderBooks();
    });

    // History filter
    document.getElementById('historyFilterPills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-hfilter]');
      if (!pill) return;
      state.historyStatusFilter = pill.dataset.hfilter;
      document.querySelectorAll('#historyFilterPills .pill-btn').forEach((b) => {
        b.classList.toggle('active', b === pill);
      });
      renderHistory();
    });

    // Auth mode tabs
    document.getElementById('authModeTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-authtab]');
      if (tab) switchAuthTab(tab.dataset.authtab);
    });

    // Member Login
    document.getElementById('memberLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        const member = db.authenticateMember(username, password);
        state.currentMember = member;
        state.currentAdmin = null;
        showToast(`เข้าสู่ระบบสำเร็จ ยินดีต้อนรับคุณ ${member.full_name}`, 'success');
        navigateTo('home');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Member Register
    document.getElementById('memberRegisterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const member = db.registerMember({
          student_code: document.getElementById('regStudentCode').value,
          phone: document.getElementById('regPhone').value,
          full_name: document.getElementById('regFullName').value,
          email: document.getElementById('regEmail').value,
          username: document.getElementById('regUsername').value,
          password: document.getElementById('regPassword').value
        });
        state.currentMember = member;
        state.currentAdmin = null;
        e.target.reset();
        showToast('สมัครสมาชิกและเข้าสู่ระบบสำเร็จ!', 'success');
        navigateTo('home');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('memberLogoutBtn').addEventListener('click', () => {
      state.currentMember = null;
      showToast('ออกจากระบบสมาชิกแล้ว');
      renderCurrentView();
    });

    // Admin Login
    document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        const admin = db.authenticateAdmin(username, password);
        state.currentAdmin = admin;
        state.currentMember = null;
        showToast(`เข้าสู่ระบบผู้ดูแลระบบ: ${admin.full_name}`, 'success');
        renderCurrentView();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('adminLogoutBtn').addEventListener('click', () => {
      state.currentAdmin = null;
      showToast('ออกจากระบบผู้ดูแลระบบแล้ว');
      renderCurrentView();
    });

    document.getElementById('adminSubTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-admintab]');
      if (!tab) return;
      state.activeAdminTab = tab.dataset.admintab;
      renderAdmin();
    });

    document.getElementById('addBookForm').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const book = db.addBook({
          isbn: document.getElementById('bookIsbn').value,
          publish_year: document.getElementById('bookYear').value,
          title: document.getElementById('bookTitle').value,
          author: document.getElementById('bookAuthor').value,
          category: document.getElementById('bookCategory').value,
          publisher: document.getElementById('bookPublisher').value,
          cover_color: document.getElementById('bookColor').value
        });
        e.target.reset();
        document.getElementById('bookYear').value = '2569';
        showToast(`เพิ่มหนังสือ "${book.title}" สำเร็จ!`, 'success');
        renderSidebar();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('dbTableTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('[data-dbtable]');
      if (!tab) return;
      state.activeDbTable = tab.dataset.dbtable;
      document.querySelectorAll('#dbTableTabs .pill-btn').forEach((b) => {
        b.classList.toggle('active', b === tab);
      });
      renderDbInspector();
    });

    document.getElementById('resetDbBtn').addEventListener('click', () => {
      db.resetToSeed();
      state.currentMember = null;
      state.currentAdmin = null;
      showToast('รีเซ็ตฐานข้อมูลกลับสู่ข้อมูลตัวอย่างเริ่มต้นแล้ว', 'success');
      renderCurrentView();
    });
  }

  initEvents();
  renderCurrentView();
})();
