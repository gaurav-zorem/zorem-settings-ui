# Zorem UI (`zui`)

Shared admin design library for the **zorem WordPress plugin family** —
CSS + vanilla JS, Bootstrap-style: each plugin writes HTML with the
documented `zui-*` classes and the library carries the styles + behaviour.

Single source of truth lives at `D:\zorem project\zorem-ui\`. Each plugin
embeds a copy at `<plugin>/assets/zui/` via a sync script.

---

## Why

Six zorem plugins were drifting visually — every plugin carried its own
admin CSS, so a tweak in one didn't reach the others. This library
centralises the **design tokens**, **layout shell**, and **44
component primitives** so the entire family stays in sync.

Consumers:
- **ALP** — Advanced Local Pickup
- **AST PRO** — Advanced Shipment Tracking Pro
- **CBR** — Country Based Restrictions
- **CEV** — Customer Email Verification
- **RETURN** — Returns & Exchanges
- **SMS** — SMS Notifications for WooCommerce

---

## Design language

Everything from the 73 mockups across the 6 plugins reduces to one
visual system:

- **Primary blue** `#3b64d3` (accent `#2563eb`)
- **Semantic status colours** — green=success, blue=info/processing,
  amber=pending, red=danger, grey=disabled
- **Rounded surfaces** — 8 px cards, 999 px pills, 6 px form controls
- **Page background** `#f5f7fb`, surfaces `#fff`, hairline border `#e0e0e0`
- **Type scale** — 13–14 px body, 16–24 px titles, semibold for emphasis
- **Spacing scale** — `xs/sm/md/lg/xl` = `5/10/15/20/25 px`
- **Iconography** — WP Dashicons (primary) + brand SVGs

All of this lives as CSS custom properties in `css/tokens.css`. Themes
override per-plugin by writing more specific scopes:

```css
.my-plugin-page.zui-scope {
    --zui-accent: #2563eb;
}
```

---

## Architecture

This is **not a WordPress plugin** — it is a folder of files. Each
consumer plugin embeds a mirror copy and enqueues its own assets. No
runtime dependency between plugins, no separate install step, no
deactivation risk.

```
D:\zorem project\zorem-ui\          ← source of truth (this folder)
├── VERSION                          "1.0.0" — bumped per release
├── README.md                        this file
├── CHANGELOG.md
├── sync.sh / sync.ps1               copies whole library into all 6 plugins
│
├── css/
│   ├── tokens.css                   design tokens (CSS variables)
│   ├── reset.css                    scoped reset under .zui-scope
│   ├── zui.css                      aggregator (@imports tokens + reset + all components)
│   └── components/
│       │  (Layout — 5)
│       ├── page-header.css          plugin header band
│       ├── tabs.css                 top tabs + sub-tabs + segmented variant
│       ├── settings-layout.css      sidebar + content shell
│       ├── sidebar.css              vertical nav with active state
│       ├── help-card.css            sidebar Quick Help block
│       │
│       │  (Cards / Sections — 4)
│       ├── card.css                 generic white card + marketing variant
│       ├── section-header.css       icon block + title + right action
│       ├── note.css                 info / success / warning callouts
│       ├── stat-card.css            KPI card with accent + big number
│       │
│       │  (Form primitives — 10)
│       ├── form-row.css             label + control + hint pattern
│       ├── input.css                text / password / number / date / search
│       ├── textarea.css             multi-line
│       ├── select.css               native single-select
│       ├── multiselect.css          chip-input multi-select
│       ├── toggle.css               pure-CSS switch
│       ├── checkbox.css             custom-styled native checkbox
│       ├── radio.css                inline radios + radio-card variant
│       ├── color-input.css          color dot + hex text
│       ├── file-upload.css          choose-file split + dropzone variant
│       │
│       │  (Buttons — 1 file, many variants)
│       ├── button.css               .zui-btn + --primary / --outline / --ghost / --danger / --icon
│       │
│       │  (Data display — 6)
│       ├── table.css                data table with sortable / selectable
│       ├── card-grid.css            3/4/5-col responsive grid
│       ├── tile.css                 carrier / integration tile (in card-grid)
│       ├── list-row.css             draggable row with toggle + actions
│       ├── pagination.css           pills + chevron variants
│       ├── avatar.css               letter-in-circle
│       │
│       │  (Status — 1)
│       ├── badge.css                semantic pills + dot variant
│       │
│       │  (Overlays — 4)
│       ├── modal.css                centered modal + large + compact
│       ├── slideout.css             right-side drawer
│       ├── tooltip.css              ? icon trigger
│       ├── snackbar.css             top-right toast
│       │
│       │  (Specialized — 8)
│       ├── stepper.css              horizontal 1-2-3 progress stepper
│       ├── numbered-steps.css       vertical instruction list
│       ├── progress.css             horizontal filled bar
│       ├── filter-bar.css           selects + search toolbar
│       ├── bulk-bar.css             bulk action + apply + export
│       ├── merge-tags.css           mono-font {token} chips
│       ├── wysiwyg.css              Visual/Code editor + HTML preview
│       └── charts.css               line / bar / rank-list
│       │
│       │  (License tab — 3, shared across all 6 plugins)
│       ├── license-status.css      license card (active / inactive / expiring)
│       ├── docs-list.css            help & documentation link rows
│       └── extension-card.css       plugin promo card (used in card-grid)
│
├── js/
│   └── zui.js                       single bundle, no jQuery, auto-init via data-zui-*
│
└── images/                          shared brand / illustrations
    ├── quick-help-illust.svg
    └── empty-state-default.svg
```

