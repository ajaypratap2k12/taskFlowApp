# Project Guidelines

## Architecture

- This workspace is a small vanilla frontend app with three files: `index.html` for structure, `style.css` for presentation, and `app.js` for all behavior and state.
- The app runs entirely in the browser. Task data is stored in `localStorage`; there is no backend, API layer, bundler, or framework.
- Keep markup IDs, class names, and JavaScript selectors synchronized. UI behavior depends on exact string matches between `index.html` and `app.js`.

## Code Style

- Match the existing style in `app.js`: ES5-style JavaScript with `var`, function declarations/function expressions, and straightforward DOM APIs.
- Prefer small, local edits over introducing frameworks, modules, classes, or build tooling.
- Keep the existing section-divider comments in `app.js` when adding new logic so the file stays navigable.
- Match the current CSS approach in `style.css`: use the existing custom properties in `:root`, preserve the current naming style, and avoid unrelated visual refactors.

## Build And Test

- There is no package-based setup in this repo. Do not assume `npm`, `vite`, or automated tests exist.
- For validation, use lightweight browser checks against `index.html` and verify task flows that touch rendering or `localStorage`.
- If a change requires a local server for browser testing, use a simple static server rather than adding project dependencies.

## Conventions

- Preserve browser-only persistence behavior: task mutations should keep `tasks`, `saveTasks()`, and `render()` in sync.
- Rendering is built with string templates and inline `onclick` handlers. Follow the existing pattern unless the task explicitly calls for restructuring event handling.
- Filtering, sorting, counts, and progress are tightly coupled in `app.js`; when changing one, check the related summary and counter updates.
- This project appears to be a workshop starter. Avoid removing instructional comments or changing the overall file layout unless the task requires it.