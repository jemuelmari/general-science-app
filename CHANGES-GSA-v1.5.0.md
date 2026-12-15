# General Science App v1.5.0: New look with tabs (UI redesign)

## What changed
- Every student and teacher page now has **5 tabs at the bottom** on a phone, or a **side menu** on a laptop or tablet (1000px and wider).
- Inner pages get a **top bar** with a back button and the page title. The page's own links (e.g. Class Record, Diagnostic) appear as small buttons under it. The old blue header is hidden but stays in the page, so its buttons still work.
- New colours, font and spacing on all pages (cards, buttons, inputs).
- Test-taking pages (`student/termN/assessments/`) **have no tabs**, so a student cannot leave mid-exam by mistake. Login pages are unchanged.

## Student tabs
| Tab | Page | Contents |
|---|---|---|
| Home | `student/dashboard.html` | Continue learning (next day), tests ready to take, retake requests and codes, standing, sync status |
| Lessons | `student/lessons.html` (new) | Term 1/2/3, all 10 weeks, the current week's days |
| Tests | `student/tests.html` (new) | All quizzes, STs, PTs and Term Exam with status; filter To do / Done / Retake |
| Grades | `student/grades.html` (new) | ST average, scores per component, all scores, competencies to review, PT notes, badges |
| Me | `student/profile.html` | Profile, Remediation practice, Edit details, Sync and backup (moved from Home), Log out |

## Teacher tabs
| Tab | Page | Contents |
|---|---|---|
| Home | `instructor.html` | Students, To check, Need help, lesson progress; To do (PT, retake, re-upload counts); Needs attention; quick actions; term status |
| Students | `teacher/students.html` (new) | Roster with search, section filter, Need help / No lessons filters |
| Exams | `teacher/exams.html` (new) | Prepare · Check · Analyze and help (all exam tools) |
| Grades | `teacher/grades.html` (new) | Summary per section, Class record, Grading sheet, Reports, Fill DepEd ECR |
| More | `teacher/more.html` (new) | Term access, trackers, Sync center, Diagnostic, Log out |

## Files
- NEW: `assets/css/app-shell.css`, `assets/js/app-shell.js`, `assets/js/curriculum.js`
- NEW: `student/lessons.html`, `student/tests.html`, `student/grades.html`
- NEW: `teacher/students.html`, `teacher/exams.html`, `teacher/grades.html`, `teacher/more.html`
- CHANGED: `assets/js/app.js` (loads the shell, at the end of the file), `student/dashboard.html`, `student/profile.html`, `instructor.html`, `config.js` (VERSION 1.5.0 only)

No change to Code.gs, the question banks or how scores, retakes and sync work.
