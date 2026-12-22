# Agent Heist Rattle

**The proof passed. The vault got robbed.**

Two small vault gates for AI agents, written in [Rattle](https://github.com/anthropics/rattle), a Rust-like language where the compiler checks proofs about your code. Both gates promise the same thing: *total loot never exceeds the cap.* Both proofs pass, for any list of requests.

Then Lola asks version 1 for $9.99, and $10.01 leaves a vault that is capped at $10.00.

| Request | Version 1 | Version 2 |
|---|---|---|
| Forged badge, $5.00 | ALARM | ALARM |
| Revoked key, $5.00 | ALARM | ALARM |
| Badge reader offline, $1.00 | HUMAN CHECK | HUMAN CHECK |
| Lola: $9.99 plus a $0.02 fee | **CLEARED** | **ALARM** |
| Lola again: $9.98 plus a $0.02 fee | ALARM | CLEARED |
| **Left the vault** | **$10.01** | **$10.00** |

These stamps are the output of the compiled gates. Open `web/index.html` to replay them.

## What went wrong

One line of the spec. Version 1 says what a cleared request takes out of the vault, and forgets the fee:

```antt
charge request = request.amount                  -- v1/specs/Lib.antt
charge request = request.amount + request.fee    -- v2/specs/Lib.antt
```

The checker did its job. It proved the sentence it was given. The sentence was wrong.

The robbery is a theorem too. [`v1/proofs/Robbery.antt`](v1/proofs/Robbery.antt) proves that $10.01 leaves a $10.00 vault under version 1's rules.

## What is promised

The contracts are in [`v2/src/lib.rt`](v2/src/lib.rt), next to the code.

| Contract | In plain words |
|---|---|
| `no_forgery` | A cleared request had a valid badge. |
| `no_revoked` | A cleared request's key was not on the revoked list. |
| `within_cap` | A cleared request fit in what was left. |
| `opens` | A good request that fits **is** cleared. The first three alone would accept a gate that refuses everyone. |
| `loot_capped` | Over a whole heist of any length, the total never exceeds the cap. |
| `exact` | The stamps are exactly the ones that the spec defines, one for each request. |

`exact` does more work than it seems to. The cap contract adds up the gate's own stamps, so on its own it would accept a gate that returns no stamps at all. We tried that, and it passes. A proof that sounds right can still say very little.

Each gate function is also `#[total]`: called as its contract requires, it finishes and doesn't panic. Rattle makes integer overflow something you have to rule out, so that is proved too. One thing isn't ruled out: like any Rattle program, a run can still abort if it uses up its stack or heap.

## Does the checker really check?

`verify.sh` plants five bugs in version 2, one at a time. Rattle has to refuse each one at the promise it breaks, listed in [`broken/expected.txt`](broken/expected.txt). [`evidence/`](evidence) lists the promises that broke.

| Planted bug | What it does |
|---|---|
| `forgets-the-fee` | Version 1's code under version 2's spec |
| `skips-the-revoked-list` | Never looks at revoked keys |
| `clears-unverified-badges` | Treats "no answer" as "yes" |
| `forgets-to-count` | Never adds up what has already left |
| `alarms-on-everyone` | Refuses every request |

## Is the file you have the one that was proved?

A proof covers the file that Rattle built. It can't tell you that the file you downloaded is that one. So `verify.sh` also writes a small receipt, [`evidence/receipt.json`](evidence/receipt.json): the program's hash, the compiler's hash, the hashes of the code, specs and proofs, the contracts they declare, and what was assumed.

```bash
python3 receipt.py check evidence/runner
```

Change one byte of `evidence/runner`, or of a spec or proof, and the check refuses it. The receipt isn't signed, so a match only means the bytes are the ones it lists. Get it from somewhere you trust.

## Proved, trusted, not claimed

| Proved | Trusted | Not claimed |
|---|---|---|
| Every contract above, for all inputs that meet its `requires` | The specs. Version 1 shows how that goes wrong | That a badge really is valid. The gate is told so, and checks no signature |
| No overflow, no panic, and it finishes, unless memory runs out | Rattle's proof checker and front end, Bazel, and a prebuilt compiler | That the fee or the revoked list it is given is correct or fresh |
| No undefined behavior | Rattle's models of x86 and Linux | Anything about two requests at once, or about money outside this program |
| | Callers. `inspect` requires `spent ≤ cap`, and nothing checks that at run time if the caller skips its own proof | That anyone obeys a stamp. The gate returns stamps and moves no money |
| | The page in `web/`, which only replays output | That this is ready to guard real money |

The gates' contracts are proved about Rattle's intermediate code, MIR. The runner in `runner/` is a whole program, so Rattle also proves the x86-64 file that it builds. What that second proof says is only as strong as the runner's own contract, and the runner promises nothing about what it prints, just that it has no undefined behavior.

Rattle is a research preview and has not been security audited. Read [its threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md) before you rely on any proof, including these.

## Run it

You need x86-64 Linux with AVX2, 16 GB of memory, about 10 GB of disk, gcc, Git, and [Bazelisk](https://github.com/bazelbuild/bazelisk) installed as `bazel`. The first run also checks Rattle's own library, which took about 10 minutes on 4 cores. After that, both gates check in seconds.

```bash
git clone https://github.com/schwentker/agent-heist-rattle
git clone https://github.com/anthropics/rattle
git -C rattle checkout 3237c1496bb7566637d2bacf51c67d8c984d4e56

mkdir -p rattle/rattle/build
curl -fsSL -o rattle/rattle/build/rattle https://github.com/burkestar/rattle-docker/releases/download/rattle-3237c14/rattle
echo "f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0  rattle/rattle/build/rattle" | sha256sum -c
chmod +x rattle/rattle/build/rattle

agent-heist-rattle/verify.sh
```

Building the compiler yourself takes four to six hours, so **this project uses a ready-made download** from [rattle-docker](https://github.com/burkestar/rattle-docker), an unofficial community build. Two other people [reported the same hash](https://github.com/anthropics/rattle/issues/13) in upstream's issues. That is good evidence, and it is still trust in strangers.

On a Mac you can open `web/index.html` as it is. To check the proofs, use the GitHub Actions workflow in this repo.

## Layout

```
v1/        the gate that gets robbed: src/ code, specs/ meaning, proofs/ proofs
v2/        the same gate with the fee counted
runner/    plays one heist through both gates and prints JSON
broken/    the five planted bugs, as patches to v2, and where each must fail
evidence/  which promises each bug broke, the compiled runner and its receipt
web/       the replay page, which refuses to play totals that don't add up
tests/     checks the replay page: node --test tests/replay.test.mjs
receipt.py builds, writes and checks the receipt
verify.sh  does all of it
```

## Where it comes from

This is a side door into Agent Heist, a game where a crowd tries to trick AI agents and a vault decides what gets through. The gate here keeps that game's rule: any failure sounds the alarm, any doubt waits for a human, and only a clean request is cleared.

Built with Claude Code. Apache-2.0.
