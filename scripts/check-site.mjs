// Read-only smoke test. Run against a production build, never with a user session.
import assert from "node:assert/strict";

const base = new URL(process.argv[2] || "http://127.0.0.1:3000");
const origin = "https://portofoliomaulanaihsan.my.id";
const failures = [];

async function get(path) {
  const url = new URL(path, base);
  assert.equal(url.origin, base.origin);
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
    headers: { "User-Agent": "PortfolioSiteCheck/1.0" },
  });
  assert.equal(response.status, 200, path + " HTTP " + response.status);
  return { headers: response.headers, body: await response.text() };
}

const { body: xml } = await get("/sitemap.xml");
const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert(locations.length && locations.some(loc => loc.pathname === "/"), "Sitemap beranda");
assert.equal(new Set(locations.map(loc => loc.href)).size, locations.length, "Duplikasi URL");
for (const loc of locations) {
  assert.equal(loc.origin, origin);
  assert.equal(loc.search + loc.hash, "");
  assert(!["/search", "/sitemap"].includes(loc.pathname));
}
const { body: robots } = await get("/robots.txt");
assert(robots.includes(origin + "/sitemap.xml"));
assert(robots.includes("Allow: /api/og-image"));
const { body: feed } = await get("/rss.xml");
assert(feed.includes('<atom:link href="' + origin + '/rss.xml"'));
const entries = locations.map(loc => loc.pathname);
const titles = new Set();

function attribute(tag, name) {
  const value = tag?.match(new RegExp('\\b' + name + '="([^"]*)"','i'))?.[1];
  return value?.replaceAll("&amp;", "&") || "";
}

async function check(path) {
  const { body, headers } = await get(path);
  const tags = body.match(/<(?:meta|link) [^>]*>/gi) || [];
  const meta = key => attribute(tags.find(tag =>
    attribute(tag, "property") === key || attribute(tag, "name") === key), "content");
  const canonicals = tags.filter(tag => attribute(tag, "rel") === "canonical");
  const canonical = new URL(attribute(canonicals[0], "href"));
  const title = body.match(/<title>(.*?)<\/title>/)?.[1];
  const indexed = !["/search", "/sitemap"].includes(path);

  assert.equal(canonicals.length, 1, "Canonical harus tunggal");
  assert.equal(canonical.href, origin + path, "Canonical tidak cocok");
  assert.equal(new URL(meta("og:url")).href, canonical.href);
  assert(title && !titles.has(title), "Judul kosong atau duplikat");
  titles.add(title);
  assert(meta("description").trim() && meta("og:title").trim(), "Deskripsi atau judul OG kosong");
  assert.equal(new URL(meta("og:image")).protocol, "https:");
  assert.equal(meta("og:image"), meta("twitter:image"));
  assert.equal((body.match(/<h1\b/gi) || []).length, 1, "Judul utama harus tunggal");
  assert.equal(meta("robots").includes("noindex"), !indexed);
  const schemas = [...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  assert.equal(schemas.some(data => data["@type"] === "WebSite"), path === "/");
  if (path.startsWith("/blog/")) {
    const article = schemas.find(data => data["@type"] === "BlogPosting");
    assert.equal(article?.mainEntityOfPage?.["@id"], canonical.href);
  }
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert(headers.get("content-security-policy")?.includes("object-src 'none'"));
}

const pending = [...entries, "/search", "/sitemap"];
await Promise.all(Array.from({ length: 2 }, async () => {
  while (pending.length) {
    const path = pending.shift();
    try {
      await check(path);
    } catch (error) {
      failures.push([path, error.message]);
    }
  }
}));

if (failures.length) {
  console.error(failures);
  process.exitCode = 1;
} else {
  console.log(`OK · ${entries.length} URL sitemap, 2 halaman noindex, robots.txt, dan RSS`);
}
