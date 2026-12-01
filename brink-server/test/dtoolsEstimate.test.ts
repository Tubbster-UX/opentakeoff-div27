// The estimate is made on this server and D-Tools sends the quote: the quote
// total must match the priced bid. Invented numbers only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateVsQuote } from "../src/dtoolsTools.ts";

const bid = (baseBid: number | null, approved = false) => ({
  revision: 3,
  status: approved ? "approved" : "draft",
  ...(approved ? { approved: { revision: 3 } } : {}),
  totals: { baseBid },
});

test("estimate vs quote: match, mismatch, and the cases it cannot check", () => {
  const same = estimateVsQuote(bid(25823.03, true), 25823.4);
  assert.equal(same.differs, false, "under a dollar apart is a match");
  assert.match(same.message, /matches bid revision 3 \(approved\)/);

  const off = estimateVsQuote(bid(25823.03), 24100);
  assert.equal(off.differs, true);
  assert.equal(off.difference, -1723.03);
  assert.match(off.message, /differs from bid revision 3 .* by \$-1723\.03/);

  assert.equal(estimateVsQuote(null, 1000).differs, false);
  assert.match(estimateVsQuote(null, 1000).message, /No priced bid/);
  assert.match(estimateVsQuote(bid(null), 1000).message, /no base bid yet/);
  assert.match(estimateVsQuote(bid(1000), null).message, /no total price/);
});
