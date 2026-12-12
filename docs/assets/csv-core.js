// 表の画面の計算部分。画面 (DOM) に触らないので、node のテストからも読める (tests/core.test.mjs)。
// 直したら index.html の csv-core.js?v= の数字も上げる (古いキャッシュとの食い違いを防ぐ)。
(() => {
  /** 表の見え方を表す URL のパラメータ。別の CSV を開くときはまとめて捨てる。 */
  const VIEW_KEYS = ["cols", "q", "sort", "f", "facet"];
  const FACET_MAX = 20;

  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const cellKey = (v) => String(v ?? "").trim();
  const normalize = (s) => String(s).normalize("NFKC").toLowerCase();

  /** 文字コードを判定して文字列にする。UTF-8 → Shift_JIS → EUC-JP の順に、誤り無く読めるものを採る。 */
  function decode(buffer) {
    const b = new Uint8Array(buffer);
    if (b[0] === 0xff && b[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(b), encoding: "UTF-16" };
    if (b[0] === 0xfe && b[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(b), encoding: "UTF-16" };
    for (const [label, encoding] of [["utf-8", "UTF-8"], ["shift_jis", "Shift_JIS"], ["euc-jp", "EUC-JP"]]) {
      try { return { text: new TextDecoder(label, { fatal: true }).decode(b), encoding }; } catch (_) {}
    }
    return { text: new TextDecoder("windows-1252").decode(b), encoding: "Windows-1252" };
  }

  /** 1 行目を列名とし、長さの足りない行は空欄で埋める。列名より長い行があれば名前の無い列を足す。 */
  function toTable(rows) {
    if (!rows.length) return { keys: [], data: [] };
    const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
    const fill = (r) => range(width).map((i) => r[i] ?? "");
    return { keys: fill(rows[0]), data: rows.slice(1).map(fill) };
  }

  function defaultView(total) {
    return { cols: new Set(range(total)), q: "", sort: { col: 0, dir: "asc" }, filters: new Map(), facet: null };
  }

  /** URL から見え方を読む。番号は 1 始まり。使えない番号は無視する。 */
  function parseView(search, total) {
    const p = new URLSearchParams(search);
    const view = defaultView(total);
    const col = (s) => (/^\d+$/.test(s ?? "") && Number(s) >= 1 && Number(s) <= total ? Number(s) - 1 : null);
    const cols = (p.get("cols") || "").split(",").map(col).filter((i) => i !== null);
    if (cols.length) view.cols = new Set(cols);
    view.q = p.get("q") || "";
    const sort = p.get("sort") || "";
    const sortCol = col(sort.replace(/^-/, ""));
    if (sortCol !== null) view.sort = { col: sortCol, dir: sort.startsWith("-") ? "desc" : "asc" };
    for (const f of p.getAll("f")) {
      const at = f.indexOf(":");
      const i = at > 0 ? col(f.slice(0, at)) : null;
      if (i !== null) view.filters.set(i, f.slice(at + 1));
    }
    view.facet = col(p.get("facet"));
    return view;
  }

  /** cols のカンマは %2C にせず、読める形のまま残す。 */
  const readableUrl = (url) => url.href.replace(/([?&]cols=)([^&#]*)/, (_, k, v) => k + v.replace(/%2C/gi, ","));

  function clearView(url) {
    VIEW_KEYS.forEach((k) => url.searchParams.delete(k));
  }

  /** 見え方を URL に書く。既定のままの項目は付けない。 */
  function viewUrl(href, view, total) {
    const url = new URL(href);
    const p = url.searchParams;
    clearView(url);
    if (view.cols.size > 0 && view.cols.size < total) p.set("cols", [...view.cols].sort((a, b) => a - b).map((i) => i + 1).join(","));
    if (view.q) p.set("q", view.q);
    if (view.sort.col !== 0 || view.sort.dir !== "asc") p.set("sort", (view.sort.dir === "desc" ? "-" : "") + (view.sort.col + 1));
    for (const [i, v] of view.filters) p.append("f", `${i + 1}:${v}`);
    if (view.facet !== null) p.set("facet", String(view.facet + 1));
    return readableUrl(url);
  }

  /** 検索用に、行ごとに表示中の列をつないだ文字列を作る (全角・半角と大文字・小文字は区別しない)。 */
  function searchTexts(data, cols) {
    const shown = [...cols];
    return data.map((row) => normalize(shown.map((i) => row[i]).join("\n")));
  }

  /** 条件に合う行番号。exceptCol の絞り込みは無視する (内訳で、選んだ値以外も見せるため)。 */
  function matchRows(data, texts, view, exceptCol = null) {
    const terms = normalize(view.q).split(/\s+/).filter(Boolean);
    const filters = [...view.filters].filter(([i]) => i !== exceptCol);
    return range(data.length).filter((r) =>
      terms.every((t) => texts[r].includes(t)) && filters.every(([i, v]) => cellKey(data[r][i]) === v));
  }

  /** 1 列の値ごとの件数。多い順に max 種類まで返し、残りは rest にまとめる。 */
  function facet(data, rows, col, max = FACET_MAX) {
    const counts = new Map();
    for (const r of rows) {
      const k = cellKey(data[r][col]);
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    const all = [...counts].map(([value, count]) => ({ value, count }));
    all.sort((a, b) => b.count - a.count || (a.value < b.value ? -1 : 1));
    const filled = all.filter((x) => x.value !== "");
    const rest = all.slice(max);
    const numbers = filled.every((x) => /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(x.value)) ? filled : [];
    let stats = null;
    if (numbers.length > 1) {
      const n = numbers.reduce((s, x) => s + x.count, 0);
      const values = numbers.map((x) => Number(x.value));
      stats = {
        min: values.reduce((a, b) => Math.min(a, b)),
        max: values.reduce((a, b) => Math.max(a, b)),
        mean: numbers.reduce((s, x) => s + Number(x.value) * x.count, 0) / n,
      };
    }
    return {
      total: rows.length,
      distinct: filled.length,
      blank: counts.get("") || 0,
      unique: filled.length > 1 && filled.every((x) => x.count === 1),
      top: all.slice(0, max),
      rest: { kinds: rest.length, count: rest.reduce((s, x) => s + x.count, 0) },
      stats,
    };
  }

  /** 内訳を開いたとき最初に見せる列。値が 2〜FACET_MAX 種類の列を優先する。 */
  function firstFacetCol(data, total) {
    for (let c = 0; c < total; c++) {
      const seen = new Set();
      for (const row of data) {
        seen.add(cellKey(row[c]));
        if (seen.size > FACET_MAX) break;
      }
      if (seen.size >= 2 && seen.size <= FACET_MAX && seen.size < data.length) return c;
    }
    return 0;
  }

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /** セルの表示。中身は外部の入力なので必ず文字として出す。全体が http(s) の URL のときだけリンクにする。 */
  function cellHtml(value) {
    const s = String(value ?? "");
    const url = s.trim();
    if (!/^https?:\/\/[^\s|]+$/i.test(url)) return escapeHtml(s);
    return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`;
  }

  globalThis.CsvCore = {
    decode, toTable, defaultView, parseView, viewUrl, readableUrl, clearView,
    searchTexts, matchRows, facet, firstFacetCol, escapeHtml, cellHtml,
  };
})();
