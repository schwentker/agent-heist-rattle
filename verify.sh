#!/usr/bin/env bash
# Proves both gates, replays both heists, checks that each planted bug is refused for the right reason, and that
# each experiment in passes-but/ still passes.
# Needs x86-64 Linux and a Rattle checkout beside this folder. See the README.
# evidence/ and web/heist.js change only if every step passes.
set -euo pipefail
cd "$(dirname "$0")"

flags=(--noshow_progress --color=no --ui_event_filters=-info)
targets=(//v1:gate_v1 //v2:gate_v2 //runner:runner)
work=broken/work
write_heist() {
  printf '// Written by verify.sh from the output of the compiled gates, and only after every check passed.\nwindow.HEIST = %s;\n' \
    "$(cat "$work/heist.json")" > "$1"
}
fail() { echo "FAILED: $*" >&2; exit 1; }

rm -rf "$work"
mkdir -p "$work/evidence"

echo "== Every target asks for its proofs"
python3 receipt.py strict

echo "== Both gates and the runner"
bazel build "${flags[@]}" "${targets[@]}"
echo "proved: v1, v2, runner"

echo "== Both heists"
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
  { echo "# $name"; grep -E "^error: |^ +goal |^[0-9]+ \| [a-z_]+ .* = |^ +at \`" "$log" || true; } > "$open"
  while read -r _ where what; do
    # Either a contract that stays open, or a lemma with the counterexample that Rattle found.
    awk -v where="$where" -v what="$what" '
      /^error: / { inside = index($0, "error: `" where "` has goals") == 1 }
      $2 == "|" && $3 == where { inside = 1 }
      inside && (index($0, "goal " what ",") || index($0, "at " what)) { found = 1 }
      END { exit !found }' "$open" || fail "$name was refused, but not at $where's $what. See $log"
  done < <(awk -v name="$name" '$1 == name' broken/expected.txt)
  echo "refused     $name"
done

echo "== Proofs that pass, but: each has to be accepted, with only the listed contracts removed"
names=$(grep -v '^#' passes-but/expected.txt | awk 'NF { print $1 }' | sort -u)
[ "$names" = "$(cd passes-but/patches && ls | sed 's/\.patch$//' | sort)" ] ||
  fail "passes-but/patches and passes-but/expected.txt list different experiments"
for name in $names; do
  mkdir -p "$work/$name"
  cp -R v2/. "$work/$name/"
  patch --quiet -d "$work/$name" -p1 < "passes-but/patches/$name.patch"
  cmp -s v2/BUILD.bazel "$work/$name/BUILD.bazel" && cmp -s v2/specs/Lib.antt "$work/$name/specs/Lib.antt" ||
    fail "$name changes the build rule or the spec, not just the code and its contracts"
  python3 - "$work/$name/src/lib.rt" $(awk -v name="$name" '$1 == name { $1 = ""; print }' passes-but/expected.txt) << 'PY' ||
import re, sys
def contracts(path):
    found, function = set(), None
    for line in open(path):
        if match := re.match(r"pub fn (\w+)", line):
            function = match[1]
        elif match := re.match(r"    (?:ensures|requires) ?(\w*) ?\{", line):
            found.add(f"{function}.{match[1] or line.split()[0]}")
    return found
before, after = contracts("v2/src/lib.rt"), contracts(sys.argv[1])
sys.exit(before - after != set(sys.argv[2:]) or bool(after - before))
PY
    fail "$name doesn't remove exactly the contracts that passes-but/expected.txt lists"
  bazel build "${flags[@]}" "//$work/$name:gate_v2" > "$work/$name.log" 2>&1 ||
    fail "Rattle refused $name. See $work/$name.log"
  echo "accepted    $name"
done

if command -v node > /dev/null; then
  echo "== The page"
  cp -R web "$work/web"
  write_heist "$work/web/heist.js"
  WEB="$PWD/$work/web" node --test tests/replay.test.mjs > "$work/page.log" 2>&1 || { cat "$work/page.log" >&2; fail "the page's tests"; }
  echo "the page's tests pass on this run's output"
else
  echo "== The page: SKIPPED, because Node isn't installed"
fi

echo "== The receipt"
cp "$work"/evidence/*.txt evidence/
write_heist web/heist.js
python3 receipt.py write
python3 receipt.py check evidence/runner
echo "ALL CHECKS PASSED"
