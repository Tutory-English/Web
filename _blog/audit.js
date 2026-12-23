// Audit SEO teknis lokal, mirip Site Audit. Jalankan: node _blog/audit.js
const fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), S = "https://www.tutory-english.com";
const urls = [...fs.readFileSync(R + "/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const file = u => { let p = decodeURIComponent(new URL(u).pathname); return path.join(R, p.endsWith("/") ? p + "index.html" : p); };
const err = [], warn = [], linked = new Set(), T = {}, D = {};
for (const u of urls) {
  const n = u.replace(S, ""), h = fs.readFileSync(file(u), "utf8"), g = r => (h.match(r) || [])[1];
  const dec = s => (s || "").replace(/&amp;/g, "&").trim(), t = dec(g(/<title>([\s\S]*?)<\/title>/)), d = dec(g(/name="description" content="([^"]*)"/));
  if (!t) err.push(n + " tanpa title"); if (t.length > 60) warn.push(`${n} title ${t.length} huruf`);
  if (!d) err.push(n + " tanpa deskripsi"); if (d.length > 160 || d.length < 70) warn.push(`${n} deskripsi ${d.length} huruf`);
  if (T[t]) err.push(`${n} title sama dengan ${T[t]}`); T[t] = n; if (D[d]) err.push(`${n} deskripsi sama dengan ${D[d]}`); D[d] = n;
  if (g(/rel="canonical" href="([^"]*)"/) !== u) err.push(n + " canonical salah");
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) err.push(n + " jumlah H1 bukan 1");
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) err.push(n + " gambar tanpa alt");
  for (const m of h.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { err.push(n + " JSON-LD rusak"); }
  const clean = h.replace(/<!--[\s\S]*?-->/g, "");
  for (const m of clean.matchAll(/(?:href|src)="([^"]+)"|url\(['"]?([^'")]+)/g)) {
    const raw = m[1] || m[2]; if (/^(data:|mailto:|tel:|#$|javascript:)/.test(raw)) continue;
    let x; try { x = new URL(raw.replace(/&amp;/g, "&"), u); } catch { continue; }
    if (x.origin !== S) continue; const f = file(x.href);
    if (!fs.existsSync(f)) { err.push(`${n} link/file rusak: ${raw}`); continue; }
    if (x.origin + x.pathname !== u) linked.add(x.origin + x.pathname.replace(/\/index\.html$/, "/"));
    if (x.hash.length > 1 && f.endsWith(".html") && !new RegExp(`id="${x.hash.slice(1)}"`).test(fs.readFileSync(f, "utf8"))) warn.push(`${n} anchor tidak ada: ${raw}`);
  }
}
for (const u of urls) if (!linked.has(u)) warn.push("Tidak ada link masuk: " + u.replace(S, ""));
console.log(`${urls.length} halaman\nERROR ${err.length}\n${[...new Set(err)].join("\n")}\n\nPERINGATAN ${warn.length}\n${[...new Set(warn)].join("\n")}`);
