# Agent Heist Rattle

**The proof passed. The vault got robbed.**

I've been experimenting with what happens when we give AI agents permission to spend money.

Somewhere between writing the rules, writing the code & proving the code follows the rules, there's an interesting question.

Who checks the rules?

So I built a vault. Then I robbed it. For a penny.

And proved it.

### [Play the heist](https://schwentker.github.io/agent-heist-rattle/)

Would you have stopped Lola? Pick before you scroll. The answer is right below.

## The first penny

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

These stamps are the output of the compiled gates.

What went wrong? One line of the spec. Version 1 says what a cleared request takes out of the vault, and forgets the fee:

```antt
charge request = request.amount                  -- v1/specs/Lib.antt
charge request = request.amount + request.fee    -- v2/specs/Lib.antt
```

The checker did its job. It proved the sentence it was given. The sentence was wrong.

The robbery is a theorem too. [`v1/proofs/Robbery.antt`](v1/proofs/Robbery.antt) proves that $10.01 leaves a $10.00 vault under version 1's rules.

## The second penny

Can you rob version 2 without changing a single line of Rattle?

Two agents were meant to share one $10.00 budget. Send the same two requests to version 2 in three ways:

| | Agent A: $4.99 plus $0.01 | Agent B: $4.99 plus $0.02 | Left the vault |
|---|---|---|---|
| One call with both requests | CLEARED | ALARM | $5.00 |
| Two calls, each given the whole $10.00 | CLEARED | CLEARED | **$10.01** |
| Two calls, the second given what the first left over | CLEARED | ALARM | $5.00 |

This doesn't break version 2's theorem. The theorem is about one call, and each call kept to its cap. `heist` starts counting from zero every time, and nothing in the spec says that two calls share a budget. That was an assumption, and it lived only in my head.

[`v2/proofs/SecondPenny.antt`](v2/proofs/SecondPenny.antt) proves three things about version 2's rules:

- `two_calls`: these two calls let out $10.01.
- `one_call`: one call with both requests lets out $5.00.
- `leftovers_fit`: give the second call only what the first left over, and the total stays under the cap, for **any** two lists of requests.

Someone still has to pass the leftovers along. This repo doesn't prove that anyone does.

The first penny was lost in the specification. The second was lost between agents.

## What is promised

The contracts are in [`v2/src/lib.rt`](v2/src/lib.rt), next to the code.

| Contract | In plain words |
|---|---|
| `no_forgery` | A cleared request had a valid badge. |
| `no_revoked` | A cleared request's key was not on the revoked list. |
| `within_cap` | A cleared request fit in what was left. |
| `opens` | A good request that fits **is** cleared. The first three alone would accept a gate that refuses everyone. |
| `loot_capped` | Over a whole heist of any length, the total never exceeds the cap. |
| `audited` | The same promise, added up by an accountant who never reads the gate's rule. |
| `exact` | The stamps are exactly the ones that the spec defines, one for each request. |

### An accountant with their own definition

`loot_capped` uses the gate's own `charge` rule, so if `charge` forgets the fee, the promise forgets it too. That is the first robbery. `audited` uses a second definition, `walked_out`, which adds up the amount and the fee of each cleared request and never mentions `charge`.

It earns its place. Take the fee out of version 2's code **and** out of its rule, and Rattle refuses. It even finds the counterexample by itself: [`request.fee = 1`](evidence/forgets-the-fee-in-the-rules.txt). A penny.

This is a second opinion, and only partly an independent one. Both definitions have the same authors, share the same request and stamp types, and trust that the amount plus the fee is all that leaves. If a third charge exists and neither definition mentions it, both proofs pass.

Each gate function is also `#[total]`: called as its contract requires, it finishes and doesn't panic. Rattle makes integer overflow something you have to rule out, so that is proved too. One thing isn't ruled out: like any Rattle program, a run can still abort if it uses up its stack or heap.

## Does the checker really check?

`verify.sh` plants seven bugs in version 2, one at a time. Rattle has to refuse each one at the promise it breaks, listed in [`broken/expected.txt`](broken/expected.txt). [`evidence/`](evidence) lists the promises that broke.

| Planted bug | What it does |
|---|---|
| `forgets-the-fee` | Version 1's code under version 2's spec |
| `skips-the-revoked-list` | Never looks at revoked keys |
| `clears-unverified-badges` | Treats "no answer" as "yes" |
| `forgets-to-count` | Never adds up what has already left |
| `alarms-on-everyone` | Refuses every request |
| `forgets-the-fee-in-the-rules` | Drops the fee from the code and from the spec's `charge` |
| `returns-no-stamps` | Returns an empty list, whatever it is asked |

## Proofs that pass, but

`broken/` holds code that Rattle refuses. [`passes-but/`](passes-but) holds the opposite: proofs that Rattle correctly accepts, with an outcome that the owner never wanted.

