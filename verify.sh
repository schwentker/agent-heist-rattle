#!/usr/bin/env bash
# Proves every gate, replays both heists, checks the page against the programs it shows, then checks that each
# planted bug is refused for the right reason.
# Needs x86-64 Linux and a Rattle checkout beside this folder. See RUNNING.md.
# evidence/ changes only if every step passes.
set -euo pipefail
cd "$(dirname "$0")"

flags=(--noshow_progress --color=no --ui_event_filters=-info)
targets=(//v1:gate_v1 //v2:gate_v2 //runner:runner //till:till //till_first:till_first //page/...)
work=broken/work
fail() { echo "FAILED: $*" >&2; exit 1; }

rm -rf "$work"
mkdir -p "$work/evidence"

echo "== Every target asks for its proofs"
python3 receipt.py strict

echo "== The gates and the programs that use them"
bazel build "${flags[@]}" "${targets[@]}"
echo "proved: v1, v2, runner, and the two gates on the page"

echo "== Both heists"
bazel-bin/runner/runner > "$work/heist.json"
python3 - "$work/heist.json" runner/expected.json << 'PY' || fail "the gates' output isn't runner/expected.json"
import json, sys
got, want = (json.load(open(path)) for path in sys.argv[1:])
sys.exit(got != want)
PY
cat "$work/heist.json"
echo "matches runner/expected.json, which was written by hand"

echo "== The page's programs"
lines=(three exact huge_fee huge_price pair six)
{
  bazel-bin/page/mallory/mallory
  for name in "${lines[@]}"; do echo "$name $("bazel-bin/page/lines/$name/$name")"; done
} | tee "$work/page.txt"
cmp "$work/page.txt" page/expected.txt || fail "the page's programs don't print page/expected.txt"
programs=(bazel-bin/page/mallory/mallory)
for name in "${lines[@]}"; do programs+=("bazel-bin/page/lines/$name/$name"); done
python3 page/bytes.py "${programs[@]}" || fail "the bytes on the page aren't the bytes in the programs"

echo "== Planted bugs: each has to be refused, at the promise that it breaks"
names=$(grep -v '^#' broken/expected.txt | awk 'NF { print $1 }' | sort -u)
[ "$names" = "$(cd broken/patches && ls | sed 's/\.patch$//' | sort)" ] ||
  fail "broken/patches and broken/expected.txt list different bugs"
for name in $names; do
  folder=v2 target=gate_v2
  case $name in till-*) folder=till target=till ;; esac
  mkdir -p "$work/$name"
  cp -R "$folder/." "$work/$name/"
  patch --quiet -d "$work/$name" -p1 < "broken/patches/$name.patch"
  log="$work/$name.log"
  if bazel build "${flags[@]}" "//$work/$name:$target" > "$log" 2>&1; then
    fail "Rattle accepted $name"
  fi
  # Which promises broke. The full log also lists every fact that the checker knew.
  open="$work/evidence/$name.txt"
  { echo "# $name"; grep -E "^error: (.* has goals|expected type)|^ +goal " "$log" || true; } > "$open"
  while read -r _ function goal; do
    if [ "$function" = AnTT ]; then
      grep -qF "$goal" "$open" || fail "$name was refused, but not at its step. See $log"
      continue
    fi
    awk -v function_="error: \`$function\` has goals" -v goal="goal $goal," '
      /^error: / { inside = index($0, function_) == 1 }
      inside && index($0, goal) { found = 1 }
      END { exit !found }' "$open" || fail "$name was refused, but not at $function's $goal. See $log"
  done < <(awk -v name="$name" '$1 == name' broken/expected.txt)
  echo "refused     $name"
done

if command -v node > /dev/null; then
  echo "== The page"
  node --test tests/page.test.mjs > "$work/page.log" 2>&1 || { cat "$work/page.log" >&2; fail "the page's tests"; }
  echo "the page shows the code, the proofs and the runs in this folder"
else
  echo "== The page: SKIPPED, because Node isn't installed"
fi

echo "== The receipt"
cp "$work"/evidence/*.txt evidence/
python3 receipt.py write
python3 receipt.py check evidence/runner
echo "ALL CHECKS PASSED"