**Phase 1 source files (built now): 37**
33 component CSS + tokens + reset + aggregator + 1 JS

**Phase 2 components (deferred — single-plugin features): 9**
`slideout · stepper · numbered-steps · progress · bulk-bar · stat-card · charts · avatar · wysiwyg`
Each is currently used by exactly **one** plugin — author when that plugin's tab gets styled.

Phase split rule: any component used by **2+ plugins** is Phase 1; **1 plugin only** is Phase 2.
(Updated 2026-06-05: `color-input`, `file-upload`, `filter-bar` promoted from Phase 2 → Phase 1 since each is shared by 2 plugins.)

---

## Naming convention

Every class is prefixed `zui-`. Every styled element lives inside a
`.zui-scope` wrapper so nothing leaks into the rest of `wp-admin`.

| Pattern | Example | Notes |
|---|---|---|
| Component root | `.zui-card`, `.zui-btn`, `.zui-table` | one root per component |
| Sub-element | `.zui-card-header`, `.zui-btn-icon` | hyphen-joined |
| Variant modifier | `.zui-btn--primary`, `.zui-modal--lg` | double hyphen |
| State | `.is-active`, `.is-selected`, `.is-invalid` | `is-*` prefix |
| Behaviour hook | `data-zui-modal-toggle="login"` | `data-zui-*` |

---

## Consumer integration (per plugin)

### 1. Embed the library

Run the sync script from the library root:

```
cd "D:\zorem project\zorem-ui"
./sync.sh                   # or .\sync.ps1 on PowerShell
```

This copies the entire library into each plugin's `assets/zui/`.

### 2. Enqueue on your admin pages

```php
// includes/zui-loader.php
add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( ! is_my_plugin_admin_page( $hook ) ) {
        return;
    }

    $url = plugins_url( 'assets/zui/', AST_PRO_FILE );
    $dir = plugin_dir_path( AST_PRO_FILE ) . 'assets/zui/';
    $ver = is_readable( $dir . 'VERSION' )
        ? trim( file_get_contents( $dir . 'VERSION' ) )
        : '0.0.0';

    wp_enqueue_style ( 'zui', $url . 'css/zui.css', array(), $ver );
    wp_enqueue_script( 'zui', $url . 'js/zui.js',   array(), $ver, true );

    // Plugin-specific assets continue to enqueue as normal.
    wp_enqueue_style ( 'my-plugin', plugins_url( 'assets/css/my-plugin.css', MY_PLUGIN_FILE ), array( 'zui' ) );
} );
```

The VERSION file gives automatic cache-busting on every library release.

