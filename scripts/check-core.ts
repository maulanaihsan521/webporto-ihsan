import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { canonicalUrl } from "../src/lib/canonical";
import { SITE_URL } from "../src/lib/site-config";
import { validateCsrf } from "../src/lib/security";
import { holdingInput, watchInput } from "../src/lib/market-input";

test("Canonical URLs use the configured host and drop fragments", () => {
  const path = "/blog/cerita";
  const local = SITE_URL + path;
  assert.equal(canonicalUrl(null, path), local);
  assert.equal(canonicalUrl("  ", path), local);
  assert.equal(canonicalUrl(path + "#konten", path), local);
  assert.equal(canonicalUrl("https://example.org/artikel#baca", path), "https://example.org/artikel");
  assert.equal(canonicalUrl("mailto:name@example.org", path), local);
  assert.equal(canonicalUrl("//example.org", path), local);
});

test("Read-only requests and explicitly trusted writes", () => {
  const request = (method: string, headers: Record<string,string>) =>
    new NextRequest(SITE_URL + "/example", { method, headers });
  assert(validateCsrf(request("GET", {})));
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    assert(validateCsrf(request(method, { origin: SITE_URL })));
    assert(validateCsrf(request(method, { referer: SITE_URL + "/example" })));
    assert(!validateCsrf(request(method, {})));
    assert(!validateCsrf(request(method, { origin: "https://example.invalid" })));
    assert(!validateCsrf(request(method, { origin: "null", referer: SITE_URL })));
  }
});

test("Market form data is trimmed and empty or non-numeric fields are rejected", () => {
  const asset = { symbol: " SAMPLE ", name: "Contoh", type: "STOCK" };
  assert.equal(watchInput.parse(asset).symbol, "SAMPLE");
  assert(!watchInput.safeParse({ ...asset, symbol: "   " }).success);
  assert(!watchInput.safeParse({ ...asset, type: "unknown" }).success);
  const valid = { ...asset, quantity: 0.125, buyPrice: 2, currentPrice: 0 };
  assert(holdingInput.safeParse(valid).success);
  for (const quantity of [undefined, "", null, Infinity, NaN]) {
    assert(!holdingInput.safeParse({ ...valid, quantity }).success);
  }
});
