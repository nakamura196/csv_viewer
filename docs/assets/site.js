// 下位ページの言語切替。選んだ言語はトップページ (index.html) と同じキーで覚える。
(() => {
  const KEY = "csvViewerLang";
  const root = document.documentElement;
  const ok = (l) => l === "ja" || l === "en";
  const detect = () => {
    const q = new URLSearchParams(location.search).get("lang");
    if (ok(q)) return q;
    try { const s = localStorage.getItem(KEY); if (ok(s)) return s; } catch (_) {}
    const n = (navigator.language || "ja").slice(0, 2).toLowerCase();
    return ok(n) ? n : "ja";
  };
  const apply = (lang) => {
    root.lang = lang;
    document.title = root.dataset[lang === "en" ? "titleEn" : "titleJa"];
    document.querySelectorAll("[data-lang-btn]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang)));
  };
  apply(detect());
  document.querySelectorAll("[data-lang-btn]").forEach((b) => b.addEventListener("click", () => {
    const lang = b.dataset.langBtn;
    try { localStorage.setItem(KEY, lang); } catch (_) {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState({}, "", url);
    apply(lang);
  }));
})();
