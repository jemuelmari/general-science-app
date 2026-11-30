/* ============================================================
   exam-blueprint.js — which questions make up a class's Term Exam
   Version: 1.0.0
   ------------------------------------------------------------
   te.json is a POOL (10 questions per competency). The teacher
   "finalizes" the Term Exam on the TOS Generator: the top 5 least
   learned competencies from ST1 + ST2 get 8 items each, the others
   4 each (60 items, 70% LOTS / 30% HOTS). The chosen question ids
   are saved in the cloud (Code.gs: saveExamBlueprint /
   getExamBlueprint), so the online TE, the printed exam, the TOS
   and answer key, and the item analysis all use the SAME 60 items.

   Before the teacher finalizes, everyone gets the default 60
   (te.json → defaultIds), so nothing breaks.
   ============================================================ */
(function () {
  'use strict';

  var LOTS = { Remembering: 1, Understanding: 1 };
  var CACHE_KEY = 'gsa_exam_blueprint_';
  var _mem = {};

  function isPool(bank) {
    return !!(bank && Array.isArray(bank.defaultIds) && Array.isArray(bank.questions) &&
      bank.questions.length > (Number(bank.items) || bank.defaultIds.length));
  }

  /* ---------- cloud ---------- */
  function _token() {
    try { return sessionStorage.getItem('gsa_teacher_token') || ''; } catch (e) { return ''; }
  }

  async function _post(body, ms) {
    if (typeof CONFIG === 'undefined' || !CONFIG.BACKEND_URL) throw new Error('Backend not configured');
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms || 15000) : null;
    try {
      var res = await fetch(CONFIG.BACKEND_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined
      });
      var out = JSON.parse(await res.text());
      if (out && out.ok === false && /unknown action/i.test(String(out.error || ''))) {
        out.error = 'Kailangang i-update ang Code.gs (Apps Script) para sa Finalize TE. I-paste ang bagong Code.gs at mag-deploy ng New version.';
      }
      return out;
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('The server took too long to respond');
      throw e;
    } finally { if (timer) clearTimeout(timer); }
  }

  function _cacheGet(term, id) {
    try { var v = localStorage.getItem(CACHE_KEY + term + '_' + id); return v ? JSON.parse(v) : undefined; } catch (e) { return undefined; }
  }
  function _cacheSet(term, id, bp) {
    try {
      if (bp) localStorage.setItem(CACHE_KEY + term + '_' + id, JSON.stringify(bp));
      else localStorage.setItem(CACHE_KEY + term + '_' + id, 'null');
    } catch (e) { /* storage full or blocked */ }
  }

  /** The finalized blueprint for term/id, or null. Cloud first, then this device's copy. */
  async function get(term, id, opts) {
    opts = opts || {};
    var k = term + '/' + id;
    if (!opts.fresh && _mem[k] !== undefined) return _mem[k];
    try {
      var res = await _post({ action: 'getExamBlueprint', term: term, assessment: id }, opts.timeout || 8000);
      if (res && res.ok) {
        var bp = res.blueprint || null;
        _mem[k] = bp; _cacheSet(term, id, bp);
        return bp;
      }
    } catch (e) { /* offline: fall back to this device's copy */ }
    var cached = _cacheGet(term, id);
    _mem[k] = cached === undefined ? null : cached;
    return _mem[k];
  }

  async function save(term, id, bp) {
    var res = await _post({ action: 'saveExamBlueprint', token: _token(), term: term, assessment: id, blueprint: bp }, 30000);
    if (!res || !res.ok) throw new Error((res && res.error) || 'Could not save');
    _mem[term + '/' + id] = res.blueprint || bp; _cacheSet(term, id, _mem[term + '/' + id]);
    return _mem[term + '/' + id];
  }

  async function clear(term, id) {
    var res = await _post({ action: 'clearExamBlueprint', token: _token(), term: term, assessment: id }, 30000);
    if (!res || !res.ok) throw new Error((res && res.error) || 'Could not clear');
    _mem[term + '/' + id] = null; _cacheSet(term, id, null);
    return true;
  }

  /* ---------- picking the questions ---------- */
  function _rng(seedStr) {
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function _shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /**
   * Make a blueprint from the pool and the ST1 + ST2 ranking.
   * ranking: [{ code, mps }] sorted least learned first (CompetencyAnalysis / TOS ranking).
   * Returns { ids, least, allocation:{code:{items,lots,hots}}, total, hots, lots, rule, createdAt }.
   */
  function build(bank, ranking, opts) {
    opts = opts || {};
    var rule = Object.assign({ leastLearned: 5, leastItems: 8, otherItems: 4 }, bank.pool || {}, opts.rule || {});
    var total = Number(bank.items) || 60;
    var order = (bank.competencies && bank.competencies.length) ? bank.competencies.slice()
      : bank.questions.map(function (q) { return q.competency; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
    var poolBy = {};
    order.forEach(function (c) { poolBy[c] = { lots: [], hots: [] }; });
    bank.questions.forEach(function (q) {
      var p = poolBy[q.competency]; if (!p) return;
      (LOTS[q.bloomLevel] ? p.lots : p.hots).push(q);
    });

    var least = (ranking || []).filter(function (r) { return r && poolBy[r.code] && r.mps != null; })
      .slice(0, rule.leastLearned).map(function (r) { return { code: r.code, mps: r.mps }; });
    var leastSet = {}; least.forEach(function (r) { leastSet[r.code] = 1; });

    // items per competency
    var alloc = {};
    var nLeast = least.length, nOther = order.length - nLeast;
    var leastItems = nLeast ? rule.leastItems : 0;
    var rest = total - nLeast * leastItems;
    var otherBase = nOther ? Math.floor(rest / nOther) : 0, extra = nOther ? rest - otherBase * nOther : 0;
    order.forEach(function (c) {
      var n = leastSet[c] ? leastItems : otherBase + (extra > 0 ? 1 : 0);
      if (!leastSet[c] && extra > 0) extra--;
      var avail = poolBy[c].lots.length + poolBy[c].hots.length;
      alloc[c] = { items: Math.min(n, avail), lots: 0, hots: 0 };
    });

    // 70/30: HOTS per competency, then fix the total (least learned first get one more HOTS)
    var hotsTarget = Math.round(total * 0.3);
    order.forEach(function (c) {
      var a = alloc[c], p = poolBy[c];
      var h = Math.round(a.items * 0.3);
      h = Math.max(a.items - p.lots.length, Math.min(h, p.hots.length));
      a.hots = h; a.lots = a.items - h;
    });
    var prio = least.map(function (r) { return r.code; }).concat(order.filter(function (c) { return !leastSet[c]; }));
    var sumH = function () { return order.reduce(function (s, c) { return s + alloc[c].hots; }, 0); };
    var ratio = function (c) { var a = alloc[c]; return a.items ? a.hots / a.items : 1; };
    var pick = function (cands, wantLow) {
      var best = null;
      cands.forEach(function (c) {
        if (best === null) { best = c; return; }
        var r = ratio(c), rb = ratio(best);
        if (wantLow ? r < rb - 1e-9 : r > rb + 1e-9) best = c;
      });
      return best;
    };
    var guard = 0;
    while (sumH() < hotsTarget && guard++ < 200) {
      // the competency with the smallest HOTS share gets one more (least learned win ties)
      var up = pick(prio.filter(function (c) { var a = alloc[c]; return a.hots < poolBy[c].hots.length && a.lots > 0; }), true);
      if (!up) break; alloc[up].hots++; alloc[up].lots--;
    }
    guard = 0;
    while (sumH() > hotsTarget && guard++ < 200) {
      // the competency with the largest HOTS share gives one back (non-least first on ties)
      var down = pick(prio.slice().reverse().filter(function (c) { var a = alloc[c]; return a.hots > 0 && a.lots < poolBy[c].lots.length; }), false);
      if (!down) break; alloc[down].hots--; alloc[down].lots++;
    }

    var createdAt = opts.createdAt || new Date().toISOString();
    var rng = _rng((bank.title || '') + '|' + createdAt);
    var ids = [];
    order.forEach(function (c) {
      var a = alloc[c], p = poolBy[c];
      // keep the bank's own order inside a competency (LOTS first, then HOTS)
      var pickL = _shuffle(p.lots, rng).slice(0, a.lots);
      var pickH = _shuffle(p.hots, rng).slice(0, a.hots);
      var keep = {}; pickL.concat(pickH).forEach(function (q) { keep[q.id] = 1; });
      p.lots.concat(p.hots).forEach(function (q) { if (keep[q.id]) ids.push(String(q.id)); });
    });

    return {
      ids: ids, least: least, allocation: alloc, total: ids.length,
      hots: sumH(), lots: ids.length - sumH(), rule: rule, createdAt: createdAt
    };
  }

  /** The questions of a blueprint, in order. Falls back to the default 60. */
  function select(bank, bp) {
    var byId = {};
    (bank.questions || []).forEach(function (q) { byId[String(q.id)] = q; });
    if (bp && Array.isArray(bp.ids) && bp.ids.length && bp.ids.every(function (id) { return byId[id]; })) {
      return bp.ids.map(function (id) { return byId[id]; });
    }
    if (Array.isArray(bank.defaultIds) && bank.defaultIds.length) {
      return bank.defaultIds.map(function (id) { return byId[String(id)]; }).filter(Boolean);
    }
    return bank.questions || [];
  }

  /**
   * The bank as this class takes it: for a pool (te.json), only the finalized
   * (or default) questions. Other banks come back unchanged.
   * Extra fields: pool (all questions), blueprint (or null), poolSize.
   */
  async function apply(bank, term, id, opts) {
    if (!isPool(bank)) return bank;
    var bp = opts && opts.blueprint !== undefined ? opts.blueprint : await get(term, id, opts);
    var out = Object.assign({}, bank);
    out.pool = bank.questions;
    out.poolSize = bank.questions.length;
    out.blueprint = bp && Array.isArray(bp.ids) ? bp : null;
    out.questions = select(bank, out.blueprint);
    return out;
  }

  /** Same as apply() but without the cloud: default 60 (for places that must not wait). */
  function applyDefault(bank) {
    if (!isPool(bank)) return bank;
    var out = Object.assign({}, bank);
    out.pool = bank.questions; out.poolSize = bank.questions.length; out.blueprint = null;
    out.questions = select(bank, null);
    return out;
  }

  window.ExamBlueprint = {
    VERSION: '1.0.0',
    isPool: isPool, get: get, save: save, clear: clear,
    build: build, select: select, apply: apply, applyDefault: applyDefault
  };
})();
