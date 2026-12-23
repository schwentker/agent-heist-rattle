#!/usr/bin/env python3
"""Writes and checks a build receipt.

  receipt.py write        builds and proves the runner, then records what went into it
  receipt.py strict       does every target ask for its proofs, all of them, with no axioms?
  receipt.py check FILE   does FILE match the receipt, and do the rules and proofs in this folder?

`write` takes no file. It runs the `strict` check, asks Bazel for the proved build and records only what comes out.

A receipt isn't signed, so a match means "same bytes as the receipt says", and no more. Anyone who can change FILE
can change an unsigned receipt too. Get it from somewhere you trust, or run verify.sh and compare.
"""

import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
RATTLE = HERE.parent / "rattle"
RECEIPT = HERE / "evidence" / "receipt.json"
RUNNER = HERE / "evidence" / "runner"
RULES = ("v1/specs", "v1/src", "v2/specs", "v2/src", "till/src", "till_first/src", "runner/src")
PROOFS = ("v1/proofs", "v2/proofs", "till/proofs", "till_first/proofs")
LINES = ("three", "exact", "huge_fee", "huge_price", "pair", "six")
TARGETS = ("//v1:gate_v1", "//v2:gate_v2", "//runner:runner", "//till:till", "//till_first:till_first", "//page/mallory:mallory")
TARGETS += tuple(f"//page/lines/{n}:{n}" for n in LINES)
BUILD_FILES = ("v1/BUILD.bazel", "v2/BUILD.bazel", "till/BUILD.bazel", "till_first/BUILD.bazel", "runner/BUILD.bazel", "MODULE.bazel")


def sha256(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()


def tree(folders):
    files = sorted(p for f in folders for p in (HERE / f).rglob("*") if p.is_file())
    return {str(p.relative_to(HERE)): sha256(p) for p in files}


def sources():
    return {"rules": tree(RULES), "proofs": tree(PROOFS), "build_files": {f: sha256(HERE / f) for f in BUILD_FILES}}


def contracts(version):
    source = (HERE / version / "src" / "lib.rt").read_text()
    return sorted(set(re.findall(r"ensures (\w+) \{", source)))


def run(*command):
    return subprocess.run(command, cwd=HERE, stdout=subprocess.PIPE, text=True, check=True).stdout.strip()


def strict():
    # Bazel's own reading of the rules, so no spelling of `proved = False` can hide from it.
    query = "set(" + " ".join(TARGETS) + ")"
    for name, value in (("unproved", r"^\[\]$"), ("axioms", r"^\[\]$"), ("proved", "^1$")):
        query = f"attr({name}, '{value}', {query})"
    asked = run("bazel", "query", "--noshow_progress", "--ui_event_filters=-info", query).split()
    if sorted(asked) != sorted(TARGETS):
        only = " ".join(asked) or "none"
        sys.exit(f"FAILED: a target skips proofs, leaves modules out or uses axioms. Only these are strict: {only}")
    print(f"all {len(TARGETS)} targets ask for every proof, with no axioms")


def write():
    before = sources()
    strict()
    run("bazel", "build", "--noshow_progress", "--ui_event_filters=-info", *TARGETS)
    if sources() != before:
        sys.exit("a source file changed during the build, so no receipt was written")
    RECEIPT.parent.mkdir(exist_ok=True)
    RUNNER.unlink(missing_ok=True)
    shutil.copy(HERE / "bazel-bin" / "runner" / "runner", RUNNER)
    receipt = {
        "note": "Hashes are computed after a proved build. `declared` lists the contracts named in the source, and "
        "`assumed` is written by hand. This receipt isn't signed.",
        "subject": {"name": "runner", "sha256": sha256(RUNNER)},
        "compiler": {
            "rattle_commit": run("git", "-C", str(RATTLE), "rev-parse", "HEAD"),
            "sha256": sha256(RATTLE / "rattle" / "build" / "rattle"),
        },
        "declared": {"gate_v1": contracts("v1"), "gate_v2": contracts("v2"), "runner": []},
        "assumed": [
            "the badge reading, the fee and the revoked list are correct",
            "the specs say what we mean: v1's leaves out the fee",
            "Rattle's proof checker, front end, x86 and Linux models, and this compiler binary",
        ],
        **before,
    }
    RECEIPT.write_text(json.dumps(receipt, indent=2) + "\n")
    print(f"receipt written for {receipt['subject']['sha256']}")


def check(path):
    receipt = json.loads(RECEIPT.read_text())
    want, got = receipt["subject"]["sha256"], sha256(path)
    wrong = [] if want == got else [f"{path}\n  receipt: {want}\n  yours:   {got}"]
    for part, now in sources().items():
        then = receipt[part]
        wrong += [f"{name} ({part})" for name in sorted(then.keys() | now.keys()) if then.get(name) != now.get(name)]
    if wrong:
        sys.exit("DOES NOT MATCH THE RECEIPT\n" + "\n".join(wrong))
    print("file, rules and proofs match the receipt")


if sys.argv[1:] == ["write"]:
    write()
elif sys.argv[1:] == ["strict"]:
    strict()
elif len(sys.argv) == 3 and sys.argv[1] == "check":
    check(sys.argv[2])
else:
    sys.exit(__doc__)
