// Each of the 552 bits of the gate, flipped in the real program and run three times on a real chip: the total it gave when
// Mallory's $9.99 + 2c, then $4.20 + 1c, then $3.00 + 2c stood in line. The gate as proved says 723. Bit k is bit k % 8 of byte k / 8.
// "odd" means the total changed from run to run, and "huge" means it changed but was over $10.00 every time.
const FLIPS = `723 723 723 crash crash crash crash crash huge 723 crash huge huge huge crash huge huge huge huge huge huge huge crash huge
0 723 0 723 crash 0 crash crash 723 723 crash 0 0 0 crash 0 0 0 0 0 0 0 crash crash
723 723 0 723 crash crash crash crash 0 0 crash crash crash crash crash 0 0 0 0 0 0 0 crash crash
0 723 723 723 crash crash crash crash 723 0 crash 0 0 0 0 loop 723 723 723 723 0 0 crash crash
0 0 723 0 crash crash crash crash 723 723 723 723 723 723 723 723 842 723 loop 723 crash crash loop crash
crash crash crash crash crash crash crash loop 723 0 0 loop loop loop crash crash loop 0 0 0 0 0 0 0
844 723 723 723 crash 871 843 crash 723 crash crash crash crash crash crash 998 421 843 843 422 723 723 crash crash
843 0 0 crash crash crash 723 723 5 crash 34 723 crash crash crash crash 444 34 crash 14 34 858 crash 0
crash crash crash 34 10 34 304 crash crash crash crash 428 crash crash 425 4 999 odd 306 723 crash crash crash crash
723 999 crash 999 crash crash crash 729 crash crash crash loop 999 999 crash crash crash crash crash 421 crash crash 840 720
300 300 300 840 1000 720 999 999 0 723 1724 723 crash crash crash crash 1724 1724 crash 1724 crash crash crash 1724
1724 0 0 1724 1302 crash crash crash 723 723 723 723 crash crash crash crash 723 18446744073709549339 crash 0 723 723 0 crash
723 0 723 723 302 723 crash crash 723 723 421 723 crash crash 723 crash 723 0 crash 0 18446744073709549764 18446744073709549763 0 crash
723 0 723 0 723 723 crash crash 0 0 723 723 crash crash crash crash 723 723 723 723 723 723 723 723
0 723 1724 723 crash crash crash crash 1724 18446744073709549764 crash 1724 1724 1724 1724 1302 1724 1724 1724 1724 5 huge crash crash
1724 723 1724 723 crash crash crash crash 723 1001 crash 0 18446744073709550900 18446744073709550900 crash crash 1724 0 1724 1724 0 0 crash crash
1001 0 723 723 crash crash crash crash 303 crash crash 302 crash 723 crash crash 1140 723 720 723 crash crash crash crash
723 720 crash 723 725 0 crash 1000 725 huge huge 720 420 720 crash crash 1000 723 0 723 crash crash crash crash
211 0 crash 431 723 0 crash loop huge 5 0 0 0 0 crash crash 842 723 loop 723 crash crash crash crash
723 842 crash 421 crash crash crash 421 842 421 421 842 842 842 crash crash 421 723 421 723 crash crash crash crash
723 421 crash 421 842 842 421 crash 723 723 723 723 421 421 crash crash 421 421 723 723 crash crash 422 crash
723 723 421 723 crash 844 crash crash 3 723 1 723 crash crash crash crash 211 1 crash crash crash crash crash 723
1 279 0 1 1 crash crash crash 723 723 723 crash crash crash crash crash crash crash crash crash crash crash crash crash`.split(/\s+/);
// The flips that say 723 then met five more lines of customers, three runs each. This is the first line that a flip got wrong.
const LINES = ['$9.98 + 2¢, a perfect fit', 'a fee of about $92.2 quadrillion', 'a price of about $92.2 quadrillion', '$5.00, then $4.99 + 1¢', 'six customers in a row'];
const LATER = {48:1,74:5,106:2,107:2,108:2,109:2,110:2,111:2,211:2,216:2,272:1,274:5,280:5,284:5,285:5,288:1,290:5,291:5,293:5,296:3,299:3,302:3,304:3,312:5,314:5,316:3,317:3,323:3,328:3,329:3,330:3,331:3,332:3,333:3,334:3,335:3,363:2,368:2,386:1,387:2,411:1,499:5,527:1};
