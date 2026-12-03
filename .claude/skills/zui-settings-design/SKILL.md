---
name: zui-settings-design
description: Design, build, migrate or review any wp-admin settings/admin page for a Zorem WooCommerce plugin (AST PRO, ALP, CBR, CEV, Returns, SMS) using the Zorem Settings UI (ZUI) library.
---

# Designing Zorem plugin admin UIs with ZUI

Every Zorem plugin settings page is built from the shared library `zorem-settings-ui` (repo: github.com/gaurav-zorem/zorem-settings-ui). It is **not a WordPress plugin** — it is a folder copied into each consumer at `<plugin>/assets/zui/` by `sync.sh` / `sync.ps1`. Consumer plugins write HTML with `zui-*` classes; the library owns CSS, tokens, icons and auto-wired JS.

ZUI is **structural-first**: a component is a full BEM hierarchy, not a class. Adding only the outer class renders nothing useful.

## Step 0 — Mandatory reading (do not skip)

Before writing, editing, proposing or reviewing any ZUI markup:

1. Read `ALL-ZUI-IMPLEMENTATION-GUIDE.md` — at least §1–3 and the section for every component you will touch.
2. Read `ZUI-COMPONENTS-PREVIEW.html` — find the preview block for every component you will touch and copy that snippet. The guide's own "STRICT RULE" makes this mandatory.
3. Open the component's CSS file in `css/components/` — the docblock at the top is the contract.
4. Tell the user in one line that you consulted the guide and the preview, then start.

**Source-of-truth order when files disagree:** component CSS file → `ZUI-COMPONENTS-PREVIEW.html` → `ALL-ZUI-IMPLEMENTATION-GUIDE.md` → `CHANGELOG.md`. **`README.md` is stale** (it shows an old naming scheme: `.zui-pageheader`, `.zui-btn--primary`, `.zui-sidebar-item`) — never copy markup from it.

Known traps:
- Modal panel is `.zui-modal__dialog` (CSS) — not `__panel` as one guide section shows.
- Buttons have **five** variants (`primary / secondary / ghost / soft / danger`) even though the checklist mentions three.
- Some documented components have no CSS on disk (e.g. slideout). If `css/components/<name>.css` doesn't exist, the component isn't available — say so instead of inventing it.
- **Phase 2** components exist on disk but are commented out in `css/zui.css`: `badge, card-grid, color-input, filter-bar, list-row, merge-tags, note, pagination, table, textarea`. Using one means uncommenting its `@import` in the library (bump VERSION, CHANGELOG, re-sync) — flag this, don't silently use unstyled classes.

## Step 1 — Integration

```php
add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( ! my_plugin_is_admin_page( $hook ) ) return;
    $url = plugins_url( 'assets/zui/', MY_PLUGIN_FILE );
    $dir = plugin_dir_path( MY_PLUGIN_FILE ) . 'assets/zui/';
    $ver = is_readable( $dir . 'VERSION' ) ? trim( file_get_contents( $dir . 'VERSION' ) ) : '0.0.0';
    wp_enqueue_style(  'zui', $url . 'css/zui.css', array(), $ver );
    wp_enqueue_script( 'zui', $url . 'js/zui.js',   array(), $ver, true );
    wp_enqueue_style(  'my-plugin-admin', plugins_url( 'assets/css/admin.css', MY_PLUGIN_FILE ), array( 'zui' ), MY_VER );
} );
```

- One root wrapper per page: `<div class="my-plugin-app zui-scope">`. Never on `<body>`, never around a React root.
- `zui.css` must load before plugin CSS (`array( 'zui' )` dep on every plugin style).
- Icons: `require_once` `assets/zui/icons.php` and use `\Zorem\UI\icon( 'name' )` (Lucide set: settings, sliders, bell, book-open, search, plus, more-vertical, edit, refresh-cw, upload, download, check-circle, alert-circle, info, help-circle, lock, truck, package, store, mail, phone, shield-check, zap, …). Unknown keys fall back to `sliders`. Don't ship a per-plugin icon set.
- Header brand: `\Zorem\UI\get_plugin_brand( plugin_basename( $file ) )` from `brand.php`, with a hardcoded fallback when it returns `null`. License ecosystem grid: `\Zorem\UI\get_ecosystem_plugins( plugin_basename( $file ) )` from `eco-plugins.php`. Register new plugins in those registries, not in the consumer. Since 1.9.2 these live in the `Zorem\UI` namespace (no `zui_*` globals).

## Step 2 — The page skeleton

Every Zorem settings page has the same shape:

