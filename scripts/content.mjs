// 下位ページの文章。直したら `npm run build` で docs/ に書き出す。
const repo = 'https://github.com/nakamura196/csv_viewer';

/** お知らせ。新しいものを上に足す。 */
export const news = [
  {
    date: '2026-12-12', slug: '2026-12-12-viewer-tools',
    ja: { title: '列の内訳、絞り込み、保存などの機能を加えました', body: `
<ul>
<li><strong>列の内訳</strong>: 列を選ぶと、値ごとの件数と割合が出ます。値を押すと、その行だけに絞り込みます。</li>
<li><strong>リンクをコピー</strong>: 表示する列、検索、絞り込み、並べ替え、内訳を、今の状態のまま共有できます。</li>
<li><strong>CSV で保存</strong>: 今見えている列と行だけを CSV で保存します。</li>
<li><strong>手元のファイル</strong>: お使いの端末にある CSV も開けます。中身は送信しません。</li>
<li>Shift_JIS と EUC-JP の CSV も、文字化けせずに開けるようにしました。</li>
<li>セルの中身が URL のときは、リンクとして開けます。</li>
</ul>` },
    en: { title: 'Column summary, filters, saving, and more', body: `
<ul>
<li><strong>Column summary</strong>: choose a column to see the count and share of each value. Press a value to show only its rows.</li>
<li><strong>Copy link</strong>: share the table as it is now, including the columns, search, filters, sorting and summary.</li>
<li><strong>Save as CSV</strong>: save only the columns and rows you are looking at.</li>
<li><strong>Files on your device</strong>: open a CSV stored on your device. Its contents are not sent anywhere.</li>
<li>CSV files in Shift_JIS and EUC-JP now open without garbled text.</li>
<li>Cells that contain a URL are shown as links.</li>
</ul>` },
  },
  {
    date: '2026-12-11', slug: '2026-12-11-columns',
    ja: { title: '表示する列を選べるようになりました', body: `
<p>表の上の「表示する列」から、見たい列だけを選べます。</p>
<ul>
<li>選んだ列はページの URL に残ります。その URL を送ると、相手も同じ列で見られます。</li>
<li>検索の対象は、表示している列だけになります。</li>
</ul>
<p>あわせて、「<a href="../../about/">このサイトについて</a>」に似たツールの紹介を加えました。</p>` },
    en: { title: 'Choose which columns to show', body: `
<p>Use "Columns" above the table to show only the columns you need.</p>
<ul>
<li>The selection is kept in the page URL, so anyone you send it to sees the same columns.</li>
<li>Search covers visible columns only.</li>
</ul>
<p>The <a href="../../about/">About</a> page now also lists similar tools.</p>` },
  },
  {
    date: '2026-12-11', slug: '2026-12-11-redesign',
    ja: { title: 'デザインを新しくし、案内のページを加えました', body: `
<p>CSV Viewer の画面を、LDAS Design System の新しい版に合わせました。</p>
<ul>
<li>CSV を読み込んだ後は入力欄をたたみ、表を画面の幅いっぱいに表示します。別のファイルは「別の CSV を開く」から開けます。</li>
<li>表の上に、ファイル名・行数・列数・元のファイルへのリンクを表示します。</li>
<li>最初に表示する行数を 10 行から 25 行に増やしました。</li>
<li>「使い方」「このサイトについて」「お知らせ」のページを加えました。</li>
</ul>
<p><code>?u=</code> を使ったこれまでのリンクは、そのまま使えます。</p>` },
    en: { title: 'New design and new information pages', body: `
<p>CSV Viewer now uses the latest version of the LDAS Design System.</p>
<ul>
<li>Once a CSV is loaded, the form is folded away and the table uses the full width of the window. Use "Open another CSV" to load a different file.</li>
<li>The file name, the number of rows and columns, and a link to the source file appear above the table.</li>
<li>The table now starts with 25 rows per page instead of 10.</li>
<li>New pages: How to use, About, and News.</li>
</ul>
<p>Existing links that use <code>?u=</code> keep working.</p>` },
  },
  {
    date: '2026-05-26', slug: '2026-05-26-i18n',
    ja: { title: '日本語と英語の表示に対応しました', body: `
<p>画面右上のボタンで、日本語と英語を切り替えられるようにしました。あわせて、共通のデザインシステムを適用しました。</p>` },
    en: { title: 'Japanese and English interface', body: `
<p>You can switch between Japanese and English with the buttons at the top right. A shared design system was applied at the same time.</p>` },
  },
  {
    date: '2024-12-06', slug: '2024-12-06-release',
    ja: { title: 'CSV Viewer を公開しました', body: `
<p>URL を指定して CSV を読み込み、ブラウザ上で表として閲覧するツールを公開しました。</p>` },
    en: { title: 'CSV Viewer released', body: `
<p>CSV Viewer loads a CSV file from a URL and shows it as a table in your browser.</p>` },
  },
];