### 3. Wrap your admin UI in `.zui-scope`

```html
<div class="wrap zui-scope">
    <!-- everything inside renders with zui styling -->
    <!-- everything outside is unaffected -->
</div>
```

Nothing outside `.zui-scope` is touched — styles do not leak into the
rest of wp-admin.

---

## Page skeleton (every plugin uses this)

```html
<div class="wrap zui-scope">

    <header class="zui-pageheader">
        <div class="zui-pageheader-left">
            <div class="zui-pageheader-brand"><span class="dashicons dashicons-cart"></span></div>
            <div class="zui-pageheader-title">
                AST <span class="zui-badge zui-badge--accent">PRO</span>
                <span class="zui-pageheader-subtitle">Fulfillment Manager</span>
            </div>
        </div>
        <div class="zui-pageheader-right">
            <a class="zui-btn zui-btn--outline" href="https://docs.zorem.com/...">
                <span class="dashicons dashicons-book"></span> Docs Portal
            </a>
            <button class="zui-btn zui-btn--icon" aria-label="Notifications">
                <span class="dashicons dashicons-bell"></span>
            </button>
        </div>
    </header>

    <nav class="zui-tabs">
        <a class="zui-tab is-active" href="?tab=settings">Settings</a>
        <a class="zui-tab" href="?tab=shipping-carriers">Shipping Carriers</a>
        <a class="zui-tab" href="?tab=integrations">Integrations</a>
        <a class="zui-tab" href="?tab=unfulfilled-orders">
            Unfulfilled Orders <span class="zui-badge zui-badge--count">13</span>
        </a>
        <a class="zui-tab" href="?tab=license">License</a>
    </nav>

    <div class="zui-settings-layout">

        <aside class="zui-sidebar">
            <a class="zui-sidebar-item is-active" href="#general"><span class="dashicons dashicons-admin-settings"></span> General Settings</a>
            <a class="zui-sidebar-item" href="#statuses"><span class="dashicons dashicons-bell"></span> Order Statuses <span class="zui-badge">v4.9.2</span></a>
            <a class="zui-sidebar-item" href="#api"><span class="dashicons dashicons-database"></span> Shipment Tracking API</a>

            <div class="zui-help-card">
                <h4>Quick Help</h4>
                <p>Learn how to configure AST Pro for best results.</p>
                <a href="https://docs.zorem.com/" class="zui-link">View Documentation →</a>
                <a href="https://zorem.com/support" class="zui-link">Get Support →</a>
            </div>
        </aside>

        <main class="zui-settings-content">
            <div class="zui-card">
                <div class="zui-section-header">
                    <div class="zui-section-icon"><span class="dashicons dashicons-admin-settings"></span></div>
                    <div>
                        <h2>General Options</h2>
                        <p>Configure shipment tracking milestones, template variables, and client lookup portals.</p>
                    </div>
                    <button class="zui-btn zui-btn--primary"><span class="dashicons dashicons-saved"></span> Save Changes</button>
                </div>
            </div>

            <div class="zui-card">
                <div class="zui-form-row">
                    <div class="zui-form-label">
                        <strong>Fulfillment Order Statuses</strong>
                        <span class="zui-tooltip"><span class="dashicons dashicons-editor-help"></span></span>
                        <p>This option allows you to choose which order status order you would like to display in the fulfillment dashboard.</p>
                    </div>
                    <div class="zui-form-control">
                        <select class="zui-multiselect" multiple>
                            <option selected>Processing</option>
                            <option selected>Completed</option>
                        </select>
                    </div>
                </div>

                <div class="zui-form-row">
                    <div class="zui-form-label"><strong>Enable multiple tracking numbers per order item</strong></div>
                    <div class="zui-form-control"><input type="checkbox" class="zui-toggle"></div>
                </div>
            </div>
        </main>

    </div>
</div>
```

---

## Component catalogue (44)

> Markup is documented per component. Library JS auto-wires anything
> with `data-zui-*` attributes; pure layout components have no JS.

### Layout (5)

