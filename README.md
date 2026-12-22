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

The vault lets out $10.00 at most. Lola asks for $9.99, plus a $0.02 fee.

- **Version 1** counts the $9.99 and forgets the fee. It says yes, and **$10.01** leaves.
- **Version 2** counts both. It says no.

Both versions pass their proofs. They're written in [Rattle](https://github.com/anthropics/rattle), a language where the compiler checks that code follows its rules. Version 1's code does follow its rule. The rule was wrong, and it's one line:

```antt
charge request = request.amount                  -- version 1
charge request = request.amount + request.fee    -- version 2
```

## The second penny

Two agents were meant to share one $10.00 budget. I gave each of them the full $10.00.

The first spends $5.00. The second spends $5.01. Version 2 approves both, and **$10.01** leaves.

Each call kept its promise. I never wrote down that they had to share.

The fix: give the second agent only what the first one left. Then the total never passes the cap, whatever the two of them ask for. [Both pennies and the fix are proved](passes-but).

## What's proved, and what isn't

- **Proved:** in one call, a gate never approves more than its cap, however many requests it gets. Start within the cap, approve only what still fits, and you stay within it.
- **Not proved:** that a badge or a fee is real, or that anyone passes on the leftovers. The gate says yes or no. It moves no money.
- **Trusted:** my rules, Rattle and its proof checker, and a community-built copy of the compiler.

I also [broke version 2 in five ways](broken/patches), and Rattle refused all five. [How to run every check yourself](RUNNING.md).

Rattle is a research preview and so is this. Please don't guard real money with it.

## Can you rob my vault?

Find a way for more money to leave than the owner intended while every proof still passes. A missing assumption? A different meaning of a word? Two perfectly well-behaved agents?

[Open an issue](https://github.com/schwentker/agent-heist-rattle/issues/new). Tell me what the owner meant, what was proved instead, and how the money got out.

## Why I'm playing with this

I've been experimenting with x402, MPP, UCP and other ways for agents to pay. Increasingly I'm interested in what happens before a payment is made. What exactly did I authorize? And what did we forget to ask?

---

An experiment, and a side door into [Agent Heist](https://agent-heist.fly.dev/). Built with Claude Code, which wrote the proofs. Reviewed with OpenAI Codex, which also wrote some of the page's checks and tests. Apache-2.0.
