/* ============================================================
   curriculum.js — weeks and assessments of each term (one place)
   Version: 1.0.0 · used by Lessons, Tests, Grades and Home
   ============================================================ */
const Curriculum = (() => {
  'use strict';
  const TERMS = {
    term1: {
      id: 'term1', title: 'Term 1', desc: 'Physics & Chemistry',
      weekTitles: {
        1: 'Physics in Real Life — Foundations',
        2: 'Linear vs Angular Motion',
        3: 'Efficient Machines in Motion',
        4: 'Hydraulics & Energy Management',
        5: 'Properties of Light',
        6: 'Properties of Sound',
        7: 'Chemistry Discoveries — Louis Pasteur',
        8: 'Chemistry of Household & Personal Care Products',
        9: 'Applications & Synthesis',
        10: 'Term Synthesis & Review'
      },
      weekTopics: {
        1: 'Physics concepts improve quality of life in household, health & safety, work, and leisure.',
        2: 'Translational vs rotational motion; displacement, velocity, acceleration relations.',
        3: 'Design, construct, and test simple and compound machines for efficiency.',
        4: 'Pressure transmission in fluids; cross-sectional area and force multiplication.',
        5: 'Properties of light waves in communications, medicine, entertainment.',
        6: 'Properties of sound waves in navigation, medicine, entertainment.',
        7: 'How Louis Pasteur combined chemistry and biology to prevent infection.',
        8: 'Product label analysis; DTI, FDA, DENR guidelines.',
        9: 'Synthesis of physics + chemistry applications.',
        10: 'Cumulative review and term exam preparation.'
      },
      assessments: [
        { id: 'quiz1', type: 'quizzes', title: 'Quiz 1', desc: 'Covers Weeks 1–2 · 20 items', week: 2 },
        { id: 'st1',   type: 'st',      title: 'Summative Test 1', desc: 'Covers Weeks 1–4 · 30 items', week: 4 },
        { id: 'pt1',   type: 'pt',      title: 'PT1 — Physics in My Daily Life', desc: 'Portfolio · Weeks 1–4', week: 4 },
        { id: 'quiz2', type: 'quizzes', title: 'Quiz 2', desc: 'Covers Weeks 5–6 · 20 items', week: 6 },
        { id: 'st2',   type: 'st',      title: 'Summative Test 2', desc: 'Covers Weeks 5–8 · 30 items', week: 8 },
        { id: 'pt2',   type: 'pt',      title: 'PT2 — Model Filipino House', desc: 'Design project · Weeks 4–8', week: 8 },
        { id: 'quiz3', type: 'quizzes', title: 'Quiz 3', desc: 'Covers Weeks 9 · 20 items', week: 9 },
        { id: 'pt3',   type: 'pt',      title: 'PT3 — Chemistry in My Home', desc: 'Investigation report · Weeks 8–10', week: 10 },
        { id: 'te',    type: 'te',      title: 'Term Exam', desc: 'Covers all term topics · 60 items', week: 10 }
      ]
    },
    term2: {
      id: 'term2', title: 'Term 2', desc: 'Chemistry & Life Science',
      weekTitles: {
        1: 'Chemical Reactions in Everyday Lives',
        2: 'Reaction Types & Chemical Equations',
        3: 'Solutions in the Environment',
        4: 'Safe Handling of Chemicals',
        5: 'Unifying Themes of Life Science',
        6: 'The Importance of Cells in Living Things',
        7: 'Plant Organ Systems',
        8: 'Animal Organ Systems & Immunity',
        9: 'Philippine Ecosystems & Climate Change',
        10: 'Climate Adaptation & Mitigation'
      },
      weekTopics: {
        1: 'Decomposition, acid-carbonates, acids-metals, combustion.',
        2: 'Identifying reaction types; balancing chemical equations.',
        3: 'Solutions in household products, industry, environmental science.',
        4: 'Best practices for handling, storage, disposal of chemicals.',
        5: 'Life forms as systems of related parts.',
        6: 'How cells obtain nutrients and convert them into energy.',
        7: 'Plant organ interaction for material transport.',
        8: 'Nervous + endocrine coordination; vaccines and immunity.',
        9: 'Climate change: causes, biological responses, impacts on PH ecosystems.',
        10: 'Adaptation and mitigation strategies for local biodiversity.'
      },
      assessments: [
        { id: 'quiz1', type: 'quizzes', title: 'Quiz 1', desc: 'Covers Weeks 1–2 · 20 items', week: 2 },
        { id: 'st1',   type: 'st',      title: 'Summative Test 1', desc: 'Covers Weeks 1–4 · 30 items', week: 4 },
        { id: 'pt1',   type: 'pt',      title: 'PT1 — Chemical Reactions Photo Essay', desc: 'Portfolio · Weeks 1–4', week: 4 },
        { id: 'quiz2', type: 'quizzes', title: 'Quiz 2', desc: 'Covers Weeks 5–6 · 20 items', week: 6 },
        { id: 'pt2',   type: 'pt',      title: 'PT2 — Product Ingredient Investigation', desc: 'Research report · Weeks 5–8', week: 8 },
        { id: 'st2',   type: 'st',      title: 'Summative Test 2', desc: 'Covers Weeks 5–8 · 30 items', week: 8 },
        { id: 'quiz3', type: 'quizzes', title: 'Quiz 3', desc: 'Covers Weeks 9 · 20 items', week: 9 },
        { id: 'pt3',   type: 'pt',      title: 'PT3 — Climate Change Multimodal', desc: 'Presentation · Weeks 8–10', week: 10 },
        { id: 'te',    type: 'te',      title: 'Term Exam', desc: 'Covers all term topics · 60 items', week: 10 }
      ]
    },
    term3: {
      id: 'term3', title: 'Term 3', desc: 'Earth Science',
      weekTitles: {
        1: 'Uniqueness of the Planet Earth',
        2: 'Greenhouse Effect & Temperature Regulation',
        3: 'Formation of the Philippine Archipelago',
        4: 'Philippine Landforms, Climate & Biodiversity',
        5: 'Uses of Earth Materials by People',
        6: 'Geologic Processes',
        7: 'Hydrometeorological Processes',
        8: 'Natural Hazards & Human Activities',
        9: 'PAGASA iHeatMap & Heat Safety',
        10: 'DRRM Preparedness & Adaptation'
      },
      weekTopics: {
        1: "Earth's characteristics supporting life vs other planets.",
        2: "How the greenhouse effect regulates Earth's temperature.",
        3: 'How the Philippine archipelago was formed.',
        4: 'Philippine climate, life forms, and biodiversity hotspots.',
        5: 'Properties and uses of rocks, minerals, and soils in industry.',
        6: 'Volcanic eruptions, earthquakes, tsunamis, soil erosion.',
        7: 'Typhoons, floods, landslides, storm surges, heat waves.',
        8: 'Human modification of landforms; hazard assessment.',
        9: 'PAGASA iHeatMap heat index; heat safety.',
        10: 'Family and community-based DRRM plans.'
      },
      assessments: [
        { id: 'quiz1', type: 'quizzes', title: 'Quiz 1', desc: 'Covers Weeks 1–2 · 20 items', week: 2 },
        { id: 'st1',   type: 'st',      title: 'Summative Test 1', desc: 'Covers Weeks 1–4 · 30 items', week: 4 },
        { id: 'pt1',   type: 'pt',      title: 'PT1 — Earth: A Unique Planet', desc: 'Comparative model · Weeks 1–4', week: 4 },
        { id: 'quiz2', type: 'quizzes', title: 'Quiz 2', desc: 'Covers Weeks 6 · 20 items', week: 6 },
        { id: 'pt2',   type: 'pt',      title: 'PT2 — Earth Materials Survey', desc: 'Field survey · Weeks 4–7', week: 7 },
        { id: 'st2',   type: 'st',      title: 'Summative Test 2', desc: 'Covers Weeks 5–8 · 30 items', week: 8 },
        { id: 'quiz3', type: 'quizzes', title: 'Quiz 3', desc: 'Covers Weeks 9 · 20 items', week: 9 },
        { id: 'pt3',   type: 'pt',      title: 'PT3 — PAGASA & PHIVOLCS Brochure', desc: 'Advocacy brochure · Weeks 8–10', week: 10 },
        { id: 'te',    type: 'te',      title: 'Term Exam', desc: 'Covers all term topics · 60 items', week: 10 }
      ]
    },
  };
  const LABELS = { quiz1: 'Quiz 1', quiz2: 'Quiz 2', quiz3: 'Quiz 3', st1: 'Summative Test 1', st2: 'Summative Test 2', te: 'Term Exam', pt1: 'PT 1', pt2: 'PT 2', pt3: 'PT 3' };
  function term(id) { return TERMS[id]; }
  function list() { return ['term1', 'term2', 'term3'].map((k) => TERMS[k]); }
  function completed(progress, termId) { return (progress && progress[termId] && progress[termId].completed) || []; }
  function daysDone(progress, termId, w) { const c = completed(progress, termId); return [1, 2, 3, 4].filter((d) => c.includes(termId + '-w' + w + '-d' + d)).length; }
  function weekUnlocked(progress, termId, w) { return w === 1 || daysDone(progress, termId, w - 1) === 4; }
  /** The next day to study: first week with fewer than 4 days done. */
  function nextDay(progress, termId) {
    const c = completed(progress, termId);
    for (let w = 1; w <= 10; w++) {
      for (let d = 1; d <= 4; d++) if (!c.includes(termId + '-w' + w + '-d' + d)) return { week: w, day: d, done: c.length };
    }
    return null;
  }
  /** The score record of one assessment (first attempt), as the term pages read it. */
  function record(scores, termId, a) {
    const t = (scores && scores[termId]) || {};
    if (a.type === 'te') { const te = t.te || {}; return te.te || (te.percent != null ? te : null); }
    return (t[a.type] && t[a.type][a.id]) || null;
  }
  return { TERMS, LABELS, term, list, completed, daysDone, weekUnlocked, nextDay, record };
})();
if (typeof window !== 'undefined') window.Curriculum = Curriculum;
