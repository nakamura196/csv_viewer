#!/usr/bin/env node
/**
 * 共通のヘッダー・フッターと、下位ページ (使い方・このサイトについて・お知らせ) を docs/ に書き出す。
 * docs/index.html は <!-- build:NAME --> 〜 <!-- /build:NAME --> の間だけを書き換える。
 * 文章は scripts/content.mjs。依存パッケージは無い。
 *
 *   npm run build        書き出す
 *   --check              書き出さず、docs/ が最新かだけを確かめる (npm test に含まれる)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { news, pages } from './content.mjs';

const DOCS = new URL('../docs/', import.meta.url).pathname;
const SITE = 'https://csv.ldas.jp';
const REPO = 'https://github.com/nakamura196/csv_viewer';
const index = readFileSync(join(DOCS, 'index.html'), 'utf8');
const L = (ja, en) => `<span data-lang="ja">${ja}</span><span data-lang="en">${en}</span>`;
const attr = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const ext = 'target="_blank" rel="noopener noreferrer"';

const header = (r, cur) => `<header class="ds-header">
      <div class="ds-header__inner">
        <a class="ds-header__brand" href="${r}">CSV Viewer</a>
        <div class="ds-header__actions">
          <nav class="ds-header__nav" aria-label="Main">
${[['usage', '使い方', 'How to use'], ['about', 'このサイトについて', 'About'], ['news', 'お知らせ', 'News']]
    .map(([p, ja, en]) => `            <a class="ds-header__nav-link" href="${r}${p}/"${cur === p ? ' aria-current="page"' : ''}>${L(ja, en)}</a>`).join('\n')}
          </nav>
          <div class="lang-switch" role="group" aria-label="Language">
            <button type="button" data-lang-btn="ja" lang="ja">日本語</button>
            <button type="button" data-lang-btn="en" lang="en">English</button>
          </div>
        </div>
      </div>
    </header>`;

const col = (ja, en, links) => `          <div class="ds-footer__col">
            <h2 class="ds-footer__heading">${L(ja, en)}</h2>
            <ul class="ds-footer__list">
${links.map(([href, j, e]) => `              <li><a class="ds-footer__link" href="${href}"${/^https:/.test(href) ? ' ' + ext : ''}>${L(j, e)}</a></li>`).join('\n')}
            </ul>
          </div>`;
const footer = (r) => `<footer class="ds-footer">
      <div class="ds-footer__inner">
        <div class="ds-footer__grid">
          <div>
            <p class="ds-footer__brand">CSV Viewer</p>
            <p class="ds-footer__brand-desc">${L('URL を指定して CSV を読み込み、ブラウザ上で表として閲覧するツールです。', 'A tool that loads a CSV from a URL and shows it as a table in your browser.')}</p>
          </div>
${col('サイト案内', 'Site', [[r, 'ホーム', 'Home'], [`${r}about/`, 'このサイトについて', 'About'], [`${r}news/`, 'お知らせ', 'News']])}
${col('使う', 'Use', [[`${r}usage/`, '使い方', 'How to use'], [`${r}#samples-heading`, 'サンプル', 'Samples'], [`${REPO}/issues`, '不具合の報告・要望', 'Report a problem']])}
${col('関連リンク', 'Links', [[REPO, 'GitHub リポジトリ', 'GitHub repository'], ['https://nakamura196.github.io/portfolio/', 'ほかのツール', 'Other tools'], ['https://nakamura196.github.io/ldas-design-system/', 'LDAS Design System', 'LDAS Design System']])}
        </div>
        <div class="ds-footer__copyright">© 2026 ${L('中村 覚', 'Satoru Nakamura')}</div>
      </div>
    </footer>`;

const newsList = (r, items) => `<ul class="news">
${items.map((n) => `            <li><time datetime="${n.date}">${n.date}</time><a href="${r}news/${n.slug}/">${L(n.ja.title, n.en.title)}</a></li>`).join('\n')}
          </ul>`;

const gtag = index.match(/ {4}<!-- Google tag[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/)[0];
const dsCss = index.match(/https:\/\/cdn\.jsdelivr\.net\/gh\/nakamura196\/ldas-design-system@[^"]+/)[0];

function page({ path, cur, ja, en, meta, body, type = 'website' }) {
  const r = '../'.repeat(path.split('/').filter(Boolean).length);
  const url = `${SITE}/${path}`;
  const tj = attr(`${ja.title} | CSV Viewer`);
  return `<!doctype html>
<!-- scripts/build-pages.mjs が書き出したファイル。直接直さない。 -->
<html lang="ja" data-title-ja="${tj}" data-title-en="${attr(`${en.title} | CSV Viewer`)}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${tj}</title>
    <meta name="description" content="${attr(ja.lead ?? ja.title)}" />
    <meta name="theme-color" content="#04385f" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" type="image/svg+xml" href="${r}favicon.svg" />
    <link rel="icon" type="image/x-icon" href="${r}favicon.ico" sizes="any" />
    <link rel="apple-touch-icon" href="${r}apple-touch-icon.png" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="CSV Viewer" />
    <meta property="og:title" content="${tj}" />
    <meta property="og:description" content="${attr(ja.lead ?? ja.title)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}/ogp.png" />
    <meta name="twitter:card" content="summary_large_image" />
${gtag}
    <link rel="stylesheet" href="${dsCss}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&amp;display=swap" />
    <link rel="stylesheet" href="${r}assets/site.css" />
  </head>
  <body>
    ${header(r, cur)}
    <main>
      <div class="ds-title-band ds-title-band--center">
        <div class="ds-container">
          <h1 class="ds-page-title">${L(ja.title, en.title)}</h1>
          <p class="ds-page-meta">${meta ?? L(ja.lead, en.lead)}</p>
        </div>
      </div>
      <div class="ds-container ds-section">
        ${body(r)}
      </div>
    </main>
    ${footer(r)}
    <script src="${r}assets/site.js"></script>
  </body>
</html>
`;
}

const both = (d) => `<div class="prose" data-lang="ja">${d.ja.body}</div>\n        <div class="prose" data-lang="en">${d.en.body}</div>`;
const out = new Map();
for (const [p, d] of Object.entries(pages)) {
  out.set(`${p}/index.html`, page({ path: `${p}/`, cur: p, ja: d.ja, en: d.en, body: () => both(d) }));
}
out.set('news/index.html', page({
  path: 'news/', cur: 'news',
  ja: { title: 'お知らせ', lead: 'CSV Viewer の更新の記録です。' },
  en: { title: 'News', lead: 'Updates to CSV Viewer.' },
  body: (r) => newsList(r, news),
}));
news.forEach((n, i) => {
  const link = (m, r, rel) => (m ? `<a rel="${rel}" href="${r}news/${m.slug}/">${rel === 'prev' ? '← ' : ''}${L(m.ja.title, m.en.title)}${rel === 'next' ? ' →' : ''}</a>` : '');
  out.set(`news/${n.slug}/index.html`, page({
    path: `news/${n.slug}/`, cur: 'news', type: 'article', ja: n.ja, en: n.en,
    meta: `<time datetime="${n.date}">${n.date}</time>`,
    body: (r) => `${both(n)}
        <nav class="pager" aria-label="News">
          <span>${link(news[i + 1], r, 'prev')}</span>
          <a href="${r}news/">${L('お知らせの一覧', 'All news')}</a>
          <span>${link(news[i - 1], r, 'next')}</span>
        </nav>`,
  }));
});

let home = index;
for (const [name, html] of Object.entries({ header: header('./'), news: newsList('./', news.slice(0, 3)), footer: footer('./') })) {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(home)) throw new Error(`index.html に build:${name} の目印が無い`);
  home = home.replace(re, (_, a, b) => `${a}\n    ${html}\n    ${b}`);
}
out.set('index.html', home);
const urls = ['', ...[...out.keys()].filter((k) => k !== 'index.html').map((k) => k.replace(/index\.html$/, ''))];
out.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}
</urlset>
`);

const check = process.argv.includes('--check');
const stale = [];
for (const [p, text] of out) {
  const f = join(DOCS, p);
  if (existsSync(f) && readFileSync(f, 'utf8') === text) continue;
  stale.push(p);
  if (!check) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); }
}
if (check && stale.length) {
  console.error(`NG: docs/ が古い。npm run build を実行する: ${stale.join(', ')}`);
  process.exit(1);
}
console.log(check ? 'OK: docs/ は最新' : `書き出し: ${stale.length ? stale.join(', ') : '変更なし'}`);
