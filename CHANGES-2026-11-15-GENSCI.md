# General Science App — v1.3.1 (Nov 15, 2026)

Ito ang mga ginawa natin sa General Biology na wala pa sa General Science. **Hindi kailangang palitan ang Code.gs**: v1.12.1 pa rin.

---

## 1. Paano i-update

1. I-upload sa GitHub ang lahat ng file sa `changed-files-gensci.txt`.
2. Hintayin matapos ang GitHub Action na **"Bump cache-bust versions"**.
3. Buksan ang Teacher Dashboard. Dapat may bagong card na **📗 Fill DepEd ECR**.

---

## 2. Grade computation = DepEd SHS ECR

- **Transmutation table** — pareho na sa HELPER sheet ng official ECR:
  - 70.00 → 75, 100 → 100
  - ang pinakamababa ay **60**; hindi na raw + 5
- **Term grade** — kinukuwenta na gaya ng Term sheet ng ECR:
  - PS at WS ay naka-round sa 2 decimals.
  - Exams: ST1 30 + ST2 30 + TE 40.
  - Ang test na **naibigay na sa klase** pero hindi kinuha ng estudyante ay **0**, gaya ng blangko o 0 sa ECR.
- Iisa na ang computation sa Class Record, Grading Sheet, Reports at sa ECR filler.
- Ang percent ay kinukuwenta mula sa eksaktong score ÷ total. May mga naka-save kasing percent na naka-round, kaya nagkakaiba ng 1 ang grade sa ilang estudyante.
- ⚠️ **Weights:** WW 20 / PT 50 / QA 30 ang naka-set sa `config.js` ng GenSci.
  - Iba ito sa Gen Bio (25 / 45 / 30).
  - Kapag dumating ang ECR template ng GenSci, iche-check ko kung pareho sa HELPER sheet nito.

## 3. Bagong page: 📗 Fill DepEd ECR (`teacher/deped-ecr.html`)

- Piliin ang official na SHS ECR (.xlsx) ng isang section. Hindi ito ina-upload kahit saan.
- Kusang kinukuha ang scores ng klase mula sa cloud, kasama ang PT grades at paper scores.
- Pumili ng **Term** (1, 2 o 3). Ilalagay ang scores sa tamang Term sheet:

  | Sa app | Sa ECR |
  |---|---|
  | Quiz 1–3 | WW 1–3 (puwedeng simulan sa ibang column) |
  | PT 1–3 | PT 1–3 |
  | ST 1 / ST 2 / TE | ST 1 / ST 2 / TE |
  | HPS | Ilalagay lang kung naibigay na ang test |

- Ang LRN at pangalan ay ilalagay sa INPUT DATA, kung blangko pa ito.
- May preview ng "Grade (app)" na dapat lumabas sa ECR. Pareho ito sa sinubukan ko.
- Ida-download mo ang **mismong DepEd file**. Hindi gagalawin ang formulas, protection at format nito.

## 4. Item Analysis: DepEd school format

Lumalabas na ito sa ilalim ng resulta ng **Analyze**, at kapareho ng ITEM ANALYSIS file ng school.

**Ano ang ipinapakita:**
- Kada item: Correct Responses, % Success, Mastery Level at Intervention Plan.
- Dashboard: Class Average, Mean Mastery, Mastered Items, Distribution, at Key Findings.

**Ang mga button:**
- **⬇️ Excel** — ang mismong file ng school. Inaayos ito para sa 20, 30 o 60 items, kasama ang chart.
- **📋 Copy "Correct Responses"** — para i-paste sa D18 ng sarili mong file.
- **📋 Copy buong table**

Sinusunod nito ang Section at Set filter ng page.

## 5. TOS Generator → 💾 Save as Word (.docx)

- Landscape, puwedeng short bond, long bond o A4.
- Laman: DepEd header, TOS table, LOTS/HOTS, at signatories mula sa Edit Signatories.
- Puwedeng isama ang **Most/Least Learned** at ang **Answer Key**.
- Kapag offline, mada-download ito bilang .doc na nabubuksan pa rin sa Word.

## 6. Mga ayos

- **Tab-switch counter:** hindi na binibilang ang pag-reload o pag-close ng page.
- **Bug 1:** hindi lumalabas ang babala tuwing nag-switch ng tab ang estudyante habang nagte-test (`window.APP` ay undefined).
- **Bug 2:** hindi nabubura ang session sa device kapag nag-Logout ang estudyante (`window.Store` ay undefined).

  Ayos na ang dalawang ito. Ang mga module (APP, Store, Sync, TeacherAuth, TeacherAuthBoot) ay naka-expose na sa `window`.

---

## Files

**Bago:**
- `teacher/deped-ecr.html`, `teacher/deped-ecr.js`
- `teacher/item-analysis-deped.js`
- `teacher/tos-word.js`
- `assets/js/xlsx-lite.js`
- `assets/js/vendor/jszip.min.js`
- `data/templates/item-analysis-template.xlsx`

**Binago:**
- `config.js`, `instructor.html`, `classrecord.html`
- `assets/js/transmutation.js`, `assets/js/classrecord.js`, `assets/js/teacher-cloud.js`, `assets/js/security.js`
- `assets/js/app.js`, `assets/js/store.js`, `assets/js/sync.js`, `assets/js/teacher-auth.js`, `assets/js/teacher-auth-boot.js`
- `classrecord/grading-sheet.html`, `classrecord/reports.html`
- `teacher/item-analysis.html`, `teacher/tos-generator.html`

