# Safety Atlas

[Research questions and map guide](docs/product-plan.md)

Open index.html directly or run `python3 -m http.server 8000` from this folder.
The site uses relative paths and needs no build step. Publish the whole tree
to GitHub Pages, including css/, js/ and data/. Keep the Google verification file.

## Daily brief

Edit data/brief.js. Keep entries newest first. Use the original publication date,
a direct HTTPS source URL, a short factual note and an optional reading question
in `why`. When directly relevant, set `question` to an ID from data/questions.js.
Leave it out for unrelated stories. Match org and field IDs in data/directory.js. Preserve URLs because
Saved and Read use them as keys in browser storage. Set checked to the last
successful source review date, even if there were no new stories.

Run `node tests/brief.cjs` and review the diff before publishing. The daily
Codex review runs separately on the maintainer's device. It edits the local
brief only. Cloning the repository does not install that schedule. There are
no model credentials or live model calls in the browser.

## Site layout

- index.html contains the page structure and loads classic scripts in order.
- data/directory.js holds fields, profiles and selected reading.
- data/questions.js and js/questions.js connect research questions to sources and profiles.
- data/images.js holds embedded image assets and their sources.
- js/map.js and css/map.css handle map layout, interaction and shared styles.
- js/desk.js and css/desk.css handle navigation, search, reading and bookmarks.

Run `node tests/navigation.cjs` with Playwright and Google Chrome installed
to check both tabs, saved items and map deep links at desktop and mobile widths.
