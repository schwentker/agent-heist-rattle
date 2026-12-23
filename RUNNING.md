# Run it yourself

The easiest way to see every check is [the GitHub Actions page](https://github.com/schwentker/unproven-change/actions/workflows/verify.yml), which runs them all after each push.

To run them on your own machine, you need x86-64 Linux with AVX2, 16 GB of memory, about 10 GB of disk, gcc, Git, and [Bazelisk](https://github.com/bazelbuild/bazelisk) installed as `bazel`. The first run also checks Rattle's own library, which took about 10 minutes on 4 cores. After that, every gate checks in seconds.

```bash
git clone https://github.com/schwentker/unproven-change
git clone https://github.com/anthropics/rattle
git -C rattle checkout 3237c1496bb7566637d2bacf51c67d8c984d4e56

mkdir -p rattle/rattle/build
curl -fsSL -o rattle/rattle/build/rattle https://github.com/burkestar/rattle-docker/releases/download/rattle-3237c14/rattle
echo "f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0  rattle/rattle/build/rattle" | sha256sum -c
chmod +x rattle/rattle/build/rattle

unproven-change/verify.sh
```

Building the compiler yourself takes four to six hours, so **this project uses a ready-made download** from [rattle-docker](https://github.com/burkestar/rattle-docker), an unofficial community build. Two other people [reported the same hash](https://github.com/anthropics/rattle/issues/13) in upstream's issues. That is good evidence, and it is still trust in strangers.

If Node is installed, `verify.sh` also checks that the page shows the code, the proofs and the runs in this folder.

On a Mac you can open `web/index.html` as it is. To check the proofs, use the GitHub Actions workflow in this repo.

## What `verify.sh` does

1. Proves all four gates, and builds the small programs that use them.
2. Compares that program's output with [`runner/expected.json`](runner/expected.json), which was written by hand.
3. Runs the programs behind the page, compares them with [`page/expected.txt`](page/expected.txt), and checks that the 69 bytes on the page are the bytes inside them.
4. Breaks version 2 in five ways and the page's gate in five more, and checks that Rattle refuses each one where it should. The refusals are saved in [`evidence/`](evidence).
5. Checks that the page shows what's in this folder.
6. Writes a receipt: the hashes of the program, the compiler, the code, the rules and the proofs. `python3 receipt.py check evidence/runner` tells you if any of them changed. The receipt isn't signed, so get it from somewhere you trust.

| Planted bug | What it does |
|---|---|
| `forgets-the-fee` | Version 1's code under version 2's rule |
| `forgets-to-count` | Never adds up what has already left |
| `skips-the-revoked-list` | Never looks at revoked keys |
| `clears-unverified-badges` | Treats "no answer" as "yes" |
| `alarms-on-everyone` | Refuses every request |
| `till-skips-the-fee-check` | The page's gate counts the fee, and never checks that it fits |
| `till-weak-domino` | The page's proof forgets to say that each step stays under the limit |
| `till-step-1`, `-2`, `-3` | Each breaks one step of the short proof on the page |

## The fine print

- The gates' proofs are about their code as Rattle's compiler sees it (its intermediate form, MIR), not about the finished program.
- Rattle also checks the finished demo program, but only for undefined behavior. What it prints is tested, not proved.
- The gates finish without overflow or a crash, unless memory runs out.
- [Rattle's threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) lists everything else you trust.

## Where things are

```
v1/         the gate that forgets the fee: src/ code, specs/ rules, proofs/ proofs
v2/         the gate that counts it, and the second penny
passes-but/ the two robberies, and why the proofs still passed
till/       the gate on the page: src/ code, proofs/ proofs
till_first/ the one before it, which forgets the fee
page/       the programs behind the page, and what the 552 flipped bits did
broken/     ten planted bugs, and where each one must fail
runner/     plays both heists and prints the results
evidence/   what Rattle said about each bug, the built program and its receipt
web/        the page
tests/      checks the page
```
