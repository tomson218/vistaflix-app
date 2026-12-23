#!/usr/bin/env bash
# Measures cyclomatic complexity of the backend (CA1502) and the frontend (ESLint) and writes complexity/report.md.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/complexity"
mkdir -p "$OUT"

# English messages, which the report parses, whatever the machine's language. A separate output folder, so a
# running API isn't disturbed. Report mode lists every method with branches (scripts/complexity/CodeMetricsConfig.txt).
DOTNET_CLI_UI_LANGUAGE=en dotnet build "$ROOT/backend/backend.csproj" --no-incremental --nologo -v quiet \
    -p:OutDir="$OUT/build/" -p:WarningsAsErrors= \
    -p:CodeMetricsConfigFile="$ROOT/scripts/complexity/CodeMetricsConfig.txt" \
    -p:ErrorLog="$OUT/backend.sarif%2Cversion=2.1" > "$OUT/backend-build.log"

# Every function, with its complexity: a limit of 0 makes the rule report all of them.
(cd "$ROOT/frontend" && pnpm exec eslint src --rule '{"complexity": ["warn", 0]}' -f json -o "$OUT/frontend.json")

node "$ROOT/scripts/complexity-report.mjs"
