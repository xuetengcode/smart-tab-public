# Tab Organizer

A Chrome extension (Manifest V3) that helps you find and manage tabs when you have a lot of them open. Runs entirely in a side panel — no external network calls, no accounts, no cloud.

## Features

- **Instant search** across every open tab's title and URL.
- **Auto-grouping** by domain and keyword, with manual rename, merge, and pin overrides. Pins and renames persist across regrouping and browser restarts.
- **Graph mode** — an alternate view showing tabs connected by how they were actually opened (following a link that opens a new tab creates a parent → child edge). Closing a tab in the middle of a chain reparents its children to the grandparent rather than orphaning them. Sort by most-recently-active or by open order. Cross-window edges aren't possible — Chrome only exposes an opener relationship for same-window tab creation.
- **Optional native sync** — mirror groups into Chrome's own colored tab groups.
- **Light/dark theme** — follows your OS/Chrome theme automatically, or override it manually (System / Light / Dark) in Settings.
- **Keyboard shortcut** — `Ctrl+Shift+Y` (`Cmd+Shift+Y` on Mac) opens the side panel.

## Tech Stack

React 18, TypeScript 5, Vite 5, Vitest + React Testing Library. No external dependencies beyond React — styling is plain CSS with custom properties, no CSS-in-JS or utility framework.

## Development

```bash
npm install
npm run build       # production build -> dist/
npm run dev          # build in watch mode
npm test              # run the test suite (Vitest)
npm run typecheck   # tsc --noEmit
```

### Loading the extension in Chrome

1. `npm run build`
2. Go to `chrome://extensions`, enable **Developer mode**
3. Click **Load unpacked**, select the `dist/` folder
4. Click the toolbar icon (or press the keyboard shortcut) to open the side panel

After making changes, `npm run build` again and click the reload icon on the extension's card in `chrome://extensions`.

## Architecture

```
src/
├── background/index.ts   # service worker: tab lifecycle events, grouping, opener-chain tracking
├── lib/
│   ├── grouping.ts        # pure: tabs -> domain/keyword groups
│   ├── tabGraph.ts        # pure: tabs + opener pointers -> session trees (Graph mode)
│   ├── storage.ts          # chrome.storage read/write helpers
│   └── nativeSync.ts       # optional sync to Chrome's native tab groups
├── sidepanel/               # React app (side panel UI)
│   ├── App.tsx
│   ├── components/
│   └── hooks/useStorage.ts # subscribes to chrome.storage.onChanged
└── types.ts                  # shared types
```

**Data flow:** the background service worker listens for tab events, recomputes groups/session-trees, and writes the result to `chrome.storage.session` (ephemeral — cleared on browser restart). The side panel reads that state reactively via `chrome.storage.onChanged` and never computes groups/trees itself. Manual overrides (rename, merge, pin) and settings (including theme) persist in `chrome.storage.sync`.

## Testing

Unit tests cover the two pure engines (`grouping.ts`, `tabGraph.ts`) and every UI component with React Testing Library, querying by role/label/text rather than implementation details. Run `npm test` for the full suite. There's no automated end-to-end test — the side panel is loaded unpacked and verified manually against a checklist for each feature (grouping, search, rename/merge/pin, theme, Graph mode chain-building and reparenting).

## Known Limitations

- Manual overrides (pins, renames, opener-chain relationships) aren't garbage-collected when their tabs close permanently or a domain disappears — a stale entry can reappear if the same tab id or group id recurs later in the session.
- Native tab-group sync is additive only; it doesn't reconcile groups that were closed or reorganized natively in Chrome.
- Graph mode reflects live tabs only — closing every tab in a chain discards that part of the graph. A persistent, closed-tab-inclusive research history is a possible future direction, not implemented.
- Placeholder icons ship in `public/icons/` — replace before submitting to the Chrome Web Store.
