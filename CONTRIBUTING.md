# Contributing

Thanks for your interest in improving CSV Viewer. This document describes how to report issues and submit changes.

## Reporting Issues

Please open an issue at <https://github.com/nakamura196/csv_viewer/issues> and include:

- What you tried (URL of the CSV, browser, OS)
- What you expected to happen
- What actually happened (screenshots welcome)
- A minimal reproducible CSV when possible (or a public URL to one)

## Development

The site is plain HTML under `docs/`. The viewer itself is `docs/index.html`. The shared header and footer and the information pages (How to use, About, News) are written by `npm run build` from `scripts/content.mjs`; commit the output together with the source. To add a news item, add an entry at the top of `news` in that file.

```bash
git clone https://github.com/nakamura196/csv_viewer.git
cd csv_viewer
python -m http.server   # then open http://localhost:8000/docs/
```

The pages load the [LDAS Design System](https://github.com/nakamura196/ldas-design-system) `static.css` from a pinned jsDelivr URL.

Functional libraries (PapaParse, jQuery, DataTables) are loaded from CDN — no `node_modules` to install.

## Pull Requests

1. Fork the repository and create a topic branch off `main`.
2. Keep changes focused; one logical change per PR.
3. Test the change in a browser against at least one real CSV (the bundled samples on the page are fine).
4. Reference any related issue in the PR description.

## Sample Data

If you add or change a sample CSV link in `docs/index.html`, please also update the **Sample Data** table in [README.md](README.md) so source and license stay in sync. Prefer sources with a clear permissive license (CC0 / MIT / public domain). Avoid linking to CSVs hosted on personal infrastructure that may disappear.

## License

By contributing, you agree that your contributions will be licensed under the project's [MIT License](LICENSE).

## Tests

The site is served as-is from `docs/` by GitHub Pages at <https://csv.ldas.jp> (custom domain via `docs/CNAME`).
No dependencies are needed.

```
npm test          # public URL settings + every in-site reference resolves to a file in docs/
npm run test:live # after deploy: new host, assets, 404, and old github.io URLs redirect with path/query kept
```