const block = (title, body) => `<section class="ds-block"><h2 class="ds-block-title">${title}</h2>${body}</section>`;

export const pages = {
  usage: {
    ja: { title: '使い方', lead: 'CSV を開く方法と、開けないときの確認点です。', body:
      block('CSV を開く', '<ol><li>CSV ファイルの URL を入力欄に貼り付けます。</li><li>「読み込む」を押します。</li></ol><p>1 行目は列の名前として扱います。</p>')
      + block('リンクで共有する', '<p>URL の末尾に <code>?u=</code> と CSV の URL を付けると、開いたときに自動で読み込みます。</p><pre><code>https://csv.ldas.jp/?u=https://example.com/data.csv</code></pre><p>CSV の URL に <code>&amp;</code> や <code>#</code> が含まれるときは、URL エンコードしてください。入力欄から開くと、自動でエンコードされた URL になります。</p>')
      + block('表を操作する', '<ul><li>列の名前を押すと、その列で並べ替えます。</li><li>右上の検索欄で、行を絞り込めます。対象は、表示している列だけです。</li><li>「表示する列」で、見たい列だけを選べます。</li><li>「列の内訳」で、値ごとの件数と割合を見られます。値を押すと、その行だけに絞り込みます。</li><li>「CSV で保存」で、今見えている列と行だけを保存できます。</li></ul>')
      + block('今の表示を共有する', '<p>表示する列、検索、絞り込み、並べ替え、内訳は、ページの URL に残ります。「リンクをコピー」で URL を写して送ると、相手も同じ状態で見られます。</p>')
      + block('手元のファイルを開く', '<p>「手元のファイルを開く」から、お使いの端末にある CSV を選びます。ブラウザの中だけで開くので、リンクでの共有はできません。</p>')
      + block('開けないとき', `<ul><li>ファイルの配布元が、ほかのサイトからの読み込み（CORS）を許可していないと開けません。</li><li>GitHub のファイルは、<code>raw.githubusercontent.com</code> で始まる URL を使ってください。</li><li>ログインが必要なファイルは開けません。</li></ul>`) },
    en: { title: 'How to use', lead: 'How to open a CSV, and what to check when it does not open.', body:
      block('Open a CSV', '<ol><li>Paste the URL of a CSV file into the form.</li><li>Press "Load CSV".</li></ol><p>The first row is used as the column names.</p>')
      + block('Share a link', '<p>Add <code>?u=</code> and the URL of a CSV to load it automatically.</p><pre><code>https://csv.ldas.jp/?u=https://example.com/data.csv</code></pre><p>If the CSV URL contains <code>&amp;</code> or <code>#</code>, percent-encode it. Opening the file from the form does this for you.</p>')
      + block('Work with the table', '<ul><li>Press a column name to sort by that column.</li><li>Use the search box at the top right to filter rows. It covers visible columns only.</li><li>Use "Columns" to choose which columns to show.</li><li>Use "Column summary" to see the count and share of each value. Press a value to show only its rows.</li><li>Use "Save as CSV" to save only the columns and rows you are looking at.</li></ul>')
      + block('Share what you see', '<p>The columns, search, filters, sorting and summary are kept in the page URL. Press "Copy link" and send the URL, and others see the table in the same state.</p>')
      + block('Open a file on your device', '<p>Press "Open a file on this device" and choose a CSV. It is opened inside your browser only, so it cannot be shared as a link.</p>')
      + block('When a file does not open', '<ul><li>The server that hosts the file must allow cross-origin requests (CORS).</li><li>For files on GitHub, use the URL that starts with <code>raw.githubusercontent.com</code>.</li><li>Files that require sign-in cannot be opened.</li></ul>') },
  },
  about: {
    ja: { title: 'このサイトについて', lead: 'CSV Viewer の目的、データの扱い、運営者です。', body:
      block('概要', '<p>CSV Viewer は、Web で公開されている CSV ファイルを、ダウンロードせずに表として閲覧するためのツールです。登録は要りません。</p>')
      + block('データの扱い', '<p>CSV は、お使いのブラウザが配布元から直接読み込みます。CSV の中身をこのサイトのサーバに送ったり、保存したりすることはありません。</p><p>利用状況の把握のため、Google アナリティクスを使っています。閲覧したページの URL が送られるため、<code>?u=</code> に指定した CSV の URL や、検索・絞り込みに使った言葉も含まれることがあります。公開していない URL は指定しないでください。</p><p>手元のファイルを開いたときは、ファイルの中身も名前も送信しません。</p>')
      + block('似たツール', '<p>目的によっては、次のツールのほうが向いています（2026 年 12 月時点）。</p><ul><li><a href="https://lite.datasette.io/">Datasette Lite</a>: SQL で検索や集計をしたいとき。CSV の URL を指定して、ブラウザだけで使えます。</li><li><a href="https://docs.github.com/en/repositories/working-with-files/using-files/working-with-non-code-files">GitHub の CSV 表示</a>: GitHub に置いた小さな CSV を見るだけのとき。そのまま表で表示されます。</li><li><a href="https://github.com/mynl/CSV_Viewer">CSV_Viewer（mynl）</a>: このサイトと同じく、URL を指定して CSV を表で見るツールです。</li></ul><p>CSV Viewer は、登録なしで、表をリンクで共有したいときに向いています。</p>')
      + block('運営者', '<p>中村 覚（東京大学）</p>')
      + block('ソースコード', `<p>ソースコードは MIT ライセンスで <a href="${repo}">GitHub</a> に公開しています。不具合の報告や要望は <a href="${repo}/issues">Issues</a> にお寄せください。</p><p>CSV の読み取りに PapaParse、表の表示に DataTables を使っています。</p>`) },
    en: { title: 'About', lead: 'What CSV Viewer is for, how data is handled, and who runs it.', body:
      block('Overview', '<p>CSV Viewer shows CSV files published on the web as tables, without downloading them first. No sign-up is needed.</p>')
      + block('How data is handled', '<p>Your browser loads the CSV directly from its host. The contents are never sent to or stored on a server of this site.</p><p>This site uses Google Analytics to understand usage. The URL of the page you view is sent, which can include the CSV URL given in <code>?u=</code> and the words used to search or filter. Please do not use URLs that are not public.</p><p>When you open a file on your device, neither its contents nor its name is sent.</p>')
      + block('Similar tools', '<p>Depending on your purpose, one of these may suit you better (as of December 2026).</p><ul><li><a href="https://lite.datasette.io/">Datasette Lite</a>: for searching and aggregating with SQL. It opens a CSV from its URL and runs entirely in the browser.</li><li><a href="https://docs.github.com/en/repositories/working-with-files/using-files/working-with-non-code-files">CSV files on GitHub</a>: for simply viewing a small CSV that is already on GitHub, which shows it as a table.</li><li><a href="https://github.com/mynl/CSV_Viewer">CSV_Viewer (mynl)</a>: like this site, it shows a CSV from a URL as a table.</li></ul><p>CSV Viewer suits you when you want to share a table as a link, without signing up.</p>')
      + block('Operator', '<p>Satoru Nakamura (The University of Tokyo)</p>')
      + block('Source code', `<p>The source code is available on <a href="${repo}">GitHub</a> under the MIT License. Please report problems and requests in <a href="${repo}/issues">Issues</a>.</p><p>PapaParse reads the CSV, and DataTables displays the table.</p>`) },
  },
};