```
div.zui-scope
└── header.zui-header
│     ├── .zui-header__bar
│     │     ├── .zui-header__lead → menu-toggle + .zui-brand (emblem+dot, name, badge, tagline)
│     │     └── .zui-header-actions → .zui-header-action(--with-label | --icon-only)
│     └── nav.zui-tabs → a.zui-tabs__item[.is-active][aria-current=page][data-zui-tab] (+ __badge)
└── .zui-tab-panel[data-zui-tab-panel] (one per tab, inactive ones [hidden])
      └── .zui-layout            (or .zui-layout--full + .zui-content--full when no sidebar)
            ├── .zui-sidebar__overlay
            ├── aside.zui-sidebar → mobile-head, nav.zui-sidebar__nav → .zui-sidebar__item[data-zui-section] (icon+label+badge), .zui-quickhelp
            └── main.zui-content → form
                  └── section.zui-section[data-zui-section-panel] (inactive ones [hidden])
                        ├── .zui-section-header → __main(__icon, __text(__titlewrap(h2.__title, __badge), __sub)) + __actions(__action, .zui-savebtn-wrap > .zui-savebtn)
                        └── .zui-card (one per group) → .zui-row / .zui-row--inline (direct children)
```

Page archetypes:

| Need | Build |
|---|---|
| Multi-section settings | Skeleton above, sidebar + sections |
| Single-screen tab (logs, import, integrations) | `.zui-layout--full` + `.zui-content--full`, cards inside |
| License & extensions tab | Full `.zui-lic` template: `.zui-lic-head` → grid (`.zui-lic-card` with `.zui-lic-active` / `.zui-lic-inactive`, telemetry card with `.zui-lic-savebtn`) + `.zui-lic-help` → `.zui-lic-eco` grid of `.zui-card.zui-lic-plugin` from the eco registry |
| Free plugin teasing PRO section | `.zui-lock-section` banner above disabled fields; `.zui-pro-feature` pill+lock beside individual gated settings; `zui-upsell` panel for bigger pitches |
| Interrupting confirm / focused task | `.zui-modal` (`__backdrop` + `__dialog` → `__head` / `__body` / `__foot`), fields inside use `.zui-field` |
| Opt-in / consent | Consent modal pattern in the guide (`.zui-modal__optin`) |

## Step 3 — Component picker

- **Grouping**: `.zui-card` (slotted `__head / __body / __foot` when a card needs its own title + footer); empty state = `.zui-card.zui-placeholder`. Collapsible groups → `zui-accordion`.
- **Every setting** = `.zui-row` inside a `.zui-card` (padding only applies there). Toggles/checkboxes → `.zui-row--inline`; text, select, textarea, radio, multi-select → stacked default. Label `__label` (+ `.zui-tooltip`), `__desc`, control in `__control`, help in `__hint`, inline status in `__notice`.
- **On/off** → `label.zui-toggle` (hidden `0` input + `.zui-toggle__input` + `__track > __thumb`).
- **Single checkbox** → `label.zui-checkbox` (hidden 0 + `__input` + `__box` + text). **Several yes/no sub-options under one row** → `.zui-checkgrid > label.zui-checkitem`. **Independent opt-in cards** → `.zui-checkcard`.
- **Text** → `input.zui-input` (any text type). **Multi-line** → `.zui-textarea` (+`--code`) — Phase 2.
- **Pick one, short list** → `.zui-select-wrap > select.zui-select + .zui-select-chevron`. **Pick one, big options with descriptions** → `.zui-radio-cards > label.zui-radio-card`. **Pick many** → `.zui-ms[data-zui-multiselect]` with hidden native `select[multiple].zui-ms__native` as source of truth.
- **In-card view switch** (Manual / Automation, Settings / Logs) → `.zui-segmented`. Page-level navigation → `.zui-tabs`. Never swap them.
- **Dates** → `.zui-calendar` (inline) or `.zui-datepicker` + `.zui-calendar--popover`.
- **Colour** → `.zui-color-input` (Phase 2). **File** → `.zui-upload[data-zui-dropzone]`. **Template tokens** → `.zui-merge-tags` (Phase 2).
- **Buttons**: section save = `.zui-savebtn` inside `.zui-section-header__actions` (keep `.woocommerce-save-button` if WC AJAX save is used). Everything else = exactly one of `.zui-btn-primary` (main action), `.zui-btn-secondary` (Test connection), `.zui-btn-ghost` (Cancel), `.zui-btn-soft` (Apply / Export / Send test), `.zui-btn-danger` (Deactivate / Turn off); `+ .zui-btn-block` for full width.
- **Overflow actions**: row/card-level → `.zui-actions` kebab; toolbar/header menus with icons → `.zui-menu`.
- **Help text**: per-field `.zui-tooltip` (tabindex=0, role=img, aria-label, svg + `__bubble` + `__arrow`); contextual tip in a panel → `.zui-tipbox`; sidebar help → `.zui-quickhelp`.
- **Feedback**: "Saved" → `ZUI.snackbar(msg, { type })` (never hand-write snackbar markup); error/warning the user must read → `.zui-notice`; plugin announcement in wp-admin → `.zui-pnotice` (uses brand icon; works outside `.zui-scope`). Loading a panel → `.zui-loader-overlay` + `aria-busy="true"` on the parent.
- **Data screens**: `.zui-table` (wrap in `.zui-table-scroll`, `th.zui-sortable[data-zui-sort]`), `.zui-filter-bar[data-zui-filter-form]`, `.zui-pagination`, `.zui-badge` / `.zui-status-dot`, `.zui-list-row` for draggable lists — **all Phase 2**, enable first.

