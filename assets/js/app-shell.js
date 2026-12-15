/* ============================================================
   app-shell.js — tabs, top bar and icons for the GenSci app
   Version: 1.0.0 (UI redesign, Dec 2026)
   Loaded by app.js on student and teacher pages.
   - Phone: 5 tabs at the bottom. Laptop (1000px+): side menu.
   - Inner pages get a top bar with a back button and the page's
     own links as chips; the old blue header is hidden (kept in
     the page, so its buttons keep working).
   - Test-taking pages (student/termN/assessments/) stay as they are.
   ============================================================ */
(function () {
  'use strict';
  if (window.GS) return;

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M4 20.5A1.5 1.5 0 0 0 5.5 22H20v-3"/>',
    clip: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2.5h6V4"/><path d="m9 13 2 2 4-4"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.8c1.8.8 3 2.5 3.5 5.2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    redo: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18 2v4h-4"/><path d="M6 22v-4h4"/>',
    printer: '<path d="M6 9V2h12v7"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v8H6z"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.01"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    analyze: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/>',
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 1-5-5L13 2z"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'
  };
  function icon(name, size) {
    const s = size || 22;
    return '<svg aria-hidden="true" focusable="false" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || ICONS.grid) + '</svg>';
  }
  function paint(root) {
    (root || document).querySelectorAll('i[data-gs-icon]:not([data-gs-done])').forEach((el) => {
      el.innerHTML = icon(el.getAttribute('data-gs-icon'), +el.getAttribute('data-size') || 22);
      el.setAttribute('data-gs-done', '1');
      el.setAttribute('aria-hidden', 'true');
    });
  }

  /* ---------- where are we ---------- */
  const me = document.currentScript || document.querySelector('script[src*="app-shell.js"]');
  const ROOT = me ? me.src.replace(/assets\/js\/app-shell\.js.*$/, '') : '';
  const rel = location.href.split('#')[0].split('?')[0].replace(ROOT, '').replace(/^\/+/, '');
  const ROLE = window.GS_ROLE_OF ? window.GS_ROLE_OF(rel) : null;

  const STUDENT_TABS = [
    { key: 'home', label: 'Home', icon: 'home', href: 'student/dashboard.html' },
    { key: 'lessons', label: 'Lessons', icon: 'book', href: 'student/lessons.html' },
    { key: 'tests', label: 'Tests', icon: 'clip', href: 'student/tests.html' },
    { key: 'grades', label: 'Grades', icon: 'chart', href: 'student/grades.html' },
    { key: 'me', label: 'Me', icon: 'user', href: 'student/profile.html' }
  ];
  const TEACHER_TABS = [
    { key: 'home', label: 'Home', icon: 'home', href: 'instructor.html' },
    { key: 'students', label: 'Students', icon: 'users', href: 'teacher/students.html' },
    { key: 'exams', label: 'Exams', icon: 'file', href: 'teacher/exams.html' },
    { key: 'grades', label: 'Grades', icon: 'table', href: 'teacher/grades.html' },
    { key: 'more', label: 'More', icon: 'grid', href: 'teacher/more.html' }
  ];
  const TEACHER_TAB_OF = {
    'teacher/students.html': 'students', 'teacher/intervention.html': 'students',
    'teacher/exams.html': 'exams', 'teacher/tos-generator.html': 'exams', 'teacher/print-exam.html': 'exams', 'teacher/pt-submissions.html': 'exams',
    'teacher/pt-grade.html': 'exams', 'teacher/pt-reupload-requests.html': 'exams', 'teacher/paper-answers.html': 'exams', 'teacher/score-entry.html': 'exams',
    'teacher/evidence.html': 'exams', 'teacher/retake-requests.html': 'exams', 'teacher/locked-assessments.html': 'exams', 'teacher/item-analysis.html': 'exams',
    'teacher/remediation.html': 'exams', 'teacher/assessment-tracker.html': 'exams', 'teacher/migrate-pt-legacy.html': 'exams',
    'teacher/grades.html': 'grades', 'classrecord.html': 'grades', 'teacher/deped-ecr.html': 'grades',
    'teacher/more.html': 'more', 'teacher/term-control.html': 'more', 'teacher/sync-center.html': 'more', 'teacher/activity-tracker.html': 'more',
    'teacher/normalize-names.html': 'more', 'diagnostics.html': 'more'
  };
  function tabOf() {
    if (ROLE === 'student') {
      if (rel === 'student/dashboard.html') return 'home';
      if (rel === 'student/tests.html' || rel === 'student/remediation.html') return 'tests';
      if (rel === 'student/grades.html') return 'grades';
      if (rel === 'student/profile.html') return 'me';
      return 'lessons';
    }
    if (rel === 'instructor.html') return 'home';
    if (/^classrecord\//.test(rel)) return 'grades';
    return TEACHER_TAB_OF[rel] || 'home';
  }
  // where the back arrow goes
  function backOf(tab, tabs) {
    let m;
    if (ROLE === 'student') {
      if ((m = rel.match(/^student\/(term\d)\/index\.html$/))) return 'student/lessons.html?term=' + m[1];
      if ((m = rel.match(/^student\/(term\d)\/week\d+\/index\.html$/))) return 'student/' + m[1] + '/index.html';
      if ((m = rel.match(/^student\/(term\d\/week\d+)\/day\.html$/))) return 'student/' + m[1] + '/index.html';
    }
    if (/^classrecord\//.test(rel)) return 'classrecord.html';
    if (rel === 'teacher/pt-grade.html') return 'teacher/pt-submissions.html';
    const t = tabs.find((x) => x.key === tab);
    return t ? t.href : (ROLE === 'student' ? 'student/dashboard.html' : 'instructor.html');
  }
  const HUBS = ['student/dashboard.html', 'student/lessons.html', 'student/tests.html', 'student/grades.html', 'student/profile.html',
    'instructor.html', 'teacher/students.html', 'teacher/exams.html', 'teacher/grades.html', 'teacher/more.html'];

  function cleanTitle(t) {
    return String(t || '').replace(/\s*v\d+(\.\d+)+\s*$/, '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
  }
  function isHomeOrLogout(el) {
    const href = (el.getAttribute('href') || '').split('?')[0];
    const txt = (el.textContent || '').toLowerCase();
    const id = (el.id || '').toLowerCase();
    if (/logout|log-out/.test(id) || /log ?out/.test(txt)) return true;
    if (/(^|\/)(instructor|dashboard)\.html$/.test(href)) return true;
    if (/^\s*←/.test(el.textContent || '') && !/run|copy/.test(txt)) return true;
    return false;
  }

  function build() {
    if (!ROLE) return;
    const html = document.documentElement;
    const focus = ROLE === 'student' && /^student\/term\d\/assessments\//.test(rel);
    if (focus) { html.classList.add('gs-focus'); html.classList.add('gs-ready'); return; }
    const tabs = ROLE === 'student' ? STUDENT_TABS : TEACHER_TABS;
    const active = tabOf();
    document.body.classList.add('gs-' + ROLE);

    /* tab bar / side menu */
    const nav = document.createElement('nav');
    nav.className = 'gs-nav';
    nav.setAttribute('aria-label', 'Main');
    nav.innerHTML = '<a class="gs-brand" href="' + ROOT + tabs[0].href + '"><span class="gs-logo">GS</span><span><b>GenSci App</b><small>' +
      (ROLE === 'student' ? 'Student' : 'Teacher') + '</small></span></a>' +
      tabs.map((t) => '<a class="gs-tab" data-tab="' + t.key + '" href="' + ROOT + t.href + '"' + (t.key === active ? ' aria-current="page"' : '') + '>' +
        '<span class="gs-pill">' + icon(t.icon, 22) + '</span><span>' + t.label + '</span></a>').join('');
    document.body.appendChild(nav);

    /* top bar on inner pages */
    if (HUBS.indexOf(rel) < 0) {
      const header = document.querySelector('body > header.app-header, body > .app-header, header.app-header');
      const h1 = header && header.querySelector('h1');
      const title = cleanTitle(h1 ? h1.textContent : (document.title || '').split(/[—|]/)[0]);
      const top = document.createElement('div');
      top.className = 'gs-top';
      top.innerHTML = '<div class="gs-top-in"><a class="gs-back" href="' + ROOT + backOf(active, tabs) + '" aria-label="Back">' + icon('back', 24) + '</a>' +
        '<h1 class="gs-title"></h1></div><div class="gs-actions"></div>';
      top.querySelector('.gs-title').textContent = title;
      const actions = top.querySelector('.gs-actions');
      if (header) {
        header.querySelectorAll('a, button').forEach((el) => {
          if (isHomeOrLogout(el) || el.closest('.gs-actions')) return;
          const href = (el.getAttribute('href') || '').split('?')[0];
          if (href && location.pathname.endsWith('/' + href.split('/').pop()) && el.tagName === 'A') el.classList.add('active');
          el.removeAttribute('style');
          el.textContent = cleanTitle(el.textContent) || el.textContent;
          actions.appendChild(el);   // moved, so its click handlers still work
        });
        // other controls in the header (selects, inputs, status pills) move too
        header.querySelectorAll('select, input, .badge, span[id]').forEach((el) => {
          if (el.closest('a,button') || el.matches('.version') || el.contains(h1)) return;
          if (el.querySelector && el.querySelector('a,button,h1')) return;
          if (!el.textContent.trim() && !/SELECT|INPUT/.test(el.tagName)) return;
          actions.appendChild(el);
        });
      }
      if (!actions.children.length) actions.remove();
      document.body.insertBefore(top, document.body.firstChild);
    }
    paint(document);
    new MutationObserver(() => paint(document)).observe(document.body, { childList: true, subtree: true });
    html.classList.add('gs-ready');
  }

  function badge(tab, n) {
    const a = document.querySelector('.gs-nav a[data-tab="' + tab + '"]');
    if (!a) return;
    let b = a.querySelector('.gs-tab-badge');
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'gs-tab-badge'; a.appendChild(b); }
    b.textContent = n > 99 ? '99+' : String(n);
  }

  window.GS = { icon, paint, badge, root: ROOT, rel, role: ROLE };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
