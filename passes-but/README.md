# Proofs that pass, but

Code in [`broken/`](../broken) fails its proofs. These two **pass**, and Rattle is right to accept them. The money still left.

| | What was proved | What slipped through | The proof |
|---|---|---|---|
| **The missing penny** | Version 1 never approves more than the cap | Its rule leaves out the fee, so $10.01 leaves | [`v1/proofs/Robbery.antt`](../v1/proofs/Robbery.antt) |
| **The second penny** | Version 2 never approves more than the cap in one call | Two agents each get the full $10.00, so $10.01 leaves | [`v2/proofs/SecondPenny.antt`](../v2/proofs/SecondPenny.antt) |

`SecondPenny.antt` also proves the fix. If the first call spends A, the second can spend at most the cap minus A, so together they never pass the cap. Someone still has to pass on the leftovers, and nothing here proves that anyone does.

Found another one? [Open an issue](https://github.com/schwentker/agent-heist-rattle/issues/new) with four things: what the owner meant, what was proved, how the money got out, and how someone else can check it.
