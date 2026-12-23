#!/usr/bin/env python3
"""Are the 69 bytes on the page the bytes inside these programs? Usage: bytes.py PROGRAM..."""

import hashlib
import pathlib
import re
import sys

scenes = (pathlib.Path(__file__).resolve().parent.parent / "web" / "scenes.js").read_text()
gate = bytes.fromhex(re.search(r"const BYTES = '([0-9a-f |]+)'", scenes)[1].replace("|", " "))
files = [pathlib.Path(p) for p in sys.argv[1:] if pathlib.Path(p).is_file()]
for file in files:
    if file.read_bytes().count(gate) != 1:
        sys.exit(f"{file} doesn't hold the gate that the page shows")
print(f"{len(gate)} bytes, sha256 {hashlib.sha256(gate).hexdigest()}, found once in each of {len(files)} programs")
