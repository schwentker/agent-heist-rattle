# Proofs that pass, but

Code in [`broken/`](../broken) fails its proofs. Everything here **passes**, and Rattle is right to accept it. The outcome still isn't what the owner wanted.

Each one is a gap between what was proved and what was meant.

| Experiment | What was proved | What slips through | What changed from version 2 | What catches it |
|---|---|---|---|---|
| **The missing penny**, [`v1/`](../v1) | Total loot stays under the cap | $10.01 leaves, because "loot" leaves out the fee | The spec's `charge` has no fee, and there is no `audited` | `audited`: see `forgets-the-fee-in-the-rules` in [`broken/`](../broken/expected.txt) |
| **The empty vault**, [`empty-vault.patch`](patches/empty-vault.patch) | Total loot stays under the cap, and the accountant agrees | No agent gets an answer. The list of stamps is always empty | `heist` loses `exact` | `exact`: see `returns-no-stamps` |
| **The paranoid guard**, [`paranoid-guard.patch`](patches/paranoid-guard.patch) | No forged badge, revoked key or oversized request is ever cleared | Nothing is ever cleared | `inspect` loses `opens` and `exact`. `heist` is left out, since it relies on `exact` | `opens`: see `alarms-on-everyone` |
| **The second penny**, [`SecondPenny.antt`](../v2/proofs/SecondPenny.antt) | Each call stays under its cap | Two calls spend one $10.00 budget twice, and $10.01 leaves | Nothing. It is version 2 as it stands | Passing on the leftovers: `leftovers_fit` in the same file. The caller has to do it |

## Status

- **Proved:** every row. The first and last are also theorems about the exact amounts that leave.
- **Run:** the first and last, through the compiled gates in [`runner/`](../runner).
- **Assumed:** that a cleared request takes its amount plus its fee and nothing else. In the second penny, also that the owner meant both agents to share one budget.

[`verify.sh`](../verify.sh) rebuilds the two patches every time. It checks that Rattle accepts them, that the spec is untouched, and that they remove exactly the contracts listed in [`expected.txt`](expected.txt).

## Add yours

Send a PR with a patch against `v2/`, a line in `expected.txt`, and a row in the table above that says what was meant, what was proved, and what slipped through. An experiment that changes the spec needs its own folder, like `v1/`.
