# Changelog

All notable changes to this library are documented here.
Versioning follows [SemVer](https://semver.org/):

- **Patch** (0.0.x) — bug fix, no markup change
- **Minor** (0.x.0) — new component or additive class
- **Major** (x.0.0) — breaking markup or class rename

---

## [1.5.1] — 2026-06-17

### Changed

- `lic-page.css` — `.zui-lic-head` bottom border now uses `--zui-border` (`#e2e8f0`)
  instead of `--zui-divider` (`#f1f5f9`). The divider token was nearly invisible on the
  `--zui-bg` page background; the slightly darker border token gives the section
  separator a visible (but still subtle) treatment.

### Synced from AST PRO (drift fixes)

- `js/zui-app.js` — carriers 3-dot menu now queries `.zui-menu__list` (was the legacy
  `.zui-set-carriers-menu__list`), and the CSV-import sub-tabs query
  `.zui-segmented__item` (was `.zui-set-csv-subtab`). Markup contracts already used the
  new class names; the JS was lagging.

## [1.0.0] — 2026-06-08 (AST PRO rebase)

Full rebase of the library against the AST PRO implementation. AST PRO is now
the single source of truth. The earlier 0.2.0 spec was authored before the
AST PRO migration completed; this release replaces it with components extracted
from the actual AST PRO contracts.

### BREAKING — class renames + DOM contract changes

| 0.2.0 (old) | 1.0.0 (new) | Notes |
|---|---|---|
| `.zui-pageheader` + `-left/-right/-brand/-title/-subtitle` | `.zui-header` + `__bar/__lead/__menu-toggle` + `.zui-brand` + `.zui-header-actions` + `.zui-header-action--with-label/--icon-only` | Full BEM rewrite |
| `.zui-tab` (single) | `.zui-tabs__item` + `.zui-tabs__badge` | BEM child of `.zui-tabs` |
| `.zui-settings-layout` | `.zui-tab-panel` + `.zui-layout` (+ `--full`) + `.zui-content` (+ `--full`) + `.zui-section` | Split into 4 primitives |
| `.zui-sidebar-item` | `.zui-sidebar__item` + `__icon/__label/__badge/__mobile-head/__close/__overlay` + `.zui-sidebar-open` state | Full BEM + mobile drawer |
| `.zui-help-card` | `.zui-quickhelp` + `__title/__text/__links/__link (+--muted)/__art/__paper (+--1/--2)/__sphere/__check` | Renamed + 10 BEM children |
| `.zui-section-header` slot pattern | `.zui-section-header__main/__icon/__text/__titlewrap/__title/__badge/__sub/__actions/__action` | Richer 9-slot structure |
| (split out) | `.zui-savebtn` + `.zui-savebtn-wrap` + `__label/__spinner` + `--inert` | Save button is now its own sub-component |
| `.zui-form-row/form-label/form-control` | `.zui-row` (+ `--inline/--port`) + `__head/__label/__desc/__hint/__control/__notice` | 6 slot children, inline + stacked variants |
| `.zui-multiselect` + `.zui-chip` | `.zui-ms` + `__native/__control/__chips/__chip/__chip-label/__chip-remove/__placeholder/__chevron/__dropdown/__option/__check` | Full custom widget with native `<select>` as save-of-truth |
| `.zui-toggle` (input + sibling label pseudo) | `<label class="zui-toggle">` wrapping `__input + __track + __thumb` spans | New DOM structure (no pseudo trickery) |
| `.zui-radio` (inline) + `.zui-radio-card` | `.zui-radio-cards` (container) + `.zui-radio-card` + `__input/__body/__label/__desc` | Card variant only; inline radio not in AST PRO |
| `.zui-select` (single class) | `.zui-select-wrap` + `.zui-select` + `.zui-select-chevron` | Wrapper + custom chevron |
| `.zui-file-upload` (+ `--dropzone`) | `.zui-upload` + `.zui-upload__btn` | Renamed; dropzone deferred |
| `.zui-btn` + `--primary/--outline/--ghost/--danger/--icon/--sm/--lg` | `.zui-btn-primary` / `.zui-btn-secondary` / `.zui-btn-ghost` / `.zui-btn-block` | Flat single-class variants (AST PRO convention) |
| `.zui-modal-backdrop/-content/-head/-body/-actions/-close` | `.zui-modal` + `__backdrop/__dialog/__head/__head-row/__head--edit/__title/__sub/__close/__body/__foot/__actions/__navbtn/__search/__search-icon/__loading` | Full BEM, 14 slots |
| `.zui-tooltip` with `data-zui-tip` attr | `.zui-tooltip` + explicit `__bubble/__arrow` elements | Rich DOM bubble |
| `.zui-license-status` (+ `--active/--inactive`) | `.zui-lic-card` (slotted) + `.zui-lic-active` + `.zui-lic-inactive` (each with full sub-element set) | Split into 3 state files |
| `.zui-docs-list` | `.zui-lic-help` + `__title/__list` | Renamed for License-page scope |
| `.zui-extension-card` | `.zui-lic-plugin` + 13 children | Rich slot pattern |

### Icon system

- **Removed:** Dashicons dependency (`<span class="dashicons">…</span>`)
- **Added:** `.zui-icon` SVG container — works with inline Lucide-style stroke SVGs emitted by a per-plugin PHP helper. Library ships the CSS contract; SVG path data lives in the consumer plugin.

### Tokens

- Renamed all `--ast-*` tokens to `--zui-*`
- Values **byte-identical** to AST PRO `ast-settings.css` lines 14-44
- Token set: 7 brand colors, 4 surfaces, 4 text colors, 3 chip tints, 3 radii, 3 shadows, 1 font

### Scope

- `.zui-scope` wrapper class (was already used; now the only scope name)
- All rules scoped under `.zui-scope` — does not leak into wp-admin

### Added components (8 new — AST PRO proved cross-plugin need)

- `field.css` — `.zui-field` + `__label/__input` (modal form field)
- `upload.css` — `.zui-upload` + `__btn` (file picker, simplified — no dropzone yet)
- `checkcard.css` — `.zui-checkcard` + `__box/__text` (selection card)
- `tipbox.css` — `.zui-tipbox` + `__head/__text` (inline info box)
- `tab-panel.css` — `.zui-tab-panel` (per-top-tab show/hide unit)
- `content.css` — `.zui-content` (+ `--full`) (main content column)
- `section.css` — `.zui-section` (per-section panel)
- `savebtn.css` — `.zui-savebtn` extracted from section-header
- `icon.css` — `.zui-icon` SVG container
- `quickhelp.css` — `.zui-quickhelp` (replaces help-card.css with richer slot structure)

### Added License page components (7 — fully cross-plugin shared)

- `lic-page.css` — root `.zui-lic` + head + telemetry + grid
- `lic-card.css` — slotted license card (composes `.zui-card`)
- `lic-active.css` — active state + deactivate row
- `lic-inactive.css` — inactive state + telemetry preferences
- `lic-help.css` — docs sidebar (replaces docs-list.css)
- `lic-eco.css` — ecosystem grid header + filters + search
- `lic-plugin.css` — plugin promo card (composes `.zui-card`; replaces extension-card.css)

### Removed (obsolete)

- `page-header.css` — replaced by `header.css`
- `settings-layout.css` — split into `layout.css` + `content.css` + `section.css` + `tab-panel.css`
- `help-card.css` — replaced by `quickhelp.css`
- `file-upload.css` — replaced by `upload.css`
- `license-status.css` — split into `lic-card.css` + `lic-active.css` + `lic-inactive.css`
- `docs-list.css` — replaced by `lic-help.css`
- `extension-card.css` — replaced by `lic-plugin.css`
- `tile.css` — dropped (composes with `.zui-card` + module class; no extra primitive needed)
- `zui-app.css` — temporary scaffold; all CSS now lives in proper component files

### Phase 2 deferred (on-disk, not imported yet — author when consumer ships)

- `badge.css` — standalone badge primitive (currently AST PRO uses parent-owned `__badge` slots)
- `card-grid.css` — responsive grid (AST PRO uses `.zui-lic-eco__grid` instead; promote when 2nd consumer needs it)
- `color-input.css` — color picker (OSM module-owned currently)
- `filter-bar.css` — filter toolbar (CEV + SMS planned)
- `list-row.css` — draggable row (ALP + CBR planned)
- `merge-tags.css` — `{token}` chips (RETURN + SMS planned)
- `note.css` — info/success/warning callout
- `pagination.css` — page nav
- `snackbar.css` — toast notifications
- `table.css` — data table (FD legacy DataTables)
- `textarea.css` — multi-line input (Bulk Paste module-owned)

These ship on demand when their target plugin migrates. The CSS contracts already
exist in this folder — uncomment the `@import` in `zui.css` when ready.

### Library is now compatible with AST PRO

Every selector, every value, every spacing token in this library matches AST PRO's
`assets/css/ast-settings.css` byte-for-byte (modulo scope wrapper + token name).
AST PRO can be rebuilt entirely from this library; ALP / CBR / CEV / SMS / RETURN
adopt by copying markup verbatim and changing only their plugin-specific config.

---

## [0.2.0] — Pre-rebase scaffold

First fully-authored library based on early specs. Superseded by 1.0.0 (above).
See `LIBRARY-AUDIT-vs-AST-PRO.md` for the divergence analysis that drove the 1.0.0
rebase.

### Added
- 33 component CSS files (all rewritten or replaced in 1.0.0)
- Foundation: `tokens.css`, `reset.css`, `zui.css` aggregator
- `js/zui.js` auto-init scanner

### Promoted Phase 2 → Phase 1 at 0.2.0
- `color-input` (used by AST PRO + ALP order status row)
- `file-upload` (used by AST PRO CSV + RETURN blocklist) — renamed to `upload` in 1.0.0
- `filter-bar` (used by SMS Logs + CEV Unverified Users)