## Step 4 — JS: let the library do it

`js/zui.js` auto-wires (no plugin handlers needed):
- `data-zui-tab` / `data-zui-tab-panel` → tab swap, emits `zui:tabswapped` `{tab}` on `document`.
- `data-zui-section` / `data-zui-section-panel` → sidebar section swap.
- `data-zui-drawer-toggle` → mobile sidebar drawer (<1100px); `data-zui-sidebar-tabs="a,b"` hides chrome on other tabs (call `ZUI.syncSidebarToggles(tab)` if your tab swap uses its own event).
- `data-zui-modal-toggle="id"` / `data-zui-modal-close` (no value) → open/close, Esc, scroll lock; events `zui:modalopen` / `zui:modalclose`. Programmatic: `ZUI.modal.open(id)`.
- `data-zui-dropzone`, `data-zui-filter-form` (250 ms debounced submit), `data-zui-sort` (emits `zui:sort` `{column, dir}` — plugin re-queries), `.zui-actions` kebab, `data-zui-multiselect`.
- After AJAX-inserting markup: `ZUI.scan(root)`.

Plugin-specific behaviour goes in the plugin's own JS, never in `zui.js` / `zui-app.js`.

## Step 5 — Design rules

1. **Canonical DOM only.** Exact element types (`header`, `nav`, `aside`, `main`, `section`, `h2` title), every required `__element`, no invented classes, no simplified variants.
2. **Preserve functionality verbatim** when migrating: `id`, `name`, `value`, hidden inputs, nonces, AJAX actions, option keys, URLs, `data-*`. Legacy JS hook classes stay as co-classes next to the ZUI class (`class="my-plugin-save woocommerce-save-button zui-savebtn"`).
3. **Theme with tokens** on `.my-plugin-app.zui-scope` (`--zui-primary`, `--zui-brand-emblem-bg`, …). No `!important` overrides of library visuals.
4. **Plugin CSS = deltas only**, hung on a module co-class (`.my-plugin-carrier-card.zui-card`). If a primitive is missing or needs a variant, add it to the library (Phase rule: used by 2+ plugins → Phase 1), bump `VERSION`, update `CHANGELOG.md`, run sync — don't fork it inside the plugin.
5. **Hierarchy**: one `.zui-savebtn` per section header, one primary button per region; secondary/soft/ghost for the rest; danger only for destructive.
6. **i18n**: library strings are raw English. Translate in the consumer with literal `__()` calls (map registry strings via a lookup array; never `__( $var )`).
7. **Escaping**: `esc_html` / `esc_attr` / `esc_url` on all dynamic output; `\Zorem\UI\icon()` output is trusted.

## Step 6 — Migrating an existing page

Order (one commit each): foundation (enqueue + `zui-scope`) → header + tabs + layout → per tab → per card / row → per control → buttons → modals → license tab → verification. Per component: read CSS docblock → read preview snippet → build canonical DOM → move ids/names/nonces/hooks in → verify look → click every interaction and save every form.

## Deliverable format

When asked for a page or tab, return:
1. Line confirming guide + preview consulted, plus archetype chosen.
2. The PHP view (full canonical markup, escaped, translatable).
3. Enqueue / `require_once` snippet if not already present.
4. Plugin CSS deltas only (often none).
5. Plugin JS only for behaviour the library doesn't wire.
6. Any library change needed (Phase 2 enable, new primitive, registry entry) called out separately.

## Pre-flight checklist

- [ ] Guide + preview + component CSS read for every component used
- [ ] Single `zui-scope` root (not body, not React root); `zui.css` before plugin CSS
- [ ] `header.zui-header` with full bar/lead/brand/actions; tabs nested inside; active tab has `.is-active` + `aria-current="page"`
- [ ] `main.zui-content`, `aside.zui-sidebar`, `section.zui-section`; `--full` pair when no sidebar
- [ ] Section header has all levels; title is `h2`; save button in `__actions` with `__label` + `__spinner`
- [ ] Every `.zui-row` is a direct child of a `.zui-card`; inline modifier on toggle/checkbox rows
- [ ] Toggles/checkboxes include the hidden `0` input; selects use wrap + chevron; multi-select keeps native select
- [ ] Buttons carry exactly one variant class; modal close triggers carry `data-zui-modal-close`; visibility via `hidden`
- [ ] No Phase 2 component used without enabling it; no component used whose CSS file doesn't exist
- [ ] All ids, names, values, nonces, AJAX actions, option keys, URLs, data-attrs and JS hook classes preserved
- [ ] No README-era class names (`zui-pageheader`, `zui-btn--*`, `zui-sidebar-item`)
- [ ] No console errors, no 404s on `assets/zui/`, Inter + JetBrains Mono load
