/* ============================================================
   exam-blueprint.js — which questions make up a class's Term Exam
   Version: 2.0.0
   ------------------------------------------------------------
   te.json is a POOL (10 questions per competency). The teacher
   "finalizes" the Term Exam on the TOS Generator. v2.0: items per
   competency follow the Budget of Work hours (standard TOS), 70% LOTS /
   30% HOTS; the ST1 + ST2 least learned are only marked (★). The chosen question ids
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
   * Items per competency from the Budget of Work hours (standard TOS):
   * items = hours / total hours × total, largest remainder, at least 1 each.
   * hours: { code: hours }. Missing hours = equal share.
   */
  function allocateByHours(order, hours, total, avail) {
    var h = order.map(function (c) { var v = Number(hours && hours[c]); return v > 0 ? v : 0; });
    var sumH = h.reduce(function (s, v) { return s + v; }, 0);
    if (!sumH) { h = order.map(function () { return 1; }); sumH = order.length; }
    var raw = h.map(function (v) { return v / sumH * total; });
    var n = raw.map(function (r) { return Math.max(1, Math.floor(r)); });
    var left = total - n.reduce(function (s, v) { return s + v; }, 0);
    var idx = order.map(function (c, i) { return i; });
    if (left > 0) {
      idx.slice().sort(function (a, b) { return ((raw[b] - Math.floor(raw[b])) - (raw[a] - Math.floor(raw[a]))) || (a - b); })
        .forEach(function (i) { if (left > 0 && (!avail || n[i] < avail[order[i]])) { n[i]++; left--; } });
    }
    while (left < 0) {   // only when the min-1 rule pushed the total over
      var big = idx.filter(function (i) { return n[i] > 1; }).sort(function (a, b) { return (n[b] - raw[b]) - (n[a] - raw[a]); })[0];
      if (big === undefined) break; n[big]--; left++;
    }
    var out = {};
    order.forEach(function (c, i) { out[c] = { items: avail ? Math.min(n[i], avail[c]) : n[i], hours: h[i], weight: Math.round(h[i] / sumH * 10000) / 100 }; });
    return out;
  }

  /**
   * Make a blueprint from the pool. v2.0: the number of items per competency
   * follows the Budget of Work hours (standard TOS), NOT the ST ranking.
   * The ST1 + ST2 least learned are only marked (★) for the teacher.
   * opts.hours: { code: hours } from data/competencies.json.
   * ranking: [{ code, mps }] least learned first.
   */
  function build(bank, ranking, opts) {
    opts = opts || {};
    var rule = { basis: 'hours', leastLearned: 5 };
    var total = Number(bank.items) || 60;
    var order = (bank.competencies && bank.competencies.length) ? bank.competencies.slice()
      : bank.questions.map(function (q) { return q.competency; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
    var defaults = {};
    (bank.defaultIds || []).forEach(function (id, i) { defaults[String(id)] = i + 1; });
    var poolBy = {};
    order.forEach(function (c) { poolBy[c] = { lots: [], hots: [] }; });
    bank.questions.forEach(function (q) {
      var p = poolBy[q.competency]; if (!p) return;
      (LOTS[q.bloomLevel] ? p.lots : p.hots).push(q);
    });
    // default questions first, then the rest of the pool (bank order)
    var rank = function (q) { return defaults[String(q.id)] || 100000; };
    order.forEach(function (c) { ['lots', 'hots'].forEach(function (k) { poolBy[c][k].sort(function (a, b) { return rank(a) - rank(b); }); }); });

    var least = (ranking || []).filter(function (r) { return r && poolBy[r.code] && r.mps != null; })
      .slice(0, rule.leastLearned).map(function (r) { return { code: r.code, mps: r.mps }; });

    var avail = {};
    order.forEach(function (c) { avail[c] = poolBy[c].lots.length + poolBy[c].hots.length; });
    var byHours = allocateByHours(order, opts.hours || bank.hours || {}, total, avail);
    var alloc = {};
    order.forEach(function (c) { alloc[c] = { items: byHours[c].items, hours: byHours[c].hours, weight: byHours[c].weight, lots: 0, hots: 0 }; });

    // pick: the default questions first (curated 70/30), then fix the whole test to 70/30
    var chosen = {};
    order.forEach(function (c) {
      var p = poolBy[c], n = alloc[c].items;
      var all = p.lots.concat(p.hots).sort(function (x, y) { return rank(x) - rank(y); });
      chosen[c] = all.slice(0, n);
    });
    var isH = function (q) { return !LOTS[q.bloomLevel]; };
    var hotsTarget = Math.round(total * 0.3);
    var countH = function () { return order.reduce(function (s, c) { return s + chosen[c].filter(isH).length; }, 0); };
    var share = function (c) { var a = chosen[c]; return a.length ? a.filter(isH).length / a.length : 1; };
    var guard = 0;
    while (countH() !== hotsTarget && guard++ < 200) {
      var needH = countH() < hotsTarget;
      // competency with the lowest (or highest) HOTS share that can swap one question
      var cands = order.filter(function (c) {
        var inSet = chosen[c], ids = {}; inSet.forEach(function (q) { ids[q.id] = 1; });
        var spare = (needH ? poolBy[c].hots : poolBy[c].lots).filter(function (q) { return !ids[q.id]; });
        return spare.length && inSet.some(function (q) { return needH ? !isH(q) : isH(q); });
      }).sort(function (x, y) { return needH ? share(x) - share(y) : share(y) - share(x); });
      if (!cands.length) break;
      var c = cands[0], inSet = chosen[c], ids = {}; inSet.forEach(function (q) { ids[q.id] = 1; });
      var add = (needH ? poolBy[c].hots : poolBy[c].lots).filter(function (q) { return !ids[q.id]; })[0];
      // drop the last-ranked question of the other kind
      var dropIdx = -1;
      inSet.forEach(function (q, i) { if ((needH ? !isH(q) : isH(q)) && (dropIdx < 0 || rank(q) >= rank(inSet[dropIdx]))) dropIdx = i; });
      inSet.splice(dropIdx, 1, add);
    }
    var ids = [];
    order.forEach(function (c) {
      var keep = {}; chosen[c].forEach(function (q) { keep[q.id] = 1; });
      var h = chosen[c].filter(isH).length;
      alloc[c].hots = h; alloc[c].lots = chosen[c].length - h;
      bank.questions.forEach(function (q) { if (q.competency === c && keep[q.id]) ids.push(String(q.id)); });
    });
    var sumH = countH;

    return {
      ids: ids, least: least, allocation: alloc, total: ids.length,
      hots: sumH(), lots: ids.length - sumH(), rule: rule, createdAt: opts.createdAt || new Date().toISOString()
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
    // quizzes / STs: the original form (defaultIds) — only the Term Exam is finalized
    if (id !== 'te' && !(opts && opts.blueprint)) return applyDefault(bank);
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
    VERSION: '2.0.0',
    isPool: isPool, get: get, save: save, clear: clear,
    build: build, allocateByHours: allocateByHours, select: select, apply: apply, applyDefault: applyDefault
  };
})();
