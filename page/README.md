# Where the page's facts come from

- **The gate and its proof** are [`till/`](../till). The first gate, the one that lets Mallory out, is [`till_first/`](../till_first). The five changes that Rattle refuses are the `till-` patches in [`broken/patches`](../broken/patches).
- **The totals** come from the small programs in [`mallory/`](mallory) and [`lines/`](lines). [`expected.txt`](expected.txt) says what they print, and `verify.sh` checks it.
- **The 69 bytes** sit inside those programs. [`bytes.py`](bytes.py) looks for them.
- **The 552 flips** are in [`flips/`](flips). Bit `k` is bit `k % 8` of byte `k / 8`. [`flips.json`](flips/flips.json) has three runs for each flip, with the three customers from the page. [`more.json`](flips/more.json) has the 110 flips that got the right total, on five more lines of customers.

To run the flips again, run `verify.sh` first, and then `python3 page/flips/flips.py some-new-folder`. It takes a few seconds on x86-64 Linux. 16 of the flips read whatever is in memory, so their totals change every time. I haven't tried it on an AMD processor.
