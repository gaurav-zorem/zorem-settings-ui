#!/usr/bin/env bash
# Zorem UI sync — copy this library into every consumer plugin's assets/zui/.
# Usage: ./sync.sh  (run from the library root)
#
# Portable: prefers rsync when available, falls back to cp -r on systems
# without it (Git Bash on Windows, minimal Alpine images, etc.).

set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
PARENT="$(cd "$SRC/.." && pwd)"

# Consumer plugins — actual folder names under D:\zorem project\
# Add the real folder name when each new plugin is added to the workspace.
PLUGINS=(
    "advanced-local-pickup-pro"          # ALP
    "ast-pro"                            # AST PRO
    "country-base-restrictions-pro-addon" # CBR
    # "customer-email-verification-pro"  # CEV     — TODO: add when present
    # "zorem-returns-pro"                # RETURN  — TODO: add when present
    # "sms-notifications-for-woocommerce" # SMS    — TODO: add when present
)

VERSION="$(cat "$SRC/VERSION")"

# Files we DON'T want to copy into consumer plugins (dev-only)
EXCLUDES=( "README.md" "CHANGELOG.md" "sync.sh" "sync.ps1" ".git" ".claude" )

has_rsync() { command -v rsync >/dev/null 2>&1; }

copy_with_rsync () {
    local src="$1" dest="$2"
    local args=( -a --delete )
    for e in "${EXCLUDES[@]}"; do args+=( --exclude "$e" ); done
    rsync "${args[@]}" "$src/" "$dest/"
}

copy_with_cp () {
    local src="$1" dest="$2"
    # Clean dest first
    rm -rf "$dest"
    mkdir -p "$dest"
    # Copy each top-level entry except excluded ones
    for entry in "$src"/*; do
        local name; name="$(basename "$entry")"
        local skip=0
        for e in "${EXCLUDES[@]}"; do
            [[ "$name" == "$e" ]] && skip=1 && break
        done
        [[ "$skip" -eq 1 ]] && continue
        cp -r "$entry" "$dest/"
    done
}

echo "[zui] Syncing zorem-ui v$VERSION → ${#PLUGINS[@]} plugins"
echo "[zui] Source: $SRC"
if has_rsync; then
    echo "[zui] Using rsync"
else
    echo "[zui] rsync not found — falling back to cp"
fi

for plugin in "${PLUGINS[@]}"; do
    DEST="$PARENT/$plugin/assets/zui"
    if [[ ! -d "$PARENT/$plugin" ]]; then
        echo "[zui] SKIP  $plugin  (plugin folder not found)"
        continue
    fi

    mkdir -p "$DEST"

    if has_rsync; then
        copy_with_rsync "$SRC" "$DEST"
    else
        copy_with_cp "$SRC" "$DEST"
    fi

    echo "[zui] OK    $plugin  → assets/zui/  (v$VERSION)"
done

echo "[zui] Done."
