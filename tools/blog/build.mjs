#!/usr/bin/env node
/* =====================================================================
   GoAssistance – generator bloga (bez zależności, Node 18+; kopia generatora GoDetailer)
   Uruchom z katalogu repo:  npm run blog
   Czyta:     content/blog/*.md (pliki zaczynające się od „_” są pomijane)
   Tworzy:    blog/index.html, blog/strona/N/index.html, blog/<slug>/index.html
   Aktualizuje: sitemap.xml (tylko blok między <!-- BLOG:START --> i <!-- BLOG:END -->)
   Nawigacja, stopka i kontakt są kopiowane z cennik.html – po zmianie stopki
   na podstronach wystarczy ponownie uruchomić npm run blog.
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = 'https://goassistance.pl';
const CONTENT_DIR = path.join(ROOT, 'content', 'blog');
const OUT_DIR = path.join(ROOT, 'blog');
const IMG_DIR = path.join(ROOT, 'assets', 'img', 'blog');
const PER_PAGE = 9;
const AUTHOR = 'Zespół GoAssistance';
const CATEGORIES = { awaria: 'Awaria auta', porady: 'Porady' };
const IMG = { big: [1600, 900], small: [800, 450], og: [1200, 630] };

const warnings = [];
const errors = [];
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

/* ---------- pomocnicze ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PL = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
const slugify = s => String(s).toLowerCase().replace(/[ąćęłńóśźż]/g, c => PL[c])
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const fmtDate = iso => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const norm = s => String(s || '').toLowerCase();
const json = obj => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');

/* ---------- części wspólne z cennik.html ---------- */
const source = fs.readFileSync(path.join(ROOT, 'cennik.html'), 'utf8');
function cut(html, from, to, label) {
  const a = html.indexOf(from);
  const b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`Nie znalazłem w cennik.html fragmentu: ${label}`);
  return html.slice(a, b);
}
// linki względne → od głównego katalogu (blog leży w podfolderach)
function absolutize(html) {
  return html
    .replace(/(href|src)="index\.html(#[^"]*)?"/g, (m, attr, hash) => `${attr}="/${hash || ''}"`)
    .replace(/(href|src)="(?!https?:|\/|#|tel:|mailto:|data:)([^"]+)"/g, '$1="/$2"');
}
const VERSION = (source.match(/style\.css\?v=([\w-]+)/) || [])[1] || '1';
const NAV = absolutize(cut(source, '<nav class="nav"', '</nav>', 'nawigacja') + '</nav>');
const FOOTER_RAW = absolutize(cut(source, '<!-- FOOTER CTA + MAPA -->', '<script src=', 'stopka'));
const TEL = (FOOTER_RAW.match(/href="(tel:[^"]+)">([^<]+)</) || []);
const PHONE = { href: TEL[1] || '', text: TEL[2] || '' };
if (!PHONE.href) throw new Error('Nie znalazłem numeru telefonu (tel:) w stopce cennik.html');

const ARROW = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
function bookingHref() { return '/kontakt.html'; }

// blok nad stopką na blogu = ten sam co na podstronach (telefon 24/7 + mapa)
function footer() { return FOOTER_RAW; }

function head({ title, description, canonical, ogType, image, imageAlt, robots, ld }) {
  const img = image || `${SITE}/assets/img/og-goassistance.jpg`;
  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
${robots ? `  <meta name="robots" content="${robots}">\n` : ''}
  <!-- Open Graph -->
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(imageAlt || 'GoAssistance – pomoc drogowa 24/7 w Krakowie i okolicach')}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:site_name" content="GoAssistance">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${img}">

  <meta name="theme-color" content="#141414">

  <!-- Favicon -->
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/icon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/img/icon-192.png">
  <link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/icon-180.png">

  <link rel="canonical" href="${canonical}">
  <link rel="stylesheet" href="/assets/css/style.css?v=${VERSION}">
${ld.map(o => `  <script type="application/ld+json">\n${json(o)}\n  </script>`).join('\n')}
</head>
<body>

<!-- NAVIGATION -->
${NAV}
`;
}

function tail() {
  return `
${footer()}<script src="/assets/js/main.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

