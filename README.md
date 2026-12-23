# Unproven Change

**The proof passed. The vault got robbed.**

An interactive exploration of Rattle, from two missing pennies to a single bit.

[![A scene from the page. Shafi, the guard, says "Go ahead. It's proved." Mallory walks off, one cent past the $10.00 limit.](docs/robbery.png)](https://sandboxlabs.ai/unproven-change/)

### [Open it in your browser](https://sandboxlabs.ai/unproven-change/)

No math needed, nothing to install.

## What happened

A toy vault holds $10.00. Mallory, an AI agent, asks for $9.99 plus a 2¢ fee. The gate says yes, and $10.01 leaves.

The gate had a proof. The proof was right.

I've been experimenting with what happens when we give AI agents permission to spend money. Somewhere between writing the rules, writing the code & proving the code follows the rules, there's an interesting question. Who checks the rules?

So I built a vault. Then I robbed it. For a penny.

## How can both be true?

The gate is written in [Rattle](https://github.com/anthropics/rattle), a language where the compiler checks that code keeps its promises. This gate makes one promise: the total it counts never passes the limit.

![The first gate counts $9.99, forgets the 2¢ fee, says yes, and $10.01 leaves. The new gate counts both, says no, and nothing leaves. Both kept their proved promise.](docs/two-gates.png)

- [The first gate](till_first/src/lib.rt) counts the $9.99 and forgets the fee. Its total is $9.99, so the promise holds, and Mallory leaves with $10.01.
- [The new gate](till/src/lib.rt) counts both. It says no.

Rattle proves both of them. The promise never said that the total has to include every charge. Deciding what counts is still our job.

![You pick the rule, write the gate and its promise, Rattle checks that the promise is kept, and the chip runs it. The pennies got lost in the first step, which no proof covers.](docs/workflow.png)

## What you can do on the page

- Break a step of [the proof](till/proofs) and see what the checker said.
- Follow Mallory's request into the 69 bytes the chip runs.
- Flip any of the gate's 552 bits.
- Count the fee, or don't, and see who leaves with the change.

I ran [every one of those flips](page). A broken gate can look fine: 110 of them still gave the right total.

![All 552 bit flips: 49 broke the limit, 110 still gave the right total, 166 gave some other total, 227 crashed or hung.](docs/flips.png)

## The second penny

Fixing the fee doesn't fix everything. Two agents were meant to share one $10.00 budget, and I gave each of them the full $10.00.

The first spends $5.00. The second spends $5.01. Each call keeps its promise, and $10.01 leaves. I never wrote down that they had to share.

The fix: give the second agent only what the first one left. [It's all proved here](passes-but), on [a slightly bigger vault](v2) that also checks badges.

## What's proved, and what isn't

- **Proved:** the total a gate counts never passes its limit, however many requests it gets.
- **Not proved:** that a fee or a badge is real, or that the total includes every charge. The gate only says yes or no. It moves no money.
- **Also not proved:** the web page. It shows results that I recorded from real runs.
- **Trusted:** the rules themselves, Rattle and its proof checker, its model of the chip, and a community-built copy of the compiler.

I also [broke the gates in ten ways](broken/patches), and Rattle refused all ten. [Run every check yourself](RUNNING.md).

Rattle is a research preview and so is this. Please don't guard real money with it.

## Can you rob my vault?

Find a way for more money to leave than the owner intended while every proof still passes. A missing assumption? A different meaning of a word? Two perfectly well-behaved agents?

[Open an issue](https://github.com/schwentker/unproven-change/issues/new). Tell me what the owner meant, what was proved instead, and how the money got out.

---

Every software update is a change. How much of yours is unproven?

An experiment. Listed with other Rattle projects on [rattle.skin](https://rattle.skin/#projects). Built with Claude Code, which wrote the proofs. Reviewed with OpenAI Codex, which also wrote some of the checks. A GitHub Linux server [rechecks the proofs on every push](https://github.com/schwentker/unproven-change/actions/workflows/verify.yml). Apache-2.0.