#### `zui-pageheader`
```html
<header class="zui-pageheader">
    <div class="zui-pageheader-left">
        <div class="zui-pageheader-brand"><span class="dashicons dashicons-cart"></span></div>
        <div class="zui-pageheader-title">PLUGIN NAME <span class="zui-badge">PRO</span></div>
    </div>
    <div class="zui-pageheader-right">…</div>
</header>
```

#### `zui-tabs` (3 variants: default / sub-tabs / segmented)
```html
<nav class="zui-tabs"> <a class="zui-tab is-active">…</a> </nav>
<nav class="zui-tabs zui-tabs--sub"> <a class="zui-tab is-active">Customer</a> <a class="zui-tab">Admin</a> </nav>
<nav class="zui-tabs zui-tabs--segmented"> <button class="zui-tab is-active">Manual</button> <button class="zui-tab">SFTP/FTP</button> </nav>
```

#### `zui-settings-layout`
```html
<div class="zui-settings-layout">
    <aside class="zui-sidebar">…</aside>
    <main class="zui-settings-content">…</main>
</div>
```

#### `zui-sidebar`
```html
<aside class="zui-sidebar">
    <a class="zui-sidebar-item is-active"><span class="dashicons dashicons-admin-settings"></span> General Settings</a>
    <a class="zui-sidebar-item">… <span class="zui-badge">v4.9.2</span></a>
</aside>
```

#### `zui-help-card`
```html
<div class="zui-help-card">
    <h4>Quick Help</h4>
    <p>Learn how to configure AST Pro for best results.</p>
    <a class="zui-link">View Documentation →</a>
</div>
```

### Cards / Sections (4)

#### `zui-card` (+ `--marketing` variant)
```html
<div class="zui-card">…</div>
<div class="zui-card zui-card--marketing">…</div>   <!-- dark gradient hero card -->
```

#### `zui-section-header`
```html
<div class="zui-section-header">
    <div class="zui-section-icon"><span class="dashicons dashicons-admin-settings"></span></div>
    <div><h2>Title</h2><p>Descriptor</p></div>
    <button class="zui-btn zui-btn--primary">Save Changes</button>
</div>
```

#### `zui-note` (`--info` / `--success` / `--warning` / `--danger`)
```html
<div class="zui-note zui-note--info">
    <span class="dashicons dashicons-info"></span>
    <p>Body text…</p>
</div>
```

#### `zui-stat-card`
```html
<div class="zui-stat-card zui-stat-card--success">
    <span class="zui-stat-label">VERIFIED</span>
    <span class="zui-stat-value">2</span>
    <span class="zui-stat-delta zui-stat-delta--up">▲ +100% vs previous period</span>
</div>
```

### Form primitives (10)

#### `zui-form-row`
```html
<div class="zui-form-row">
    <div class="zui-form-label">
        <strong>Label</strong>
        <span class="zui-tooltip" data-zui-tip="Helper text">?</span>
        <p>Optional descriptor.</p>
    </div>
    <div class="zui-form-control">…input…</div>
</div>
```

#### `zui-input` (text / password / number / date / search)
```html
<input class="zui-input" type="text">
<input class="zui-input" type="search">
<div class="zui-search-field">
    <span class="dashicons dashicons-search"></span>
    <input type="search" placeholder="Search…">
</div>
```

#### `zui-textarea`
```html
<textarea class="zui-textarea" rows="4"></textarea>
```

#### `zui-select`
```html
<select class="zui-select"><option>…</option></select>
```

#### `zui-multiselect` (chip input)
```html
<div class="zui-multiselect">
    <span class="zui-chip">Processing <button>×</button></span>
    <span class="zui-chip">Completed <button>×</button></span>
    <input type="text" placeholder="Add…">
</div>
```

#### `zui-toggle`
```html
<input type="checkbox" class="zui-toggle" id="enable-foo">
<label for="enable-foo"></label>
```

#### `zui-checkbox`
```html
<label class="zui-checkbox"><input type="checkbox"> <span>Label</span></label>
```

