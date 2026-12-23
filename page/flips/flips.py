#!/usr/bin/env python3
"""Flips each of the gate's 552 bits in a real program, runs it, and writes down what comes out.

  flips.py OUT_FOLDER     needs the programs from verify.sh, and x86-64 Linux

It works on copies in a temporary folder, one bit at a time, three runs each. Some of the changed programs crash or
never stop, so each run gets half a second, no files, and, if you're root, no user rights either. The results in this
folder come from an Intel Xeon. A few flips read whatever happens to be in memory, so those totals change every time.
"""

import json
import os
import pathlib
import re
import resource
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
MORE = ("exact", "huge_fee", "huge_price", "pair", "six")


def limits():
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    resource.setrlimit(resource.RLIMIT_FSIZE, (0, 0))
    if os.getuid() == 0:
        os.setgid(65534)
        os.setuid(65534)


def run(path):
    try:
        got = subprocess.run([path], stdin=subprocess.DEVNULL, capture_output=True, timeout=0.5, env={}, preexec_fn=limits)
    except subprocess.TimeoutExpired:
        return "loop"
    said = got.stdout[:64].decode("latin1").strip()
    return said if got.returncode == 0 and said.isdigit() else "crash"


def flip_all(name, bits, gate, folder):
    """{bit: [three results]}, with -1 for the program as it was built."""
    whole = (ROOT / "bazel-bin/page/lines" / name / name).read_bytes()
    start = whole.index(gate)
    paths = {}
    # Every file is written before the first one runs. Linux won't start a program that is still open for writing.
    for bit in [-1, *bits]:
        changed = bytearray(whole)
        if bit >= 0:
            changed[start + bit // 8] ^= 1 << bit % 8
        paths[bit] = os.path.join(folder, f"{name}{bit}")
        pathlib.Path(paths[bit]).write_bytes(changed)
        os.chmod(paths[bit], 0o755)
    with ThreadPoolExecutor(os.cpu_count()) as pool:
        return dict(zip(paths, pool.map(lambda p: [run(p) for _ in range(3)], paths.values())))


def main(out):
    scenes = (ROOT / "web/scenes.js").read_text()
    gate = bytes.fromhex(re.search(r"const BYTES = '([0-9a-f |]+)'", scenes)[1].replace("|", " "))
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        os.chmod(folder, 0o755)
        first = flip_all("three", range(552), gate, folder)
        alive = [bit for bit in range(552) if first[bit] == ["723"] * 3]
        more = {name: flip_all(name, alive, gate, folder) for name in MORE}
    (out / "flips.json").write_text(json.dumps({"runs": first}, indent=0) + "\n")
    (out / "more.json").write_text(json.dumps({"flips": alive, "runs": more}, indent=0) + "\n")
    over = [b for b in range(552) if all(t.isdigit() and int(t) > 1000 for t in first[b])]
    dead = [b for b in range(552) if not any(t.isdigit() for t in first[b])]
    print(f"of 552: {len(over)} over $10.00, {len(alive)} same total, {552 - len(over) - len(alive) - len(dead)} wrong, {len(dead)} crash or hang")
    left = set(alive)
    for name in MORE:
        left -= {b for b in alive if more[name][b] != [more[name][-1][0]] * 3}
        print(f"after {name}: {len(left)} still look fine")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(pathlib.Path(sys.argv[1]))
