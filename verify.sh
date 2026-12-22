#!/usr/bin/env bash
# Proves both gates, replays the heist, then checks that each planted bug is refused for the right reason.
# Needs x86-64 Linux and a Rattle checkout beside this folder. See the README.
# evidence/ and web/heist.js change only if every step passes.
set -euo pipefail
cd "$(dirname "$0")"

flags=(--noshow_progress --color=no --ui_event_filters=-info)
targets=(//v1:gate_v1 //v2:gate_v2 //runner:runner)
work=broken/work
fail() { echo "FAILED: $*" >&2; exit 1; }

rm -rf "$work"
mkdir -p "$work/evidence"

echo "== Every target asks for its proofs"
# Bazel's own reading of the rules, so no spelling of `proved = False` can hide from it.
strict="attr(proved, '^1\$', attr(axioms, '^\[\]\$', attr(unproved, '^\[\]\$', set(${targets[*]}))))"
asked=$(bazel query "${flags[@]}" "$strict") || fail "bazel could not read the targets"
[ "$(sort <<< "$asked")" = "$(printf '%s\n' "${targets[@]}" | sort)" ] ||
  fail "a target skips proofs, leaves modules out or uses axioms. Only these are strict: ${asked:-none}"
echo "all three are proved in full, with no axioms"

echo "== Both gates and the runner"
bazel build "${flags[@]}" "${targets[@]}"
echo "proved: v1, v2, runner"

echo "== The heist"
bazel-bin/runner/runner > "$work/heist.json"
python3 - "$work/heist.json" runner/expected.json << 'PY' || fail "the gates' output isn't runner/expected.json"
import json, sys
got, want = (json.load(open(path)) for path in sys.argv[1:])
sys.exit(got != want)
PY
cat "$work/heist.json"
echo "matches runner/expected.json, which was written by hand"

echo "== Planted bugs: each has to be refused, at the promise that it breaks"
names=$(grep -v '^#' broken/expected.txt | awk 'NF { print $1 }' | sort -u)
[ "$names" = "$(cd broken/patches && ls | sed 's/\.patch$//' | sort)" ] ||
  fail "broken/patches and broken/expected.txt list different bugs"
for name in $names; do
  mkdir -p "$work/$name"
  cp -R v2/. "$work/$name/"
  patch --quiet -d "$work/$name" -p1 < "broken/patches/$name.patch"
  log="$work/$name.log"
  if bazel build "${flags[@]}" "//$work/$name:gate_v2" > "$log" 2>&1; then
    fail "Rattle accepted $name"
  fi
  # Which promises broke. The full log also lists every fact that the checker knew.
  open="$work/evidence/$name.txt"
  { echo "# $name"; grep -E "^error: .* has goals|^ +goal " "$log" || true; } > "$open"
  while read -r _ function goal; do
    awk -v function_="error: \`$function\` has goals" -v goal="goal $goal," '
      /^error: / { inside = index($0, function_) == 1 }
      inside && index($0, goal) { found = 1 }
      END { exit !found }' "$open" || fail "$name was refused, but not at $function's $goal. See $log"
  done < <(awk -v name="$name" '$1 == name' broken/expected.txt)
  echo "refused     $name"
done

echo "== The receipt"
cp "$work"/evidence/*.txt evidence/
printf '// Written by verify.sh from the output of the compiled gates, and only after every check passed.\nwindow.HEIST = %s;\n' \
  "$(cat "$work/heist.json")" > web/heist.js
python3 receipt.py write
python3 receipt.py check evidence/runner
echo "ALL CHECKS PASSED"