#### `zui-radio` + `zui-radio-card`
```html
<label class="zui-radio"><input type="radio" name="x"> <span>Inline radio</span></label>

<label class="zui-radio-card is-selected">
    <input type="radio" name="y">
    <strong>Send all tracking details (Default)</strong>
    <p>Description</p>
</label>
```

#### `zui-color-input`
```html
<div class="zui-color-input">
    <span class="zui-color-dot" style="--zui-c: #1E73BE"></span>
    <input type="text" class="zui-input" value="#1E73BE">
</div>
```

#### `zui-file-upload` (+ `--dropzone` variant)
```html
<div class="zui-file-upload">
    <label class="zui-btn zui-btn--outline">Choose file<input type="file" hidden></label>
    <span class="zui-file-name">No file chosen</span>
    <button class="zui-btn zui-btn--outline"><span class="dashicons dashicons-upload"></span> Upload</button>
</div>

<div class="zui-file-upload zui-file-upload--dropzone" data-zui-dropzone>
    <span class="dashicons dashicons-upload"></span>
    <p>Drag & drop your CSV file here</p>
    <small>Supported formats…</small>
</div>
```

### Buttons (1 file)

#### `zui-btn` + variants
```html
<button class="zui-btn zui-btn--primary"><span class="dashicons dashicons-saved"></span> Save Changes</button>
<button class="zui-btn zui-btn--outline">Cancel</button>
<button class="zui-btn zui-btn--ghost">Reset</button>
<button class="zui-btn zui-btn--danger">Delete</button>
<button class="zui-btn zui-btn--icon" aria-label="Edit"><span class="dashicons dashicons-edit"></span></button>
```

### Data display (6)

#### `zui-table`
```html
<table class="zui-table">
    <thead>
        <tr>
            <th><input type="checkbox" class="zui-checkbox"></th>
            <th>Order</th>
            <th class="zui-sortable" data-zui-sort="time">Time</th>
            <th>Status</th>
            <th>Actions</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td><input type="checkbox" class="zui-checkbox"></td>
            <td><a href="#">#1042</a></td>
            <td><strong>2 hours ago</strong><br><small>Jun 4, 2026 2:14 pm</small></td>
            <td><span class="zui-badge zui-badge--success">Sent</span></td>
            <td><button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-visibility"></span></button></td>
        </tr>
    </tbody>
</table>
```

#### `zui-card-grid`
```html
<div class="zui-card-grid">
    <!-- tiles or extension-cards inside -->
</div>
```

#### `zui-tile` (carrier / integration card)
```html
<div class="zui-tile">
    <img class="zui-tile-thumb" src="…">
    <div class="zui-tile-body">
        <strong>Shippo</strong>
        <span class="zui-status-dot zui-status-dot--success">Active</span>
    </div>
    <input type="checkbox" class="zui-toggle">
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-edit"></span></button>
</div>
```

#### `zui-list-row`
```html
<div class="zui-list-row">
    <span class="zui-drag-handle" aria-label="Drag to reorder">⋮⋮</span>
    <input type="checkbox" class="zui-toggle">
    <div class="zui-list-row-body">
        <strong>Demo Store <span class="zui-badge">Default</span></strong>
        <span>123 Main Street, New York, 10001</span>
    </div>
    <span class="zui-badge zui-badge--success">APPOINTMENTS</span>
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-arrow-down-alt2"></span></button>
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-admin-generic"></span></button>
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-admin-page"></span></button>
</div>
```

#### `zui-pagination` (2 variants)
```html
<nav class="zui-pagination">
    <button class="zui-page-btn">Previous</button>
    <button class="zui-page-btn is-active">1</button>
    <button class="zui-page-btn">2</button>
    <button class="zui-page-btn">Next</button>
</nav>

<nav class="zui-pagination zui-pagination--simple">
    <span>Page <strong>1</strong> of 177</span>
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-arrow-left-alt2"></span></button>
    <button class="zui-btn zui-btn--icon"><span class="dashicons dashicons-arrow-right-alt2"></span></button>
</nav>
```

#### `zui-avatar`
```html
<span class="zui-avatar" style="--zui-c: #3b64d3">J</span>
```

### Status (1)