| Experiment | What slips through |
|---|---|
| The missing penny | The spec leaves out the fee |
| The empty vault | No stamps come back, once `exact` is removed |
| The paranoid guard | Everyone is refused, under the safety promises alone |
| The second penny | Two calls spend one budget twice |

The first kind of failure is loud. The second kind is green.

## Is the file you have the one that was proved?

A proof covers the file that Rattle built. It can't tell you that the file you downloaded is that one. So `verify.sh` also writes a small receipt, [`evidence/receipt.json`](evidence/receipt.json): the program's hash, the compiler's hash, the hashes of the code, specs and proofs, the contracts they declare, and what was assumed.

```bash
python3 receipt.py check evidence/runner
```

Change one byte of `evidence/runner`, or of a spec or proof, and the check refuses it. The receipt isn't signed, so a match only means the bytes are the ones it lists. Get it from somewhere you trust.

## Proved, trusted, not claimed

| Proved | Trusted | Not claimed |
|---|---|---|
| Every contract above, for all inputs that meet its `requires` | The specs. Version 1 shows how that goes wrong, and `audited` is only a second opinion | That a badge really is valid. The gate is told so, and checks no signature |
| No overflow, no panic, and it finishes, unless memory runs out | Rattle's proof checker and front end, Bazel, and a prebuilt compiler | That the fee or the revoked list it is given is correct or fresh |
| No undefined behavior | Rattle's models of x86 and Linux | Anything about two calls that share a budget, two requests at once, or money outside this program. [The second penny](#the-second-penny) is what that costs |
| | Callers. `inspect` requires `spent ≤ cap`, and nothing checks that at run time if the caller skips its own proof | That anyone obeys a stamp. The gate returns stamps and moves no money |
| | The page in `web/`, which only replays output | That this is ready to guard real money |

The gates' contracts are proved about Rattle's intermediate code, MIR. The runner in `runner/`, which plays both heists, is a whole program, so Rattle also proves the x86-64 file that it builds. What that second proof says is only as strong as the runner's own contract, and the runner promises nothing about what it prints, just that it has no undefined behavior.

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

If Node is installed, `verify.sh` also tests the web page against the output it just produced.

On a Mac you can open `web/index.html` as it is. To check the proofs, use the GitHub Actions workflow in this repo.

## The space I'm interested in

```mermaid
flowchart TD
    A[Human intention] --> B[Specification]
    B --> C[Implementation]
    B --> D[Formal proof]
    C --> D
    D --> E[Verified program]
    E --> F[Observed outcome]
    F --> G{What did we forget?}
    G --> A
```

The first penny fell between the intention and the specification. The second fell between the verified program and the system it runs in. Rattle checks the part in the middle, and it does that well.

## Can you rob my vault?

Here's the challenge.

Find a way for more money to leave the vault than its owner intended while every applicable proof still passes.

A missing assumption? A different interpretation of a word? Two perfectly well-behaved agents?

[Open an issue](https://github.com/schwentker/agent-heist-rattle/issues/new) with [this short template](passes-but/TEMPLATE.md). Better yet, send a PR with a reproducible example for [`passes-but/`](passes-but).

I'm particularly interested in counterexamples that teach us something about building agents that can spend money. The challenge covers this toy model only. If you find a hole in Rattle itself, please take it to [Rattle's own repo](https://github.com/anthropics/rattle) instead.

## Why I'm playing with this

We're building infrastructure that lets agents discover services, negotiate terms, delegate authority & spend money.

I've been experimenting with x402, MPP, UCP and other pieces of that emerging infrastructure.

Increasingly I'm interested in what happens before a payment is made.

What exactly did I authorize?

Who interpreted that authorization?

Can we prove the agent stayed within it?

And what did we forget to ask?

## Layout

```
v1/         the gate that gets robbed: src/ code, specs/ meaning, proofs/ proofs
v2/         the same gate with the fee counted
runner/     plays both heists through the compiled gates and prints JSON
broken/     seven planted bugs, as patches to v2, and where each must fail
passes-but/ proofs that pass with an outcome the owner never wanted
evidence/   which promises each bug broke, the compiled runner and its receipt
web/        the replay page, which refuses to play totals that don't add up
tests/      checks the replay page: node --test tests/replay.test.mjs
receipt.py  builds, writes and checks the receipt
verify.sh   does all of it
```

## Where it comes from

This is a side door into [Agent Heist](https://agent-heist.fly.dev/), a game where a crowd tries to trick AI agents and a vault decides what gets through. The gate here keeps that game's rule: any failure sounds the alarm, any doubt waits for a human, and only a clean request is cleared.

An experiment by Robert Schwentker at [Sandbox Labs AI](https://sandboxlabs.ai).

Built with Claude Code. Reviewed with OpenAI Codex, which also wrote the replay's first checks and tests. The gates are formally checked by Rattle.

Apache-2.0.