const PUBLISHER = {
  '@type': 'Organization',
  name: 'GoAssistance',
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/assets/img/icon-512.png`, width: 512, height: 512 }
};
const crumbsLd = items => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: it[1] }))
});

/* ---------- nagłówek wpisu (prosty YAML) ---------- */
function parseFrontMatter(text, file) {
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) { fail(file, 'brak nagłówka --- na początku pliku'); return null; }
  const data = {}; let listKey = null; let item = null;
  const val = v => v.trim().replace(/^(["'])([\s\S]*)\1$/, '$2');
  for (const raw of m[1].split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    let mm;
    if ((mm = raw.match(/^([a-z_]+):\s*$/))) { listKey = mm[1]; data[listKey] = ''; continue; } // puste pole albo początek listy
    if ((mm = raw.match(/^([a-z_]+):\s*(.*)$/))) { data[mm[1]] = val(mm[2]); listKey = null; continue; }
    if (listKey && (mm = raw.match(/^\s*-\s+([a-z_]+):\s*(.*)$/))) {
      if (!Array.isArray(data[listKey])) data[listKey] = [];
      item = { [mm[1]]: val(mm[2]) }; data[listKey].push(item); continue;
    }
    if (listKey && item && (mm = raw.match(/^\s+([a-z_]+):\s*(.*)$/))) { item[mm[1]] = val(mm[2]); continue; }
    warn(file, `nie rozumiem linii w nagłówku: „${raw.trim()}”`);
  }
  return { data, body: m[2] };
}

/* ---------- Markdown (zakres potrzebny na blogu) ---------- */
function inline(s) {
  let out = esc(s);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => {
    const ext = /^https?:/.test(href) && !href.startsWith(SITE);
    return `<a href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${txt}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return out;
}
function imgTag(name, alt, eager, cls = '') {
  const [bw, bh] = IMG.big;
  return `<img${cls ? ` class="${cls}"` : ''} src="/assets/img/blog/${name}-1600.webp" srcset="/assets/img/blog/${name}-800.webp 800w, /assets/img/blog/${name}-1600.webp 1600w" sizes="(max-width: 860px) 100vw, 860px" width="${bw}" height="${bh}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
function markdown(md, ctx) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = []; const headings = []; const usedIds = new Set();
  let para = [];
  const flush = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const idFor = t => { let id = slugify(t) || 'sekcja'; let n = 2; while (usedIds.has(id)) id = `${slugify(t)}-${n++}`; usedIds.add(id); return id; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    if (!line.trim()) { flush(); continue; }
    if (/^#\s/.test(line)) { flush(); warn(ctx.file, 'nagłówek „# ” w treści – H1 to tytuł wpisu, użyj „## ”'); continue; }
    if ((m = line.match(/^(##|###)\s+(.+)$/))) {
      flush(); const lvl = m[1].length; const text = m[2].trim(); const id = idFor(text);
      headings.push({ lvl, text, id });
      html.push(`<h${lvl} id="${id}">${inline(text)}</h${lvl}>`); continue;
    }
    if (line.trim() === '[CTA]') { flush(); html.push(ctx.cta()); ctx.ctaCount++; continue; }
    if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
      flush(); ctx.images.push(m[2]);
      html.push(`<figure class="post-figure">${imgTag(m[2], m[1], false)}${m[1] ? `<figcaption>${inline(m[1])}</figcaption>` : ''}</figure>`); continue;
    }
    if (/^>\s?/.test(line)) {
      flush(); const block = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) block.push(lines[i++].replace(/^>\s?/, ''));
      i--;
      if (/^\[!WSKAZOWKA\]/i.test(block[0])) {
        block.shift();
        html.push(`<aside class="post-tip"><p class="post-tip__title">Wskazówka</p>${block.filter(Boolean).map(b => `<p>${inline(b)}</p>`).join('')}</aside>`);
      } else {
        html.push(`<blockquote>${block.filter(Boolean).map(b => `<p>${inline(b)}</p>`).join('')}</blockquote>`);
      }
      continue;
    }
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      flush(); const ordered = /^\s*\d/.test(line); const items = [];
      const re = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].match(re)[1]);
      i--;
      const tag = ordered ? 'ol' : 'ul';
      html.push(`<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`); continue;
    }
    if (/^\|.*\|\s*$/.test(line) && /^\|?\s*:?-{3,}/.test(lines[i + 1] || '')) {
      flush();
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const headRow = cells(line); i += 2; const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      i--;
      html.push(`<div class="table-wrap"><table><thead><tr>${headRow.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return { html: html.join('\n'), headings };
}
const plain = md => md.replace(/^\s*(#+|>|\[!\w+\]|\[CTA\]|[-*]|\d+[.)])\s*/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*|]/g, ' ');

/* ---------- wczytanie wpisów ---------- */
// Dzisiejsza data w Polsce. Wpis z późniejszą datą czeka (jak szkic) – publikuje go automat
// (.github/workflows/blog-publikacja.yml) w dniu z pola „data”. Test innego dnia: BLOG_DZIS=2026-12-28 npm run blog
const TODAY = process.env.BLOG_DZIS || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
if (!isDate(TODAY)) { console.error(`BLOG_DZIS musi mieć format RRRR-MM-DD (jest „${TODAY}”)`); process.exit(1); }
const scheduled = [];
const REQUIRED = ['tytul', 'opis', 'lead', 'data', 'kategoria', 'zdjecie', 'zdjecie_alt', 'slowo_kluczowe'];
const posts = [];
if (fs.existsSync(CONTENT_DIR)) {
  for (const name of fs.readdirSync(CONTENT_DIR).filter(n => n.endsWith('.md') && !n.startsWith('_')).sort()) {
    const file = `content/blog/${name}`;
    const parsed = parseFrontMatter(fs.readFileSync(path.join(CONTENT_DIR, name), 'utf8'), file);
    if (!parsed) continue;
    const d = parsed.data;
    if (/^(tak|true)$/i.test(d.szkic || '')) { console.log(`– pomijam szkic: ${file}`); continue; }
    const missing = REQUIRED.filter(k => !d[k]);
    if (isDate(d.data) && d.data > TODAY) {
      // zaplanowany: braki tylko jako uwaga, żeby jeden niegotowy wpis nie zablokował dzisiejszej publikacji
      console.log(`– zaplanowany na ${d.data}: ${file}`);
      if (missing.length) warn(file, `(zaplanowany na ${d.data}) brak pól: ${missing.join(', ')} – uzupełnij przed publikacją`);
      scheduled.push({ file, slug: d.slug || slugify(name.replace(/\.md$/, '')), data: d.data });
      continue;
    }
    if (missing.length) { fail(file, `brak pól: ${missing.join(', ')}`); continue; }
    if (!CATEGORIES[d.kategoria]) { fail(file, `kategoria musi być jedną z: ${Object.keys(CATEGORIES).join(', ')} (jest „${d.kategoria}”)`); continue; }
    if (!isDate(d.data)) { fail(file, 'data w formacie RRRR-MM-DD'); continue; }
    if (d.aktualizacja && !isDate(d.aktualizacja)) { fail(file, 'aktualizacja w formacie RRRR-MM-DD'); continue; }
    const slug = d.slug || slugify(name.replace(/\.md$/, ''));
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { fail(file, `slug „${slug}” – tylko małe litery bez polskich znaków, cyfry i myślniki`); continue; }
    posts.push({ file, slug, d, body: parsed.body });
  }
}
const seen = new Set();
for (const p of posts) { if (seen.has(p.slug)) fail(p.file, `slug „${p.slug}” jest już użyty`); seen.add(p.slug); }
// linki do wpisów, których jeszcze nie ma na stronie (zaplanowane albo zły adres)
const live = new Set(posts.map(p => p.slug));
for (const p of posts) {
  for (const m of p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\/?[)#?]/g)) {
    if (live.has(m[1])) continue;
    const s = scheduled.find(o => o.slug === m[1]);
    warn(p.file, s ? `link do /blog/${m[1]}/ – ten wpis wyjdzie dopiero ${s.data}, do tego dnia link nie działa`
                   : `link do /blog/${m[1]}/ – nie ma takiego wpisu`);
  }
}
posts.sort((a, b) => b.d.data.localeCompare(a.d.data) || a.d.tytul.localeCompare(b.d.tytul, 'pl'));

/* ---------- render wpisów ---------- */
for (const p of posts) {
  const { d } = p;
  p.url = `${SITE}/blog/${p.slug}/`;
  p.path = `/blog/${p.slug}/`;
  p.title = d.seo_tytul || (`${d.tytul} | GoAssistance`.length <= 60 ? `${d.tytul} | GoAssistance` : d.tytul);
  p.words = plain(p.body).split(/\s+/).filter(Boolean).length
    + (p.d.faq || []).reduce((n, f) => n + `${f.pytanie} ${f.odpowiedz}`.split(/\s+/).length, 0);
  p.minutes = Math.max(1, Math.round(p.words / 200));
  p.modified = d.aktualizacja || d.data;

  if (p.title.length > 60) warn(p.file, `<title> ma ${p.title.length} znaków (max 60) – skróć „seo_tytul”`);
  if (d.opis.length > 155) warn(p.file, `opis ma ${d.opis.length} znaków (max 155)`);
  const kw = norm(d.slowo_kluczowe);
  const firstPara = (p.body.split(/\r?\n\s*\r?\n/).find(b => b.trim() && !/^\s*(#|>|\||[-*]\s|!\[|\[CTA\])/.test(b)) || '');
  const checks = { tytule: d.tytul, opisie: d.opis, 'alt zdjęcia': d.zdjecie_alt, 'pierwszym akapicie': `${d.lead} ${firstPara}` };
  // polska odmiana: „parujące szyby” ≈ „parujących szyb” – porównujemy początki słów
  const stems = s => slugify(s).split('-').filter(w => w.length > 2).map(w => w.slice(0, Math.max(3, Math.ceil(w.length * 0.6))));
  const hasKw = txt => { const t = slugify(txt); return stems(kw).every(st => t.includes(st)); };
  for (const [where, txt] of Object.entries(checks)) if (!hasKw(txt)) warn(p.file, `słowo kluczowe „${d.slowo_kluczowe}” nie występuje w ${where}`);
  if (!hasKw(p.slug)) warn(p.file, `adres „${p.slug}” nie zawiera słowa kluczowego („${slugify(d.slowo_kluczowe)}”)`);
}

function card(p, headingTag = 'h2') {
  const { d } = p;
  return `      <article class="blog-card">
        <a class="blog-card__img" href="${p.path}" tabindex="-1" aria-hidden="true">
          <img src="/assets/img/blog/${d.zdjecie}-800.webp" width="${IMG.small[0]}" height="${IMG.small[1]}" alt="" loading="lazy" decoding="async">
        </a>
        <div class="blog-card__body">
          <p class="blog-meta"><span class="blog-meta__cat">${CATEGORIES[d.kategoria]}</span><time datetime="${d.data}">${fmtDate(d.data)}</time><span>${p.minutes} min czytania</span></p>
          <${headingTag} class="blog-card__title"><a href="${p.path}">${esc(d.tytul)}</a></${headingTag}>
          <p class="blog-card__excerpt">${esc(d.zajawka || d.opis)}</p>
          <a class="blog-card__more" href="${p.path}" aria-label="Czytaj dalej: ${esc(d.tytul)}">Czytaj dalej <span aria-hidden="true">→</span></a>
        </div>
      </article>`;
}

function inlineCta() {
  return `<aside class="post-cta" aria-label="Wezwij pomoc drogową">
  <p class="post-cta__title">Potrzebujesz pomocy na drodze?</p>
  <p>Przyjedziemy całodobowo – Kraków i okolice, A4, S7 i Zakopianka. Jeździmy osobówką, więc dojedziemy też na ciasne osiedla oraz do garaży podziemnych i wielopoziomowych.</p>
  <div class="post-cta__actions">
    <a href="${PHONE.href}" class="btn btn-primary">Zadzwoń: ${esc(PHONE.text)}</a>
    <a href="${bookingHref()}" class="btn btn-outline">Wyślij zgłoszenie</a>
    <a href="/cennik.html" class="post-cta__link">Zobacz cennik <span aria-hidden="true">→</span></a>
  </div>
</aside>`;
}

function renderPost(p) {
  const { d } = p;
  const ctx = { file: p.file, images: [], ctaCount: 0, cta: () => inlineCta() };
  const body = markdown(p.body, ctx);
  if (ctx.ctaCount === 0) warn(p.file, 'brak [CTA] w treści – wstaw go w naturalnym miejscu');
  if (ctx.ctaCount > 1) warn(p.file, `[CTA] użyty ${ctx.ctaCount} razy – zostaw jeden`);
  const faq = d.faq || [];
  if (faq.length && (faq.length < 4 || faq.length > 6)) warn(p.file, `FAQ ma ${faq.length} pytań (zalecane 4–6)`);
  for (const name of [d.zdjecie, ...ctx.images]) {
    for (const suf of ['-1600.webp', '-800.webp', ...(name === d.zdjecie ? ['-og.jpg'] : [])]) {
      if (!fs.existsSync(path.join(IMG_DIR, name + suf))) fail(p.file, `brak pliku assets/img/blog/${name}${suf} – uruchom npm run blog:zdjecia`);
    }
  }
  const related = [
    ...posts.filter(o => o !== p && o.d.kategoria === d.kategoria),
    ...posts.filter(o => o !== p && o.d.kategoria !== d.kategoria)
  ].slice(0, 3);

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: d.tytul,
      description: d.opis,
      image: [`${SITE}/assets/img/blog/${d.zdjecie}-og.jpg`, `${SITE}/assets/img/blog/${d.zdjecie}-1600.webp`],
      datePublished: d.data,
      dateModified: p.modified,
      author: { '@type': 'Organization', name: AUTHOR, url: `${SITE}/` },
      publisher: PUBLISHER,
      mainEntityOfPage: { '@type': 'WebPage', '@id': p.url },
      inLanguage: 'pl-PL',
      articleSection: CATEGORIES[d.kategoria],
      keywords: d.slowo_kluczowe,
      wordCount: p.words
    },
    crumbsLd([['Strona główna', `${SITE}/`], ['Blog', `${SITE}/blog/`], [d.tytul, p.url]])
  ];

  return head({
    title: p.title, description: d.opis, canonical: p.url, ogType: 'article',
    image: `${SITE}/assets/img/blog/${d.zdjecie}-og.jpg`, imageAlt: d.zdjecie_alt, ld
  }) + `
<main>
  <article class="post">
    <div class="container">
      <header class="post__header">
        <nav class="breadcrumbs" aria-label="Okruszki">
          <ol>
            <li><a href="/">Strona główna</a></li>
            <li><a href="/blog/">Blog</a></li>
            <li aria-current="page">${esc(d.tytul)}</li>
          </ol>
        </nav>
        <p class="blog-meta"><span class="blog-meta__cat">${CATEGORIES[d.kategoria]}</span><span>Opublikowano <time datetime="${d.data}">${fmtDate(d.data)}</time></span>${d.aktualizacja && d.aktualizacja !== d.data ? `<span>Aktualizacja <time datetime="${d.aktualizacja}">${fmtDate(d.aktualizacja)}</time></span>` : ''}<span>${p.minutes} min czytania</span><span>${AUTHOR}</span></p>
        <h1>${esc(d.tytul)}</h1>
        <p class="post__lead">${inline(d.lead)}</p>
      </header>
      <figure class="post__hero">${imgTag(d.zdjecie, d.zdjecie_alt, true)}</figure>

      <div class="post-content">
${body.html}
${faq.length ? `
<section class="post-faq" aria-labelledby="najczestsze-pytania">
<h2 id="najczestsze-pytania">Najczęstsze pytania</h2>
${faq.map(f => `<h3>${inline(f.pytanie)}</h3>\n<p>${inline(f.odpowiedz)}</p>`).join('\n')}
</section>` : ''}
      </div>
    </div>
  </article>
${related.length ? `
  <section class="post-related" aria-labelledby="przeczytaj-tez">
    <div class="container">
      <h2 id="przeczytaj-tez">Przeczytaj też</h2>
      <div class="blog-grid">
${related.map(o => card(o, 'h3')).join('\n')}
      </div>
    </div>
  </section>` : ''}
</main>
` + tail();
}

/* ---------- lista wpisów ---------- */
function renderList(pagePosts, page, pages) {
  const url = page === 1 ? `${SITE}/blog/` : `${SITE}/blog/strona/${page}/`;
  const pageHref = n => n === 1 ? '/blog/' : `/blog/strona/${n}/`;
  const empty = posts.length === 0;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Blog GoAssistance',
      description: 'Porady na wypadek awarii auta: akumulator, paliwo, koło, kluczyki – i jak wezwać pomoc drogową w Krakowie.',
      url,
      inLanguage: 'pl-PL',
      isPartOf: { '@type': 'WebSite', name: 'GoAssistance', url: `${SITE}/` },
      publisher: PUBLISHER,
      ...(pagePosts.length ? {
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: pagePosts.map((p, i) => ({ '@type': 'ListItem', position: (page - 1) * PER_PAGE + i + 1, url: p.url, name: p.d.tytul }))
        }
      } : {})
    },
    crumbsLd([['Strona główna', `${SITE}/`], ['Blog', `${SITE}/blog/`]])
  ];
  const pagination = pages > 1 ? `
    <nav class="blog-pagination" aria-label="Strony bloga">
      ${page > 1 ? `<a href="${pageHref(page - 1)}" rel="prev">← Nowsze</a>` : '<span></span>'}
      <ol>${Array.from({ length: pages }, (_, i) => i + 1).map(n => n === page
        ? `<li><span aria-current="page">${n}</span></li>`
        : `<li><a href="${pageHref(n)}">${n}</a></li>`).join('')}</ol>
      ${page < pages ? `<a href="${pageHref(page + 1)}" rel="next">Starsze →</a>` : '<span></span>'}
    </nav>` : '';

  return head({
    title: page === 1 ? 'Blog – porady na wypadek awarii auta | GoAssistance' : `Blog – strona ${page} | GoAssistance`,
    description: 'Co zrobić, gdy auto nie odpala, zabraknie paliwa albo złapiesz gumę. Porady od pomocy drogowej GoAssistance z Krakowa.',
    canonical: url, ogType: 'website',
    // pusty blog nie trafia do Google – noindex znika sam po dodaniu pierwszego wpisu
    robots: empty ? 'noindex, follow' : '',
    ld
  }) + `
<main>
  <div class="container">

    <div class="page-hero">
      <span class="section-label">Porady</span>
      <h1>Blog – porady na drodze</h1>
      <p>Co zrobić, gdy auto nie odpala, zabraknie paliwa, kluczyki zostaną w środku albo złapiesz gumę. Praktycznie, od pomocy drogowej z Krakowa.</p>
    </div>

    <section class="blog-list" aria-label="Wpisy na blogu">
${empty ? `      <div class="blog-empty">
        <p class="blog-empty__title">Pierwsze wpisy już wkrótce</p>
        <p>Przygotowujemy porady na wypadek awarii auta. W tym czasie zajrzyj do <a href="/cennik.html">cennika usług</a> albo <a href="/faq.html">najczęstszych pytań</a>.</p>
      </div>` : `      <div class="blog-grid">
${pagePosts.map(p => card(p)).join('\n')}
      </div>`}${pagination}
    </section>

  </div>
</main>
` + tail();
}

/* ---------- zapis ---------- */
if (errors.length) {
  console.error('\nBłędy – nic nie zapisano:\n  ' + errors.join('\n  '));
  process.exit(1);
}
const outputs = new Map();
const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
for (let n = 1; n <= pages; n++) {
  const rel = n === 1 ? 'index.html' : `strona/${n}/index.html`;
  outputs.set(rel, renderList(posts.slice((n - 1) * PER_PAGE, n * PER_PAGE), n, pages));
}
for (const p of posts) outputs.set(`${p.slug}/index.html`, renderPost(p));
if (errors.length) {
  console.error('\nBłędy – nic nie zapisano:\n  ' + errors.join('\n  '));
  process.exit(1);
}

// folder blog/ jest w całości generowany – czyścimy go, żeby usunięte wpisy nie zostały na stronie
fs.rmSync(OUT_DIR, { recursive: true, force: true });
for (const [rel, html] of outputs) {
  const file = path.join(OUT_DIR, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/[ \t]+$/gm, ''));
}