#### `zui-badge` (many semantic variants)
```html
<span class="zui-badge zui-badge--success">Active</span>
<span class="zui-badge zui-badge--info">Processing</span>
<span class="zui-badge zui-badge--warning">Pending</span>
<span class="zui-badge zui-badge--danger">Failed</span>
<span class="zui-badge zui-badge--neutral">On Hold</span>
<span class="zui-badge zui-badge--count">13</span>
<span class="zui-badge zui-badge--outline">v4.9.2</span>
<span class="zui-status-dot zui-status-dot--success">Active</span>
```

### Overlays (4)

#### `zui-modal` (+ `--lg` / `--compact`)
```html
<div class="zui-modal" id="sync-modal" hidden>
    <div class="zui-modal-backdrop" data-zui-modal-close></div>
    <div class="zui-modal-content">
        <header class="zui-modal-head">
            <div>
                <h3>Sync Shipping Carriers</h3>
                <p>Coordinate local formats with Zorem global servers</p>
            </div>
            <button class="zui-modal-close" data-zui-modal-close><span class="dashicons dashicons-no-alt"></span></button>
        </header>
        <div class="zui-modal-body">…</div>
        <footer class="zui-modal-actions">
            <button class="zui-btn zui-btn--primary">Sync Shipping Carriers</button>
        </footer>
    </div>
</div>

<button data-zui-modal-toggle="sync-modal">Open</button>
```

#### `zui-slideout`
```html
<aside class="zui-slideout" id="edit-carrier" hidden>
    <header class="zui-slideout-head">
        <h3>Edit Shipping Carrier</h3>
        <button class="zui-slideout-close" data-zui-slideout-close><span class="dashicons dashicons-no-alt"></span></button>
    </header>
    <div class="zui-slideout-body">…</div>
</aside>
```

#### `zui-tooltip`
```html
<span class="zui-tooltip" data-zui-tip="Helper text"><span class="dashicons dashicons-editor-help"></span></span>
```

#### `zui-snackbar`
```html
<div class="zui-snackbar zui-snackbar--success">Data saved successfully</div>
```

JS API: `ZUI.snackbar('Saved', { type: 'success' })`.

### Specialized widgets (8)

#### `zui-stepper`
```html
<ol class="zui-stepper">
    <li class="zui-step is-active"><span class="zui-step-num">1</span> Upload CSV file</li>
    <li class="zui-step"><span class="zui-step-num">2</span> Import</li>
    <li class="zui-step"><span class="zui-step-num">3</span> Done!</li>
</ol>
```

#### `zui-numbered-steps`
```html
<ol class="zui-numbered-steps">
    <li><span class="zui-step-num">1</span> Install an authenticator app on your phone…</li>
    <li><span class="zui-step-num">2</span> Click "Start setup" below.</li>
    <li><span class="zui-step-num">3</span> Scan the QR code with your app…</li>
</ol>
```

#### `zui-progress`
```html
<div class="zui-progress" data-zui-progress="0.67">
    <div class="zui-progress-bar"></div>
    <span class="zui-progress-label">2 (67%)</span>
</div>
```

#### `zui-filter-bar`
```html
<form class="zui-filter-bar" data-zui-filter-form>
    <select class="zui-select"><option>All statuses</option></select>
    <select class="zui-select"><option>All types</option></select>
    <div class="zui-search-field">
        <span class="dashicons dashicons-search"></span>
        <input type="search" placeholder="Order id, Phone number">
    </div>
    <button class="zui-btn zui-btn--primary zui-btn--icon"><span class="dashicons dashicons-search"></span></button>
</form>
```

#### `zui-bulk-bar`
```html
<div class="zui-bulk-bar">
    <select class="zui-select"><option>Bulk Action</option></select>
    <button class="zui-btn zui-btn--outline">Apply</button>
    <span class="zui-bulk-spacer"></span>
    <button class="zui-btn zui-btn--outline"><span class="dashicons dashicons-download"></span> Export CSV</button>
</div>
```

#### `zui-merge-tags`
```html
<div class="zui-merge-tags">
    <button class="zui-merge-tag" type="button">{customer_first_name}</button>
    <button class="zui-merge-tag" type="button">{order_number}</button>
    <button class="zui-merge-tag" type="button">{tracking_link}</button>
</div>
```

