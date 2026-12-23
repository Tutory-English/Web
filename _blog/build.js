// Generator blog Tutory. Jalankan: node _blog/build.js
// Artikel ada di _blog/posts/*.html. Folder "_blog" tidak ikut tayang di GitHub Pages.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = "https://www.tutory-english.com";
const WA = "https://wa.me/6287762013051?text=";
const esc = s => s.replace(/&(?!amp;|lt;|gt;|quot;)/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const plain = s => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const slugify = s => plain(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BULAN = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(" ");
const tgl = d => { const [y, m, h] = d.split("-").map(Number); return `${h} ${BULAN[m - 1]} ${y}`; };
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const write = (p, s) => { p = path.join(ROOT, p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

// ---------- 1. Halaman yang sudah ada: canonical, Open Graph, link Blog ----------
const pages = fs.readdirSync(ROOT).filter(f => f.endsWith(".html"));
for (const f of pages) {
  const url = SITE + "/" + (f === "index.html" ? "" : f);
  let h = fs.readFileSync(path.join(ROOT, f), "utf8");
  h = h.replace(/\n?<!-- SEO:start -->[\s\S]*?<!-- SEO:end -->/g, "");
  const title = h.match(/<title>([\s\S]*?)<\/title>/)[1].trim(), desc = h.match(/name="description" content="([^"]*)"/)[1];
  const org = f === "index.html" ? "\n" + ld({ "@context": "https://schema.org", "@type": "EducationalOrganization", "@id": SITE + "/#organization", name: "Tutory English", url: SITE + "/", logo: SITE + "/assets/img/tutory-logo.png", telephone: "+6287762013051", sameAs: ["https://www.instagram.com/tutoryenglish/"] }) : "";
  const seo = `\n<!-- SEO:start -->\n${meta(url, title, desc, SITE + "/assets/img/blog/skor-ielts-untuk-beasiswa.jpg", "website")}${org}\n<!-- SEO:end -->`;
  h = h.replace(/(<meta name="description"[^>]*>)/, m => m + seo);
  if (!h.includes('href="/blog/"')) h = h.replace(/([ \t]*)<li><a href="learning-tools\.html"[^>]*>Learning Tools<\/a><\/li>/g, (m, s) => `${m}\n${s}<li><a href="/blog/">Blog</a></li>`);
  fs.writeFileSync(path.join(ROOT, f), h);
}
function meta(url, title, desc, img, type) {
  return `<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Tutory English">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">`;
}

// ---------- 2. Header dan footer blog diambil dari about.html supaya selalu sama ----------
const about = fs.readFileSync(path.join(ROOT, "about.html"), "utf8");
const abs = s => s.replace(/(href|src)="(?!https?:|\/|#|mailto:)([^"]+)"/g, (m, a, u) => `${a}="/${u === "index.html" ? "" : u.replace(/^index\.html#/, "#")}"`).replace(/ class="active"/g, "");
const header = abs(about.match(/<header class="site-header">[\s\S]*?<\/header>/)[0]).replace('<a href="/blog/">', '<a href="/blog/" class="active">').replace(/https:\/\/tutory-english\.github\.io\/RegistrationForm\//g, "https://tutory-team-system-2.vercel.app/registration");
const footer = abs(about.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0]);
const shell = (head, body) => `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${head}
<link rel="icon" href="/assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css">
<link rel="stylesheet" href="/assets/css/blog.css">
</head>
<body>
${header}
${body}
${footer}
<script src="/assets/js/main.js"></script>
</body>
</html>
`;

// ---------- 3. Artikel ----------
const dir = path.join(__dirname, "posts");
const posts = fs.readdirSync(dir).filter(f => f.endsWith(".html")).map(f => {
  const raw = fs.readFileSync(path.join(dir, f), "utf8"), m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*([\s\S]*)$/);
  if (!m) throw new Error("Meta tidak ada: " + f);
  const p = JSON.parse(m[1]); p.slug = f.slice(0, -5); p.body = m[2].trim();
  p.url = `${SITE}/blog/${p.slug}/`; p.img = `/assets/img/blog/${p.slug}.jpg`;
  if (!fs.existsSync(path.join(ROOT, p.img))) throw new Error("Gambar tidak ada: " + p.img);
  p.menit = Math.max(1, Math.round(plain(p.body).split(" ").length / 200));
  return p;
}).sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
const card = p => `<article class="post-card">
  <a class="post-card-img" href="/blog/${p.slug}/" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" width="1200" height="630" loading="lazy"></a>
  <div class="post-card-body"><span class="post-cat">${esc(p.category)}</span>
  <h2><a href="/blog/${p.slug}/">${esc(p.h1)}</a></h2>
  <p>${esc(p.description)}</p>
  <div class="post-meta">${tgl(p.updated)} · ${p.menit} menit baca</div></div>
</article>`;
const wa = p => WA + encodeURIComponent(`Halo kak, saya baca artikel "${p.h1}" dan mau konsultasi kelas IELTS di Tutory English`);

for (const p of posts) {
  const toc = [];
  const body = p.body.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, t) => { const id = slugify(t); toc.push([id, t]); return `<h2 id="${id}">${t}</h2>`; });
  const parts = body.split(/(?=<h2 )/), mid = Math.floor(parts.length / 2);
  parts.splice(mid, 0, `<aside class="inline-cta"><div><strong>${esc(p.cta.title)}</strong><span>${esc(p.cta.text)}</span></div><a class="btn btn-primary" href="${wa(p)}" target="_blank" rel="noopener">Chat Admin</a></aside>\n`);
  const rel = p.related.map(s => { const r = posts.find(x => x.slug === s); if (!r) throw new Error("Related tidak ada: " + s); return r; });
  const head = `<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${meta(p.url, p.title, p.description, SITE + p.img, "article")}
<meta property="article:published_time" content="${p.published}">
<meta property="article:modified_time" content="${p.updated}">
${ld({ "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", headline: p.h1, description: p.description, image: SITE + p.img, datePublished: p.published, dateModified: p.updated, inLanguage: "id-ID", mainEntityOfPage: p.url, author: { "@type": "Organization", name: "Tim Tutory English", url: SITE + "/about.html" }, publisher: { "@type": "Organization", "@id": SITE + "/#organization", name: "Tutory English", logo: { "@type": "ImageObject", url: SITE + "/assets/img/tutory-logo.png" } } },
    { "@type": "BreadcrumbList", itemListElement: [["Home", SITE + "/"], ["Blog", SITE + "/blog/"], [p.h1, p.url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }] })}`;
  write(`blog/${p.slug}/index.html`, shell(head, `<main class="post">
<div class="post-head container">
  <nav class="post-crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a> / <span>${esc(p.category)}</span></nav>
  <h1>${esc(p.h1)}</h1>
  <div class="post-meta">Oleh <a href="/about.html">Tim Tutory English</a> · Diperbarui <time datetime="${p.updated}">${tgl(p.updated)}</time> · ${p.menit} menit baca</div>
  <img class="post-cover" src="${p.img}" alt="${esc(p.imageAlt)}" width="1200" height="630" fetchpriority="high">
</div>
<div class="container post-layout">
<nav class="post-toc" aria-label="Daftar isi"><details open><summary>Daftar isi</summary><ol>${toc.map(([i, t]) => `<li><a href="#${i}">${t}</a></li>`).join("")}</ol></details></nav>
<article class="post-body">
${parts.join("")}
<div class="post-sources"><h2>Sumber resmi</h2><ul>${p.sources.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("")}</ul></div>
</article>
</div>
<section class="container post-end"><div class="cta-band"><h2>${esc(p.cta.title)}</h2><p>${esc(p.cta.text)}</p><div class="hero-cta"><a class="btn btn-white" href="${wa(p)}" target="_blank" rel="noopener">Chat Admin</a><a class="btn btn-ghost-white" href="/programs.html">Lihat Program</a></div></div></section>
<section class="section-soft"><div class="container"><div class="section-head"><h2>Baca juga</h2></div><div class="post-grid">${rel.map(card).join("\n").replace(/<h2>/g, "<h3>").replace(/<\/h2>/g, "</h3>")}</div></div></section>
</main>`));
}

// ---------- 4. Halaman daftar artikel ----------
const bt = "Blog Beasiswa dan IELTS untuk Pelajar | Tutory English", bd = "Info beasiswa luar negeri terbaru, panduan daftar, dan skor IELTS yang dibutuhkan. Semua dicek ke sumber resmi oleh Tim Tutory English.";
write("blog/index.html", shell(`<title>${bt}</title>
<meta name="description" content="${bd}">
${meta(SITE + "/blog/", bt, bd, SITE + posts[0].img, "website")}
${ld({ "@context": "https://schema.org", "@type": "Blog", name: "Blog Tutory English", url: SITE + "/blog/", inLanguage: "id-ID", blogPost: posts.map(p => ({ "@type": "BlogPosting", headline: p.h1, url: p.url, datePublished: p.published })) })}`,
`<main>
<section class="page-banner"><div class="container"><div class="breadcrumb"><a href="/">Home</a> / Blog</div><h1>Blog Beasiswa &amp; IELTS</h1><p>Info beasiswa, panduan daftar, dan skor IELTS yang kamu butuhkan. Dicek ke sumber resminya.</p></div></section>
<section><div class="container"><div class="post-grid">${posts.map(card).join("\n")}</div></div></section>
</main>`));

// ---------- 5. Sitemap dan robots ----------
// Halaman yang tidak dilink dari mana pun di website, sengaja tidak didaftarkan ke Google
const SKIP = ["index.html", "class-grammar-class.html", "class-ielts-chevening-essay.html", "class-ielts-scholarship.html"];
const urls = [[SITE + "/"], ...pages.filter(f => !SKIP.includes(f)).map(f => [`${SITE}/${f}`]), [SITE + "/blog/", posts.map(p => p.updated).sort().pop()], ...posts.map(p => [p.url, p.updated])];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Selesai: ${posts.length} artikel, ${urls.length} URL di sitemap`);
