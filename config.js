/* ============================================================
   config.js — Global configuration
   Version: 1.0.9
   App: General Science
   Changelog:
     v1.3.3 — Term Exam pool + Finalize TE (least learned 8 items, others 4), Paper Answers page.
     v1.3.2 — Fill DepEd ECR checked against the actual GenSci ECR: keeps the teacher's own scores, auto-detects columns, ECR-exact preview, manual name pairing.
     v1.3.1 — DepEd ECR alignment: ECR transmutation table + term grade, Fill DepEd ECR,
              DepEd-format Item Analysis, TOS → Word (.docx).
     v1.1.0 — Backend Code.gs v1.11.0 (teacher token on teacher actions, score
              overrides). PASSING_PERCENT 70 (raw 70 = transmuted 75),
              linear transmutation 70→75 … 100→100, BLOOM_RATIO 70:30.
     v1.0.9 — Full progress sync (student auto-pull), teacher "new data - refresh" banner,
              backend Code.gs v1.10.0. (Changing this file also triggers bump-cache.yml.)
     v1.0.8 — Bump version for PT sync and re-upload fixes
     v1.0.7 — Fixed SCHOOL_INFO placement (was inside CONFIG object)
   ============================================================ */

const CONFIG = {
  APP_NAME: 'General Science',
  VERSION: '1.4.0',
  GRADE_LEVEL: 11,
  SECTIONS: ['ACADEMIC A', 'ACADEMIC B'],
  TERMS: ['term1', 'term2', 'term3'],

  SET_ASSIGNMENT: {
    'ACADEMIC A': 'A',
    'ACADEMIC B': 'B'
  },

  DEVELOPER: {
    name: 'JEMUEL C. MARI, MAN, RN, LPT',
    position: 'Senior High School Teacher - Teacher II',
    school: 'Iba High School',
    division: 'Schools Division of Tarlac Province',
    district: 'San Jose West District',
    region: 'Region III',
    department: 'Department of Education'
  },

  // ITO YUNG TAMANG BACKEND URL MO
  BACKEND_URL: 'https://script.google.com/macros/s/AKfycbzjxG5rTqpF_QQJ7SD5sKoFCrF5TmZIhI8iVXGCsQMkfRb4cuFlHAEQuKxS1CYUpBI/exec',

  get backendEnabled() {
    return this.BACKEND_URL && this.BACKEND_URL.length > 20;
  },

  TEACHER_PASSWORD_HASH: '01d58c1ac3df6d023d869e50bf78e2f9185332c281f665fd53f6dbd7592df45e',
  TEACHER_TOKEN_HASH: '01d58c1ac3df6d023d869e50bf78e2f9185332c281f665fd53f6dbd7592df45e',

  TEACHER_MAX_ATTEMPTS: 3,
  TEACHER_LOCKOUT_TIME: 5 * 60 * 1000,
  TEACHER_SESSION_TIMEOUT: 30 * 60 * 1000,

  // Raw % needed to PASS a quiz / ST / TE (raw 70 = transmuted 75).
  // Below this the assessment locks and a retake request is needed.
  PASSING_PERCENT: 70,

  // Retakes (Remediation): at most this many per quiz / ST / TE (a teacher-issued
  // code can still allow one more). The first attempt stays for Item Analysis.
  MAX_RETAKES: 2,
  // Score that goes to the grade after a retake:
  //  'average' — average of the first attempt and the best retake, never lower than
  //              the first (like the Recomputed Final Grade of DO 15, s. 2026)
  //  'highest' — best attempt   ·   'latest' — last attempt
  RETAKE_SCORE_RULE: 'average',

  // Term 1 PT1 used to be saved as Term 2 PT1 (fixed). Put the date/time when
  // Term 2 PT1 was REALLY opened (e.g. '2026-11-20T00:00:00+08:00') to move older
  // "Term 2 PT1" submissions back to Term 1. Same value as PT1_FIX_CUTOFF in Code.gs.
  // '' = off.
  PT1_FIX_CUTOFF: '',

  // LOTS : HOTS target for every quiz and exam (teacher policy)
  BLOOM_RATIO: { LOTS: 0.70, HOTS: 0.30 },

  // IDINAGDAG ITO PARA SA FINAL GRADE COMPUTATION
  WEIGHTS: {
    ww: 0.20,
    pt: 0.50,
    ex: 0.30
  },
  
  EX_INTERNAL: {
    st1: 0.30,
    st2: 0.30,
    te: 0.40
  },

  THEME: {
    primary: '#0d47a1',
    primaryDark: '#062b5f',
    primaryLight: '#e3f2fd',
    accent: '#00acc1',
    accentLight: '#e0f7fa',
    gradebook: '#00695c',
    gradebookDark: '#004d40'
  }
};

/* ============================================================
   SCHOOL_INFO — Phase 4.5
   Hardcoded school/teacher info used by Exam Evidence generator.
   Edit here only — never hardcode in evidence.js.
   ============================================================ */
const SCHOOL_INFO = {
  region:          'Region III',
  division:        'Schools Division of Tarlac Province',
  schoolName:      'IBA HIGH SCHOOL',
  schoolAddress:   'Iba, San Jose, Tarlac',
  schoolYear:      'S.Y. 2026-2027',
  teacherName:     'JEMUEL C. MARI',
  teacherPosition: 'Teacher II',
  subject:         'General Science',
  gradeLevel:      'Grade 11'
};

/* Expose globally for scripts that don't use modules */
window.SCHOOL_INFO = SCHOOL_INFO;