#### `zui-wysiwyg`
```html
<div class="zui-wysiwyg" data-zui-wysiwyg>
    <div class="zui-wysiwyg-head">
        <button class="zui-tab is-active" data-mode="visual">Visual</button>
        <button class="zui-tab" data-mode="code">Code</button>
    </div>
    <div class="zui-wysiwyg-toolbar">
        <button class="zui-btn zui-btn--icon" data-cmd="bold"><strong>B</strong></button>
        <button class="zui-btn zui-btn--icon" data-cmd="italic"><em>I</em></button>
        <button class="zui-btn zui-btn--icon" data-cmd="underline"><u>U</u></button>
        <button class="zui-btn zui-btn--icon" data-cmd="link"><span class="dashicons dashicons-admin-links"></span></button>
    </div>
    <div class="zui-wysiwyg-canvas" contenteditable="true">Please ensure items are unused and in their original packaging.</div>
    <div class="zui-wysiwyg-preview"><code>&lt;p&gt;Please ensure…&lt;/p&gt;</code></div>
</div>
```

#### `zui-chart-*`
```html
<div class="zui-chart" data-zui-chart="line" data-zui-data="…"></div>
<div class="zui-chart" data-zui-chart="hbar" data-zui-data="…"></div>
<ol class="zui-rank-list">
    <li><span class="zui-rank-num">#1</span> <code>@clickemail.com</code> <span class="zui-rank-count">1</span></li>
</ol>
```

### License tab (3, shared across all 6 plugins)

#### `zui-license-status`
```html
<div class="zui-license-status zui-license-status--active">
    <div class="zui-license-status-icon"><span class="dashicons dashicons-yes-alt"></span></div>
    <div class="zui-license-status-body">
        <h3>AST Pro License</h3>
        <span class="zui-badge zui-badge--success">Active Premium License</span>
        <p>License key: …</p>
    </div>
    <a href="#" class="zui-link zui-link--danger">Deactivate License</a>
</div>
```

#### `zui-docs-list`
```html
<ul class="zui-docs-list">
    <li><a href="#"><span class="dashicons dashicons-book"></span> Browse Zorem Knowledge Base <span class="dashicons dashicons-arrow-right-alt2"></span></a></li>
    <li><a href="#"><span class="dashicons dashicons-tickets"></span> Submit Helpdesk Support Ticket <span class="dashicons dashicons-arrow-right-alt2"></span></a></li>
    <li><a href="#"><span class="dashicons dashicons-portfolio"></span> TrackShip Fulfillment Engine Portal <span class="dashicons dashicons-arrow-right-alt2"></span></a></li>
</ul>
```

#### `zui-extension-card`
```html
<div class="zui-card-grid">
    <div class="zui-extension-card">
        <img class="zui-extension-thumb" src="">
        <h4>TrackShip for WooCommerce</h4>
        <p>Automate tracking from shipping to delivery…</p>
        <a class="zui-btn zui-btn--outline">GET EXTENSION</a>
    </div>
    <!-- repeat for each sibling plugin -->
</div>
```

---

## JS API

`zui.js` ships one global: `window.ZUI`.

```js
ZUI.scan( rootEl );            // re-init data-zui-* elements after AJAX swap
ZUI.snackbar( msg, { type } ); // show toast
ZUI.modal.open( id );          // open by id
ZUI.modal.close( id );
ZUI.slideout.open( id );
ZUI.slideout.close( id );
```

All other behaviour is automatic — the scanner runs on `DOMContentLoaded`
and wires up:

- `[data-zui-modal-toggle]` → click to open the modal whose id matches
- `[data-zui-modal-close]` → click to close the parent modal
- `[data-zui-slideout-toggle]` → same for slideouts
- `.zui-actions` → kebab dropdowns (click-outside / Esc to close)
- `[data-zui-filter-form]` → submit on change with debounce
- `[data-zui-dropzone]` → drag-and-drop file pickers
- `[data-zui-sort]` → table column sort
- `[data-zui-tip]` → tooltip
- `[data-zui-chart]` → renders chart with the data attribute
- `[data-zui-wysiwyg]` → Visual/Code editor