---

## v1.3.2 — Fill DepEd ECR, sinubukan sa mismong ECR ng GenSci (ACADEMIC A at B)

**Tugma ang weights.** Sa HELPER ng ECR, ang General Science ay WW 20 / PT 50 / Exams 30 at ST1 30 / ST2 30 / TE 40, kapareho ng app. Walang binago sa grading.

**Mga inayos sa `teacher/deped-ecr.js` (v1.1.0):**
- **Walang buburahin.** Dati, ang test na hindi pa naibigay ay nag-iiwan ng blangko sa column nito, kaya puwedeng mabura ang scores na itinype mo na. Ngayon, test lang na naibigay na ang isinusulat. Kapag walang score sa app pero may itinype ka sa ECR, hindi ito gagalawin.
- **Awtomatikong column.** Binabasa ang laman ng Term sheet. Kung nasa ECR na ang test (pareho ang HPS at karamihan ng scores), doon din ito ilalagay. Kung wala pa, sa susunod na bakanteng column. Puwedeng palitan kada test ("Saang column ilalagay?"). Inalis ang dating "Quiz 1 → WW column" at "PT 1 → PT column".
- **"Grade sa ECR" sa preview.** Kinokompute gamit ang mismong formulas at weights ng file, kasama ang mga score sa ECR na wala sa app. Pula kapag iba ito sa grade sa app.
- **Pagpares ng pangalan.** Kapag iba ang pagkakasulat ng pangalan (hal. "MA." sa ECR, "Maria" sa app), hindi na ito idinadagdag bilang bagong learner. Inaalok itong ipares sa pangalang nasa ECR (may "(posible)" kapag pareho ang apelyido).
- Mas mahigpit ang name matching: hindi na tumutugma kapag blangko ang first name sa app.

---

## Sync Center — Pull All Pending (2026-11-16)

- Dati, bawat nakuhang record ay sabay-sabay na ipinapadala sa cloud (hal. 205 na sabay). Isa-isa lang ang kaya ng backend, kaya maraming "Server busy" at isang pulang toast kada record.
- Ngayon, pinagsasama ang mga record kada estudyante: isang padala lang bawat estudyante, isa-isa, may progress ("Saving to the cloud gradebook... 12 / 40").
- Kapag "Server busy", naghihintay at umuulit hanggang 3 beses.
- Kapag na-save na sa cloud, minamarkahang "used" ang mga attempt para hindi na maulit sa susunod na pull. Ang hindi pa na-save ay nananatili at uulitin sa susunod na pindot.
- Isang summary na lang sa dulo, kasama ang listahan ng hindi pa na-save.

---

## Retake code mula sa teacher, kahit walang request (2026-11-16) · Code.gs v1.13.0

- **Retake Requests → "🎟️ Give a retake code"**: pumili ng section, estudyante, term at test, tapos Generate code. Kapag may hindi pa nagagamit na code ang estudyante para sa test na iyon, iyon din ang ibibigay. Kapag may pending request, iyon ang aaprubahan.
- **Code.gs v1.13.0**: bagong teacher-only action na `issueRetakeCode`.
- **Student Dashboard**: lumalabas ang lagayan ng code kahit walang bagsak na score (absent, na-lock dahil sa tab switch). Inayos din ang pagpili ng request: dati, ang unang request lang ang tinitingnan, kaya kapag bumagsak ulit pagkatapos gumamit ng code, "Code Applied" pa rin ang lumalabas at hindi na makapag-request.

---

## v1.3.3 — Term Exam ayon sa least learned + Paper Answers (2026-11-30) · Code.gs v1.14.0

**Ang problema:** Buong term na (6 items × 10 competencies) ang `te.json`, pero ang TOS Generator ay gumagamit pa rin ng lumang "Top 5 least learned + Weeks 9–10." Ang Answer Key ay kumukuha ng tanong ayon sa numero, kaya 26 ang mismatch at hindi tugma ang TOS sa mismong exam.

**Ang ayos:**
- **TE pool:** 10 tanong bawat competency (6 LOTS + 4 HOTS) sa Terms 1, 2 at 3 (+40 bagong tanong bawat term). Ang orihinal na 60 ang "default."
- **Finalize TE (TOS Generator):** ang Top 5 least learned mula sa ST1 + ST2 (lahat ng section) ay tig-8 items, ang iba ay tig-4. 60 items, 42 LOTS / 18 HOTS. Naka-save sa cloud (sheet `ExamBlueprints`). Iisang listahan ang ginagamit ng online TE, Printable Exam (Set A/B), TOS, Answer Key at Item Analysis, kaya 0 mismatch. May Unfinalize.
- **TOS:** may ★ "Least learned #n" sa row (pati sa Word). May paalala sa Answer Key na ang naka-print na Set A/B ay may sariling key sa Printable Exam.
- **Paper Answers (bagong page):** i-type ang mga letra ng bawat estudyante (Set A/B), kusang iche-check, ise-save kasama ang sagot kada item (lalabas sa Item Analysis). Ang hindi pumasa ay naka-lock sa online na bersyon. May draft na nananatili sa device kung hindi pa na-save.
- **Code.gs v1.14.0:** getExamBlueprint / saveExamBlueprint / clearExamBlueprint.
- Score Entry at Diagnostics: 60 pa rin ang bilang ng items ng TE.