/* ---------- sitemap.xml ---------- */
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
const START = '<!-- BLOG:START (generuje npm run blog – nie edytuj ręcznie) -->';
const END = '<!-- BLOG:END -->';
const urlEntry = (loc, lastmod, freq, prio) =>
  `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${prio}</priority>\n  </url>`;
const entries = [];
if (posts.length) {
  entries.push(urlEntry(`${SITE}/blog/`, posts.map(p => p.modified).sort().pop(), 'weekly', '0.7'));
  for (const p of posts) entries.push(urlEntry(p.url, p.modified, 'monthly', '0.6'));
}
const block = `  ${START}\n${entries.length ? entries.join('\n') + '\n' : ''}  ${END}`;
const blockRe = /[ \t]*<!-- BLOG:START[\s\S]*?<!-- BLOG:END -->/;
sitemap = blockRe.test(sitemap) ? sitemap.replace(blockRe, block) : sitemap.replace('</urlset>', `${block}\n</urlset>`);
fs.writeFileSync(sitemapPath, sitemap);

console.log(`Blog: ${posts.length} ${posts.length === 1 ? 'wpis' : 'wpisów'}, ${pages} ${pages === 1 ? 'strona' : 'strony'} listy, sitemap zaktualizowany.`);
if (warnings.length) console.log('\nUwagi (strona wygenerowana, ale warto poprawić):\n  ' + warnings.join('\n  '));