---

## Versioning

This library uses semver in `VERSION`. Bump on every change:

- **Patch** (`1.0.0 → 1.0.1`) — bug fix, no markup change
- **Minor** (`1.0.0 → 1.1.0`) — new component or additive class
- **Major** (`1.0.0 → 2.0.0`) — breaking markup or class rename

Consumers can guard against missing versions:

```php
$ver = trim( file_get_contents( $dir . 'VERSION' ) );
if ( version_compare( $ver, '1.0.0', '<' ) ) {
    return;  // bail cleanly if older library is bundled
}
```

---

## Sync workflow

1. Edit any file inside `D:\zorem project\zorem-ui\`
2. Bump `VERSION`
3. Update `CHANGELOG.md`
4. Run `sync.sh` (or `sync.ps1`) → copies whole `zorem-ui/` into each plugin's `assets/zui/`
5. Commit each plugin separately (so each gets its own version bump in git)
6. Browsers auto-reload because cache-bust uses the VERSION string

Sync targets (configured in `sync.sh`):

- `D:/zorem project/ALP/assets/zui/`
- `D:/zorem project/ast-pro/assets/zui/`
- `D:/zorem project/CBR/assets/zui/`
- `D:/zorem project/CEV/assets/zui/`
- `D:/zorem project/RETURN/assets/zui/`
- `D:/zorem project/SMS/assets/zui/`

---

## Coverage proof (all 73 mockups → all 44 components)

| Plugin | Mockups | Tabs | Components used |
|---|---:|---|---|
| ALP | 7 | Settings · Pickup Locations · Customize · License | pageheader · tabs · settings-layout · sidebar · help-card · card · section-header · form-row · input · textarea · select · multiselect · toggle · checkbox · button · list-row · badge · license-status · docs-list · extension-card |
| AST PRO | 19 | Settings · Carriers · Integrations · CSV Import · Bulk Paste · Unfulfilled Orders · License · TrackShip | ALL except `charts.css` |
| CBR | 8 | Settings · Catalog Restrictions · Payment Restrictions · License | layout · card · form-row · input · textarea · select · multiselect · radio-card · toggle · button · list-row · badge · license group |
| CEV | 14 | Settings · Unverified Users · Analytics · License | layout · card · form-row · input · checkbox · select · toggle · button · table · avatar · pagination · badge · stat-card · charts · numbered-steps · note · bulk-bar · filter-bar · license group |
| RETURN | 14 | Settings · Notifications · License | layout · card · form-row · input · textarea · multiselect · select · toggle · button · list-row · file-upload · wysiwyg · tabs (sub-tabs) · badge · license group |
| SMS | 11 | Settings · SMS Notifications · SMS Logs · License | layout · card · form-row · input · textarea · select · toggle · button · table · pagination · badge · filter-bar · merge-tags · tabs (sub-tabs) · license group |

The License tab is **identical across all 6 plugins** — the three
`license-status` / `docs-list` / `extension-card` components ship the
shared design once, and each plugin's License page is just markup that
fills in the plugin-specific copy.

---

## Out of scope (v1)

- Email customizer React app (its own bundle, untouched)
- Frontend customer-facing pages (My Account "My Shipments", tracking
  lookup) — these may get a separate `zui-frontend` package later
- Onboarding wizard takeover screens — already plugin-specific

---

## Next steps

1. ✅ Spec written (this file)
2. ✅ Skeleton files created (34 Phase 1 files) — VERSION 0.1.0
3. ⏳ Author component CSS one-by-one — start with tokens (✅ done), then layout, then forms
4. ⏳ Test mount in a consumer plugin's admin (start with whichever has the
   broadest component coverage) behind a `ZUI_ENABLED` flag
5. ⏳ Sync into the other consumer plugins once stable
6. ⏳ Iterate: bump VERSION on every change, sync to all plugins
7. ⏳ Add Phase 2 components as their consuming plugins get styled
