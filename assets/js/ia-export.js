/* ============================================================
   ia-export.js — Print & Word (.docx) export for Item Analysis
   Version: 1.0.0 (shared by General Science and General Biology)

   The page builds a plain report model; this module turns it into
   (a) a print page with the chosen paper size, orientation and margins
   (b) a real .docx file (JSZip, no CDN) with the same page setup.
   Every data table has full black grid lines in both outputs.

   model = {
     header: ['Republic of the Philippines', 'Department of Education', ...],
     title: 'ITEM ANALYSIS REPORT', subtitle: '...',
     meta: [['Learning Area', 'General Science'], ...],
     blocks: [
       { type: 'h', text },
       { type: 'p', text, small, italic },
       { type: 'table', head: [cells], rows: [[cells]], foot: [[cells]], widths: [n...] },
       { type: 'sign', items: [{ role, name, position }] }
     ],
     fileBase: 'Item Analysis - ...'
   }
   cell = 'text' | { t, b, align: 'l'|'c'|'r', fill: '#hex', span, rowspan, color }
   ============================================================ */
const IAExport = (() => {
  'use strict';

  const MM = 1440 / 25.4;
  const PAPERS = {
    letter: { label: 'Short bond / Letter (8.5 × 11 in)', w: 8.5 * 1440, h: 11 * 1440, css: ['8.5in', '11in'] },
    long:   { label: 'Long bond / Folio (8.5 × 13 in)',   w: 8.5 * 1440, h: 13 * 1440, css: ['8.5in', '13in'] },
    legal:  { label: 'Legal (8.5 × 14 in)',               w: 8.5 * 1440, h: 14 * 1440, css: ['8.5in', '14in'] },
    a4:     { label: 'A4 (210 × 297 mm)',                 w: 210 * MM,   h: 297 * MM,  css: ['210mm', '297mm'] },
    a3:     { label: 'A3 (297 × 420 mm)',                 w: 297 * MM,   h: 420 * MM,  css: ['297mm', '420mm'] },
    a5:     { label: 'A5 (148 × 210 mm)',                 w: 148 * MM,   h: 210 * MM,  css: ['148mm', '210mm'] },
    b4:     { label: 'B4 (250 × 353 mm)',                 w: 250 * MM,   h: 353 * MM,  css: ['250mm', '353mm'] },
    b5:     { label: 'B5 (176 × 250 mm)',                 w: 176 * MM,   h: 250 * MM,  css: ['176mm', '250mm'] }
  };
  const MARGINS = {
    normal:   { label: 'Normal (1 in)',      tw: 1440, css: '1in' },
    moderate: { label: 'Moderate (0.75 in)', tw: 1080, css: '0.75in' },
    narrow:   { label: 'Narrow (0.5 in)',    tw: 720,  css: '0.5in' }
  };
  const LS = 'ia_export_prefs';
  const esc = (v) => String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const isSchool = (l) => /[A-Z]/.test(l) && l === l.toUpperCase();   // the school name line is in capitals
  const cellOf = (c) => (c !== null && typeof c === 'object') ? c : { t: c === null || c === undefined ? '' : String(c) };

  function prefs() {
    try { return Object.assign({ paper: 'long', orient: 'portrait', margin: 'narrow' }, JSON.parse(localStorage.getItem(LS) || '{}')); }
    catch (e) { return { paper: 'long', orient: 'portrait', margin: 'narrow' }; }
  }
  function savePrefs(p) { try { localStorage.setItem(LS, JSON.stringify(p)); } catch (e) { /* ignore */ } }

  function page(opts) {
    const P = PAPERS[opts.paper] || PAPERS.long;
    const M = MARGINS[opts.margin] || MARGINS.narrow;
    const land = opts.orient === 'landscape';
    const w = Math.round(land ? P.h : P.w), h = Math.round(land ? P.w : P.h);
    return { w, h, land, m: M.tw, usable: w - 2 * M.tw, css: (land ? [P.css[1], P.css[0]] : P.css).join(' '), mcss: M.css };
  }

  /* ================= PRINT (HTML) ================= */
  function cellHtml(c, tag) {
    c = cellOf(c);
    const st = [];
    if (c.align === 'c') st.push('text-align:center'); else if (c.align === 'r') st.push('text-align:right');
    if (c.fill) st.push('background:' + c.fill);
    if (c.color) st.push('color:' + c.color);
    if (c.b) st.push('font-weight:700');
    return '<' + tag + (c.span > 1 ? ' colspan="' + c.span + '"' : '') + (c.rowspan > 1 ? ' rowspan="' + c.rowspan + '"' : '') +
      (st.length ? ' style="' + st.join(';') + '"' : '') + '>' + esc(c.t).replace(/\n/g, '<br>') + '</' + tag + '>';
  }

  function tableHtml(b) {
    const tot = (b.widths || []).reduce((a, x) => a + x, 0);
    const cols = tot ? '<colgroup>' + b.widths.map((x) => '<col style="width:' + (x / tot * 100).toFixed(2) + '%">').join('') + '</colgroup>' : '';
    const heads = b.head ? (Array.isArray(b.head[0]) ? b.head : [b.head]) : [];
    return '<table class="grid">' + cols +
      (heads.length ? '<thead>' + heads.map((r) => '<tr>' + r.map((c) => cellHtml(c, 'th')).join('') + '</tr>').join('') + '</thead>' : '') +
      '<tbody>' + (b.rows || []).map((r) => '<tr>' + r.map((c) => cellHtml(c, 'td')).join('') + '</tr>').join('') +
      (b.foot || []).map((r) => '<tr class="foot">' + r.map((c) => cellHtml(c, 'td')).join('') + '</tr>').join('') + '</tbody></table>';
  }

  function toHtml(model, opts) {
    const pg = page(opts);
    const metaRows = [];
    for (let i = 0; i < (model.meta || []).length; i += 2) metaRows.push(model.meta.slice(i, i + 2));
    const body = (model.blocks || []).map((b) => {
      if (b.type === 'h') return '<h2>' + esc(b.text) + '</h2>';
      if (b.type === 'p') return '<p class="' + (b.small ? 'small' : '') + (b.italic ? ' it' : '') + '">' + esc(b.text) + '</p>';
      if (b.type === 'table') return tableHtml(b);
      if (b.type === 'sign') return '<table class="sign"><tr>' + b.items.map((s) =>
        '<td><div class="role">' + esc(s.role) + '</div><div class="line">' + esc(s.name || '') + '</div><div class="pos">' + esc(s.position || '') + '</div></td>').join('') + '</tr></table>';
      return '';
    }).join('\n');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(model.fileBase || model.title) + '</title><style>' +
      '@page{size:' + pg.css + ';margin:' + pg.mcss + ';}' +
      '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}' +
      'body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;color:#000;margin:0;}' +
      '.hdr{text-align:center;line-height:1.3;margin-bottom:6px;}.hdr div{font-size:10pt;}.hdr .s{font-weight:700;font-size:11pt;}' +
      'h1{text-align:center;font-size:13pt;margin:8px 0 2px;letter-spacing:.5px;}.sub{text-align:center;font-size:10pt;margin:0 0 10px;}' +
      'h2{font-size:11pt;margin:14px 0 6px;page-break-after:avoid;}' +
      'table{border-collapse:collapse;width:100%;table-layout:fixed;}' +
      'table.grid{margin:0 0 8px;font-size:9pt;}' +
      'table.grid th,table.grid td{border:1px solid #000;padding:3px 5px;vertical-align:middle;overflow-wrap:break-word;}' +
      'table.grid th{background:#d9e2f3;font-weight:700;text-align:center;}' +
      'table.grid thead{display:table-header-group;}table.grid tr{page-break-inside:avoid;}' +
      'table.grid tr.foot td{background:#f2f2f2;font-weight:700;}' +
      'table.meta{margin-bottom:8px;font-size:9.5pt;}table.meta td{padding:2px 4px;border:none;}table.meta td.k{font-weight:700;width:18%;}' +
      'p{margin:3px 0;}p.small{font-size:8.5pt;}p.it{font-style:italic;}' +
      'table.sign{margin-top:28px;page-break-inside:avoid;}table.sign td{border:none;text-align:center;vertical-align:top;padding:0 12px;}' +
      '.role{text-align:left;font-size:9.5pt;margin-bottom:26px;}.line{border-bottom:1px solid #000;font-weight:700;min-height:14pt;}.pos{font-size:9pt;}' +
      '</style></head><body>' +
      '<div class="hdr">' + (model.header || []).map((l, i, a) => '<div class="' + (isSchool(l) ? 's' : '') + '">' + esc(l) + '</div>').join('') + '</div>' +
      '<h1>' + esc(model.title) + '</h1>' + (model.subtitle ? '<p class="sub">' + esc(model.subtitle) + '</p>' : '') +
      (metaRows.length ? '<table class="meta">' + metaRows.map((r) => '<tr>' + r.map((kv) => '<td class="k">' + esc(kv[0]) + ':</td><td>' + esc(kv[1]) + '</td>').join('') + (r.length < 2 ? '<td></td><td></td>' : '') + '</tr>').join('') + '</table>' : '') +
      body + '</body></html>';
  }

  function print(model, opts) {
    const html = toHtml(model, opts);
    const old = document.getElementById('ia-print-frame'); if (old) old.remove();
    const f = document.createElement('iframe');
    f.id = 'ia-print-frame';
    f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
    document.body.appendChild(f);
    const d = f.contentWindow.document;
    d.open(); d.write(html); d.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* ignore */ } }, 300);
  }

  /* ================= WORD (.docx) ================= */
  const x = (v) => String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const hex = (c) => String(c || '').replace('#', '').toUpperCase();

  function runs(text, o) {
    o = o || {};
    const rpr = (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.color ? '<w:color w:val="' + hex(o.color) + '"/>' : '') +
      (o.sz ? '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>' : '');
    return String(text === null || text === undefined ? '' : text).split('\n').map((line, i) =>
      '<w:r>' + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + x(line) + '</w:t></w:r>').join('');
  }
  function para(inner, o) {
    o = o || {};
    const jc = o.align === 'c' ? 'center' : o.align === 'r' ? 'right' : '';
    return '<w:p><w:pPr>' + (o.keepNext ? '<w:keepNext/>' : '') +
      '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after === undefined ? 60 : o.after) + '"/>' +
      (jc ? '<w:jc w:val="' + jc + '"/>' : '') + '</w:pPr>' + inner + '</w:p>';
  }

  function tableXml(b, usable) {
    const n = (b.widths && b.widths.length) || Math.max.apply(null, [b.head || []].concat(b.rows || []).map((r) => (Array.isArray(r[0]) ? r[0] : r).reduce((a, c) => a + (cellOf(c).span || 1), 0)));
    const rel = b.widths && b.widths.length ? b.widths : Array(n).fill(1);
    const tot = rel.reduce((a, v) => a + v, 0);
    const grid = rel.map((v) => Math.floor(v / tot * usable));
    const borders = b.noBorder
      ? '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>'
      : '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => '<w:' + s + ' w:val="single" w:sz="6" w:space="0" w:color="000000"/>').join('') + '</w:tblBorders>';
    let out = '<w:tbl><w:tblPr><w:tblW w:w="' + grid.reduce((a, v) => a + v, 0) + '" w:type="dxa"/>' + borders +
      '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="30" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      '<w:tblGrid>' + grid.map((g) => '<w:gridCol w:w="' + g + '"/>').join('') + '</w:tblGrid>';
    const pending = []; // per grid column: { left, span }
    const heads = b.head ? (Array.isArray(b.head[0]) ? b.head : [b.head]) : [];
    const all = heads.map((r) => ({ r, head: true })).concat((b.rows || []).map((r) => ({ r })), (b.foot || []).map((r) => ({ r, foot: true })));
    const sz = b.sz || 18;
    all.forEach((row) => {
      let col = 0, cells = '';
      const src = row.r.slice();
      const emitCont = () => {
        while (pending[col] && pending[col].left > 0) {
          const pd = pending[col];
          const w = grid.slice(col, col + pd.span).reduce((a, v) => a + v, 0);
          cells += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (pd.span > 1 ? '<w:gridSpan w:val="' + pd.span + '"/>' : '') +
            '<w:vMerge/>' + (pd.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + pd.fill + '"/>' : '') + '</w:tcPr><w:p/></w:tc>';
          pd.left--; col += pd.span;
        }
      };
      emitCont();
      src.forEach((raw) => {
        const c = cellOf(raw);
        const span = c.span || 1;
        const w = grid.slice(col, col + span).reduce((a, v) => a + v, 0);
        const fill = c.fill ? hex(c.fill) : row.head ? 'D9E2F3' : row.foot ? 'F2F2F2' : '';
        const align = c.align || (row.head ? 'c' : '');
        cells += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : '') +
          (c.rowspan > 1 ? '<w:vMerge w:val="restart"/>' : '') + (fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fill + '"/>' : '') +
          '<w:vAlign w:val="center"/></w:tcPr>' + para(runs(c.t, { b: c.b || row.head || row.foot, color: c.color, sz }), { align, after: 0 }) + '</w:tc>';
        if (c.rowspan > 1) pending[col] = { left: c.rowspan - 1, span, fill };
        col += span;
        emitCont();
      });
      out += '<w:tr><w:trPr><w:cantSplit/>' + (row.head ? '<w:tblHeader/>' : '') + '</w:trPr>' + cells + '</w:tr>';
    });
    return out + '</w:tbl>' + para('', { after: 80 });
  }

  function docXml(model, opts) {
    const pg = page(opts);
    let body = (model.header || []).map((l, i, a) => para(runs(l, { b: isSchool(l), sz: isSchool(l) ? 22 : 20 }), { align: 'c', after: 0 })).join('');
    body += para(runs(model.title, { b: true, sz: 26 }), { align: 'c', before: 160, after: 20 });
    if (model.subtitle) body += para(runs(model.subtitle, { sz: 20 }), { align: 'c', after: 120 });
    if ((model.meta || []).length) {
      const rows = [];
      for (let i = 0; i < model.meta.length; i += 2) {
        const r = [];
        model.meta.slice(i, i + 2).forEach((kv) => { r.push({ t: kv[0] + ':', b: true }); r.push(kv[1]); });
        while (r.length < 4) r.push('');
        rows.push(r);
      }
      body += tableXml({ rows, widths: [18, 32, 18, 32], noBorder: true, sz: 19 }, pg.usable);
    }
    (model.blocks || []).forEach((b) => {
      if (b.type === 'h') body += para(runs(b.text, { b: true, sz: 22 }), { before: 160, after: 80, keepNext: true });
      else if (b.type === 'p') body += para(runs(b.text, { sz: b.small ? 17 : 20, i: b.italic }), { after: 60 });
      else if (b.type === 'table') body += tableXml(b, pg.usable);
      else if (b.type === 'sign') {
        body += para('', { before: 240 });
        body += tableXml({
          noBorder: true, sz: 20, widths: b.items.map(() => 1),
          rows: [b.items.map((s) => ({ t: s.role })), b.items.map(() => ''), b.items.map((s) => ({ t: s.name || '______________________________', b: true, align: 'c' })),
            b.items.map((s) => ({ t: s.position || '', align: 'c' }))]
        }, pg.usable);
      }
    });
    const sect = '<w:sectPr><w:pgSz w:w="' + pg.w + '" w:h="' + pg.h + '"' + (pg.land ? ' w:orient="landscape"' : '') + '/>' +
      '<w:pgMar w:top="' + pg.m + '" w:right="' + pg.m + '" w:bottom="' + pg.m + '" w:left="' + pg.m + '" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr>';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
      body + sect + '</w:body></w:document>';
  }

  async function docx(model, opts) {
    if (typeof JSZip === 'undefined') throw new Error('JSZip is not loaded');
    const z = new JSZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    z.file('word/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-PH"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>');
    z.file('word/document.xml', docXml(model, opts));
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]/g, '');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ================= TOOLBAR ================= */
  /**
   * mount(box, { build(opts) -> model|null, parts: [{ key, label }] })
   * opts passed to build: { include: { key: bool } }
   */
  function mount(box, cfg) {
    const p = prefs();
    const inc = Object.assign({}, p.include || {});
    const sel = (id, map, cur) => '<select id="' + id + '" class="form-control iax-sel">' + Object.keys(map).map((k) => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(map[k].label) + '</option>').join('') + '</select>';
    box.innerHTML =
      '<style>.iax{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-end;}.iax label.f{display:block;font-size:0.78rem;font-weight:600;color:#37474f;margin-bottom:4px;}' +
      '.iax .iax-sel{width:auto;min-width:150px;padding:8px 10px;}.iax-parts{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:0.85rem;margin-top:10px;}.iax-parts label{display:inline-flex;gap:5px;align-items:center;}' +
      '.iax-btns{display:flex;gap:8px;flex-wrap:wrap;}#iax-status{font-size:0.82rem;color:#546e7a;margin-top:8px;min-height:1em;}</style>' +
      '<div class="iax">' +
        '<div><label class="f" for="iax-paper">Paper size</label>' + sel('iax-paper', PAPERS, p.paper) + '</div>' +
        '<div><label class="f" for="iax-orient">Layout</label><select id="iax-orient" class="form-control iax-sel"><option value="portrait"' + (p.orient !== 'landscape' ? ' selected' : '') + '>Portrait (patayo)</option><option value="landscape"' + (p.orient === 'landscape' ? ' selected' : '') + '>Landscape (pahiga)</option></select></div>' +
        '<div><label class="f" for="iax-margin">Margins</label>' + sel('iax-margin', MARGINS, p.margin) + '</div>' +
        '<div class="iax-btns"><button type="button" class="btn btn-primary" id="iax-print">🖨️ Print / Save as PDF</button>' +
        '<button type="button" class="btn btn-primary" id="iax-word" style="background:#1565c0;border-color:#1565c0;">💾 Download Word (.docx)</button></div>' +
      '</div>' +
      '<div class="iax-parts"><span style="font-weight:600;color:#37474f;">Isama:</span>' + cfg.parts.map((pt) =>
        '<label><input type="checkbox" data-part="' + pt.key + '"' + (inc[pt.key] === false ? '' : ' checked') + '> ' + esc(pt.label) + '</label>').join('') + '</div>' +
      '<div id="iax-status"></div>';
    const $ = (id) => box.querySelector('#' + id);
    const read = () => {
      const o = { paper: $('iax-paper').value, orient: $('iax-orient').value, margin: $('iax-margin').value, include: {} };
      box.querySelectorAll('[data-part]').forEach((cb) => { o.include[cb.getAttribute('data-part')] = cb.checked; });
      savePrefs(o);
      return o;
    };
    box.addEventListener('change', read);
    const status = (t) => { $('iax-status').textContent = t; };
    const get = (o) => {
      const m = cfg.build(o);
      if (!m) status('⚠️ Wala pang resulta. Pumili muna ng assessment (at pindutin ang Analyze kung meron).');
      return m;
    };
    $('iax-print').onclick = () => {
      const o = read(); const m = get(o); if (!m) return;
      status('🖨️ Binubuksan ang print… Sa printer dialog, piliin ang "Save as PDF" kung PDF ang kailangan.');
      print(m, o);
    };
    $('iax-word').onclick = async () => {
      const o = read(); const m = get(o); if (!m) return;
      const btn = $('iax-word'); btn.disabled = true; status('⏳ Ginagawa ang Word file…');
      try {
        save(await docx(m, o), (m.fileBase || 'Item Analysis') + '.docx');
        status('✅ Na-download ang .docx (' + PAPERS[o.paper].label + ', ' + (o.orient === 'landscape' ? 'Landscape' : 'Portrait') + ').');
      } catch (e) { status('❌ ' + e.message); } finally { btn.disabled = false; }
    };
    return { read };
  }

  /* ---------- helpers for pages ---------- */
  function schoolHeader() {
    const dev = (typeof CONFIG !== 'undefined' && CONFIG.DEVELOPER) || {};
    const si = (typeof window !== 'undefined' && window.SCHOOL_INFO) || {};
    return ['Republic of the Philippines', dev.department || 'Department of Education', si.region || dev.region || '',
      si.division || dev.division || '', ((si.schoolName || dev.school || '') + '').toUpperCase(), si.schoolAddress || ''].filter(Boolean);
  }

  return { PAPERS, MARGINS, mount, toHtml, docx, print, schoolHeader, _docXml: docXml };
})();
if (typeof window !== 'undefined') window.IAExport = IAExport;
