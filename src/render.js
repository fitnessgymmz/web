// Šablony stránek – vykreslení HTML na serveru (Cloudflare Worker)

export const DAYS = { 1: 'Pondělí', 2: 'Úterý', 3: 'Středa', 4: 'Čtvrtek', 5: 'Pátek', 6: 'Sobota', 7: 'Neděle' };
const DAYS_SHORT = { 1: 'Po', 2: 'Út', 3: 'St', 4: 'Čt', 5: 'Pá', 6: 'So', 7: 'Ne' };
const MONTHS = ['', 'ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const V = '7'; // verze CSS/JS kvůli cache

export const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const para = s => String(s || '').trim().split(/\n\s*\n/).filter(p => p.trim()).map(p => '<p>' + e(p.trim()).replace(/\n/g, '<br>\n') + '</p>').join('');
const czDate = ymd => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd || ''); return m ? `${+m[3]}. ${MONTHS[+m[2]]} ${m[1]}` : ''; };
const telHref = p => 'tel:' + String(p || '').replace(/[^\d+]/g, '');
const src = p => !p ? '' : /^(https?:|\/)/.test(p) ? p : '/' + p;
const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const img = (p, alt, cls = '') => !p
  ? `<div class="ph ${e(cls)}" role="img" aria-label="${e(alt)}"><span>foto</span></div>`
  : `<img class="${e(cls)}" src="${e(src(p))}" alt="${e(alt)}" loading="lazy">`;
const ext = 'target="_blank" rel="noopener"';
export const slug = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function pragueNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Prague', weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' })
    .formatToParts(new Date()).map(p => [p.type, p.value]));
  const dow = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday];
  return { dow, day: +parts.day, month: +parts.month, year: +parts.year };
}

function scheduleByDay(data) {
  const by = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
  for (const s of data.schedule || []) if (by[+s.day]) by[+s.day].push(s);
  for (const k in by) by[k].sort((a, b) => String(a.start).localeCompare(String(b.start)));
  return by;
}
const capacity = (s, data) => +(s.capacity || data.site.default_capacity || 10);
export function publishedPosts(data, type = null) {
  return (data.posts || []).filter(p => p.published && (!type || p.type === type)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// ---------- layout ----------
const NAV = [['/', 'index', 'Úvod'], ['/o-nas', 'o-nas', 'O nás'], ['/rozvrh', 'rozvrh', 'Rozvrh'], ['/cenik', 'cenik', 'Ceník'], ['/aktuality', 'aktuality', 'Aktuality a akce'], ['/kontakt', 'kontakt', 'Kontakt']];
const LOGO = `<span class="logo-text"><b>Fitness Gym</b><i>Martiny Zábranské</i></span>`;

export function layout(data, { page, title, seoTitle, desc, body, origin, canonical }) {
  const s = data.site;
  const full = seoTitle || ((title ? title + ' – ' : '') + s.name);
  const d = desc || s.tagline;
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(full)}</title>
<meta name="description" content="${e(d)}">
<meta property="og:title" content="${e(full)}">
<meta property="og:description" content="${e(d)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="${e(s.name)}">
${canonical ? `<link rel="canonical" href="${e(canonical)}"><meta property="og:url" content="${e(canonical)}">` : ''}
${page === 'index' && origin ? `<script type="application/ld+json">${jsonLd(data, origin)}</script>` : ''}
${s.hero_image && origin ? `<meta property="og:image" content="${e(origin + src(s.hero_image))}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,600;0,700;0,800;0,900;1,800;1,900&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css?v=${V}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">
</head>
<body class="page-${e(page)}">
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="/" aria-label="${e(s.name)} – úvod">${LOGO}</a>
    <nav class="main-nav" id="nav" aria-label="Hlavní navigace">
      ${NAV.map(([href, slug, label]) => `<a href="${href}"${slug === page ? ' aria-current="page"' : ''}>${e(label)}</a>`).join('\n      ')}
      <a class="btn btn-dark nav-cta" href="${e(s.reservation_url)}" ${ext}>Rezervovat lekci</a>
    </nav>
    <button class="nav-toggle" aria-controls="nav" aria-expanded="false" aria-label="Menu"><span></span><span></span></button>
  </div>
</header>
<main>
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="logo logo-footer" href="/">${LOGO}</a>
      <p class="muted">${e(s.tagline)}</p>
    </div>
    <div>
      <h4>Kontakt</h4>
      <p>${e(s.address)}<br>
      <a href="${e(telHref(s.phone))}">${e(s.phone)}</a><br>
      <a href="mailto:${e(s.email)}">${e(s.email)}</a></p>
    </div>
    <div>
      <h4>Otevírací doba</h4>
      ${hours(s)}
    </div>
    <div>
      <h4>Rychlé odkazy</h4>
      <p><a href="${e(s.reservation_url)}" ${ext}>Rezervační systém ↗</a><br>
      <a href="/rozvrh">Rozvrh lekcí</a><br><a href="/cenik">Ceník</a>
      ${s.facebook ? `<br><a href="${e(s.facebook)}" ${ext}>Facebook ↗</a>` : ''}
      ${s.instagram ? `<br><a href="${e(s.instagram)}" ${ext}>Instagram ↗</a>` : ''}</p>
    </div>
  </div>
  <div class="wrap footer-bottom muted">
    <span>© ${pragueNow().year} ${e(s.name)}${s.ico ? ' · IČO ' + e(s.ico) : ''}</span>
    <a href="/admin/" rel="nofollow">Administrace</a>
  </div>
</footer>
<script src="/assets/main.js?v=${V}" defer></script>
</body>
</html>`;
}

// ---------- strukturovaná data pro Google (schema.org) ----------
const SCHEMA_DAYS = { 'pondělí': 'Monday', 'úterý': 'Tuesday', 'středa': 'Wednesday', 'čtvrtek': 'Thursday', 'pátek': 'Friday', 'sobota': 'Saturday', 'neděle': 'Sunday' };
const ORDER = Object.values(SCHEMA_DAYS);
function openingHours(list) {
  const out = [];
  for (const h of list || []) {
    const t = /(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/.exec(h.time || '');
    if (!t) continue;
    const names = String(h.days || '').toLowerCase().split(/\s*[–-]\s*/).map(x => SCHEMA_DAYS[x.trim()]).filter(Boolean);
    if (!names.length) continue;
    const days = names.length === 2 ? ORDER.slice(ORDER.indexOf(names[0]), ORDER.indexOf(names[1]) + 1) : names;
    out.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: t[1].padStart(2, '0') + ':' + t[2], closes: t[3].padStart(2, '0') + ':' + t[4] });
  }
  return out;
}
function jsonLd(data, origin) {
  const s = data.site;
  const [street, rest = ''] = String(s.address || '').split(/,\s*/);
  const pc = /(\d{3}\s?\d{2})\s*(.*)/.exec(rest) || [];
  const gym = {
    '@context': 'https://schema.org', '@type': 'ExerciseGym', '@id': origin + '/#gym',
    name: s.name, url: origin + '/', telephone: s.phone, email: s.email,
    logo: origin + '/logo.png',
    description: s.tagline,
    image: s.hero_image ? origin + src(s.hero_image) : undefined,
    address: { '@type': 'PostalAddress', streetAddress: street, postalCode: pc[1], addressLocality: pc[2] || 'Brno', addressCountry: 'CZ' },
    openingHoursSpecification: openingHours(s.hours),
    priceRange: '200 Kč – 6 000 Kč',
    sameAs: [s.facebook, s.instagram].filter(Boolean)
  };
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: s.name, alternateName: ['Fitness Gym MZ', 'Fitness Martiny Zábranské'], url: origin + '/' };
  return JSON.stringify([gym, site]).replace(/</g, '\\u003c');
}

const lessonNames = (data, n = 5) => (data.lessons || []).map(l => l.name).filter(x => !/začátečník/i.test(x)).slice(0, n).join(', ');

const hours = s => `<dl class="hours">${(s.hours || []).map(h => `<dt>${e(h.days)}</dt><dd>${e(h.time)}</dd>`).join('')}</dl>`;

const postCard = p => `
<article class="card">
  <a href="/aktuality?id=${encodeURIComponent(p.id)}" class="card-link">
    ${p.image ? img(p.image, p.title, 'card-img') : ''}
    <div class="card-body${p.image ? '' : ' no-img'}">
      <p class="meta"><span class="tag tag-${e(p.type)}">${p.type === 'akce' ? 'Akce' : 'Aktualita'}</span>
        ${p.type === 'akce' && p.event_date ? e(p.event_date) : e(czDate(p.date))}</p>
      <h3>${e(p.title)}</h3>
      <p class="muted">${e(short(p.text, 140))}</p>
    </div>
  </a>
</article>`;

const cta = (title, text, buttons) => `
<section class="wrap cta">
  <h2>${title}</h2>
  <p>${text}</p>
  <div class="actions center">${buttons}</div>
</section>`;

// ---------- stránky ----------
export function home(data) {
  const s = data.site, now = pragueNow(), cap = +(s.default_capacity || 10);
  const today = scheduleByDay(data)[now.dow];
  const posts = publishedPosts(data).slice(0, 3);
  const res = `href="${e(s.reservation_url)}" ${ext}`;
  const gallery = (data.gallery || []).filter(g => g.image);
  const lessons = (data.lessons || []).filter(l => !/začátečník/i.test(l.name));
  const featured = [...lessons.filter(l => l.image), ...lessons.filter(l => !l.image)].slice(0, 3)
    .map((l, i) => ({ ...l, img: l.image || (gallery[i + 1] || gallery[i] || {}).image }));
  const prices = ((data.pricing || [])[0]?.items || []).slice(0, 3);
  const tick = [`Max ${cap} lidí na lekci`, 'Klimatizované studio', 'Pro muže i ženy', 'Kousek od centra Brna', 'Multisport', 'Studentská sleva 20 %'];
  const tickHtml = [...tick, ...tick].map(t => `<span>${e(t)}</span><i aria-hidden="true">✦</i>`).join('');
  const trainers = (data.trainers || []).slice(0, 4);
  const perWeek = (data.schedule || []).length;
  const stats = [['20+', 'let lektorské praxe'], ['max ' + cap, 'lidí na lekci'], [String((data.lessons || []).length), 'druhů lekcí'], [String(perWeek), 'lekcí každý týden']];
  return {
    page: 'index', title: '', seoTitle: s.name + ' | Skupinové lekce a fitness Brno', desc: short('Fitness studio kousek od centra Brna. ' + lessonNames(data) + ' v malých skupinách do ' + cap + ' lidí. Klimatizace, pro muže i ženy.', 160), body: `
<section class="hero2">
  ${s.hero_image ? `<img class="hero2-bg" src="${e(src(s.hero_image))}" alt="" fetchpriority="high">` : ''}
  <div class="hero2-shade"></div>
  <div class="wrap hero2-inner">
    <p class="eyebrow light"><span class="dot"></span>Fitness studio · Brno · Milady Horákové</p>
    <h1>Malá skupina.<br><em>Velký</em> výsledek.</h1>
    <p class="lead light">Skupinové lekce pro max. ${cap} lidí, klimatizované studio a lektorky, které vás znají jménem. Pro muže i&nbsp;ženy, začátečníky i&nbsp;pokročilé.</p>
    <div class="actions">
      <a class="btn btn-red" ${res}>Rezervovat lekci ↗</a>
      <a class="btn btn-ghost-light" href="/rozvrh">Rozvrh lekcí</a>
    </div>
  </div>
  <a class="scroll-cue" href="#lekce" aria-label="Posunout dolů">Scroll ↓</a>
</section>

<div class="ticker" aria-label="Proč k nám"><div class="ticker-track">${tickHtml}</div></div>

<section class="sec-dark" id="lekce">
  <div class="wrap section">
    <div class="section-head reveal">
      <div><p class="eyebrow"><span class="dot"></span>Co cvičíme</p><h2>Lekce, na které se<br>budete těšit</h2></div>
      <a class="link-arrow" href="/rozvrh">Všechny lekce a rozvrh →</a>
    </div>
    <div class="lesson-cards">
      ${featured.map((l, i) => `
      <a class="lesson-card reveal" style="--d:${i * 90}ms" href="/rozvrh#${slug(l.name)}">
        <div class="lc-media">${img(l.img, l.name, 'lc-img')}<span class="lc-num">0${i + 1}</span></div>
        <div class="lc-body">
          <h3>${e(l.name)}</h3>
          <p>${e(short(l.desc, 120))}</p>
          <span class="lc-more">Více o lekci <b>→</b></span>
        </div>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="stats">
  <div class="wrap stats-grid">
    ${stats.map(([n, t], i) => `<div class="stat reveal" style="--d:${i * 80}ms"><strong>${e(n)}</strong><span>${e(t)}</span></div>`).join('')}
  </div>
</section>

<section class="sec-paper">
  <div class="wrap split section-pad">
    <div class="reveal">
      <p class="eyebrow"><span class="dot"></span>Dnes · ${DAYS[now.dow]} ${now.day}. ${now.month}.</p>
      <h2>Dnešní lekce</h2>
      <p class="muted">Kompletní týdenní přehled najdete v rozvrhu. Místo si rezervujete online za pár vteřin.</p>
      <a class="link-arrow" href="/rozvrh">Celý rozvrh →</a>
    </div>
    <div class="reveal" style="--d:100ms">
      ${today.length ? `<ul class="lesson-list">${today.map(l => `
        <li>
          <span class="time">${e(l.start)}<small>–${e(l.end)}</small></span>
          <span class="name">${e(l.lesson)}${l.trainer ? `<small>${e(l.trainer)}</small>` : ''}</span>
          <a class="btn btn-sm btn-dark" ${res}>Rezervovat</a>
        </li>`).join('')}
      </ul>` : `<p class="empty">Dnes nemáme žádné skupinové lekce. Podívejte se na <a href="/rozvrh">rozvrh na další dny</a>.</p>`}
    </div>
  </div>
</section>

${gallery.length >= 4 ? `<section class="wrap section">
  <div class="section-head reveal">
    <div><p class="eyebrow"><span class="dot"></span>Živě ze studia</p><h2>Podívejte se k nám</h2></div>
    <a class="link-arrow" href="/o-nas#studio">Celá galerie →</a>
  </div>
  <div class="mosaic reveal">${gallery.slice(0, 5).map((g, i) => `
    <figure class="m${i}">${img(g.image, g.caption || 'Studio', 'mosaic-img')}${g.caption ? `<figcaption>${e(g.caption)}</figcaption>` : ''}</figure>`).join('')}
  </div>
</section>` : ''}

${prices.length ? `<section class="sec-dark">
  <div class="wrap section">
    <div class="section-head reveal">
      <div><p class="eyebrow"><span class="dot"></span>Ceník</p><h2>Jednoduché ceny.<br>Žádné závazky.</h2></div>
      <a class="link-arrow" href="/cenik">Celý ceník →</a>
    </div>
    <div class="price-tiles">${prices.map((p, i) => `
      <a class="price-tile reveal${i === 1 ? ' featured' : ''}" style="--d:${i * 90}ms" href="/cenik">${i === 1 ? '<span class="pt-badge">Nejoblíbenější</span>' : ''}<span class="pt-label">${e(p.label)}</span><strong>${e(p.price)}</strong>${p.sub ? `<span class="pt-sub">${e(p.sub)}</span>` : ''}<span class="pt-go">Zobrazit ceník →</span></a>`).join('')}
    </div>
    ${(data.pricing_notes || []).filter(Boolean).length ? `<p class="price-note">${data.pricing_notes.filter(Boolean).map(e).join(' <span>✦</span> ')}</p>` : ''}
  </div>
</section>` : ''}

<section class="wrap section">
  <div class="first-visit">
    <div class="reveal">
      <p class="eyebrow"><span class="dot"></span>Před první lekcí</p>
      <h2>Jdete k nám<br>poprvé?</h2>
      <p class="muted">Nemusíte mít kondici ani zkušenosti. Lektorka vám všechno ukáže a cviky přizpůsobí.</p>
      <div class="actions"><a class="btn btn-red" ${res}>Rezervovat první lekci ↗</a></div>
    </div>
    <div class="faq reveal" style="--d:100ms">
      <details open><summary>Jak se přihlásím?</summary><p>Vyberte si lekci v rozvrhu a rezervujte si místo online. Na lekci je max. ${cap} lidí, proto doporučujeme rezervovat předem.</p></details>
      <details><summary>Co si mám vzít?</summary><p>Pohodlné sportovní oblečení, čistou obuv, ručník a pití. Pomůcky ke cvičení máme ve studiu.</p></details>
      <details><summary>Zvládnu to jako začátečník?</summary><p>Ano. Lekce vedeme v malých skupinách, takže lektorka má čas opravit techniku každému. Pro úplné začátečníky máme i Pilates pro začátečníky.</p></details>
      <details><summary>Jak můžu platit?</summary><p>Jednorázovým vstupem, permanentkou, Wellness Kartou s kreditem navíc nebo kartou Multisport (virtuální). Podrobnosti najdete v <a href="/cenik">ceníku</a>.</p></details>
      <details><summary>Můžu si studio pronajmout?</summary><p>Ano, celé studio si můžete rezervovat jen pro sebe, svou partu nebo trenéra. Zavolejte na <a href="${e(telHref(s.phone))}">${e(s.phone)}</a>.</p></details>
    </div>
  </div>
</section>

${trainers.length ? `<section class="sec-dark">
  <div class="wrap section">
    <div class="section-head reveal">
      <div><p class="eyebrow"><span class="dot"></span>Lektorky</p><h2>Kdo s vámi cvičí</h2></div>
      <a class="link-arrow" href="/o-nas#lektorky">Více o lektorkách →</a>
    </div>
    <div class="team">${trainers.map((t, i) => `
      <a class="team-item reveal" style="--d:${i * 90}ms" href="/o-nas#lektorky"><div class="team-media">${img(t.photo, t.name, 'team-img')}</div><strong>${e(t.name)}</strong><span>${e(t.role)}</span></a>`).join('')}
    </div>
  </div>
</section>` : ''}

${posts.length ? `<section class="wrap section">
  <div class="section-head reveal">
    <div><p class="eyebrow"><span class="dot"></span>Novinky</p><h2>Aktuality a akce</h2></div>
    <a class="link-arrow" href="/aktuality">Všechny zprávy →</a>
  </div>
  <div class="cards reveal">${posts.map(postCard).join('')}</div>
</section>` : ''}

<section class="cta-red">
  <div class="wrap reveal">
    <h2>Připraveni<br>začít?</h2>
    <p>Vyberte si termín, vezměte si pohodlné oblečení a pití. Zbytek vyřešíme spolu.</p>
    <div class="actions center">
      <a class="btn btn-ink" ${res}>Rezervovat lekci ↗</a>
      <a class="btn btn-ghost-light" href="${e(telHref(s.phone))}">${e(s.phone)}</a>
    </div>
  </div>
</section>`
  };
}

export function about(data) {
  const s = data.site;
  const [lead, ...rest] = data.trainers || [];
  const gallery = data.gallery || [];
  return {
    page: 'o-nas', title: 'O nás', seoTitle: 'O nás a lektorky | ' + s.name + ' Brno', desc: 'Komorní fitness studio v Brně a lektorky, které vás znají jménem. Martina Zábranská a tým – přes 20 let zkušeností s lekcemi pilates, TAE-BO a kruhového tréninku.', body: `
<section class="wrap page-head">
  <p class="eyebrow">O nás</p>
  <h1>${e(s.about_title)}</h1>
</section>
<section class="wrap split about">
  <div class="prose">${para(s.about_text)}</div>
  <div>${img(s.about_image, 'Studio', 'cover tall')}</div>
</section>
<section class="band">
  <div class="wrap facts">
    <div><strong>max ${+(s.default_capacity || 10)}</strong><span>lidí na lekci</span></div>
    <div><strong>${(data.lessons || []).length}+</strong><span>druhů lekcí</span></div>
    <div><strong>klima</strong><span>po celý rok</span></div>
    <div><strong>5 min</strong><span>od centra Brna</span></div>
  </div>
</section>
${gallery.length ? `<section class="wrap section" id="studio">
  <div class="section-head"><h2>Naše studio</h2><p class="muted">Klimatizované prostory kousek od centra Brna.</p></div>
  <div class="gallery">${gallery.map(g => `
    <figure>
      <a href="${e(src(g.image))}" ${ext}>${img(g.image, g.caption || 'Studio', 'gal-img')}</a>
      ${g.caption ? `<figcaption>${e(g.caption)}</figcaption>` : ''}
    </figure>`).join('')}
  </div>
</section>` : ''}
<section class="wrap section" id="lektorky">
  <div class="section-head"><h2>Naše lektorky</h2></div>
  ${lead ? `<article class="trainer-lead">
    <div>${img(lead.photo, lead.name, 'portrait')}</div>
    <div>
      <p class="eyebrow">${e(lead.role)}</p>
      <h3>${e(lead.name)}</h3>
      <div class="prose">${para(lead.bio)}</div>
    </div>
  </article>` : ''}
  ${rest.length ? `<div class="trainers">${rest.map(t => `
    <article class="trainer">
      ${img(t.photo, t.name, 'portrait')}
      <div>
        <h3>${e(t.name)}</h3>
        <p class="role">${e(t.role)}</p>
        <div class="muted">${para(t.bio)}</div>
      </div>
    </article>`).join('')}
  </div>` : ''}
</section>
<section class="wrap legal">
  <h4>Provozovatel</h4>
  <p>${e(s.legal_name || s.name)}${s.legal_seat ? '<br>Sídlo: ' + e(s.legal_seat) : ''}${s.ico ? '<br>IČO: ' + e(s.ico) : ''}${s.legal_registry ? '<br>' + e(s.legal_registry.charAt(0).toUpperCase() + s.legal_registry.slice(1)) : ''}</p>
</section>
${cta('Přijďte se podívat', 'Vyberte si lekci, která vám sedí, a zarezervujte si místo.',
      `<a class="btn btn-dark" href="${e(s.reservation_url)}" ${ext}>Rezervovat lekci</a><a class="btn btn-line" href="/rozvrh">Rozvrh</a>`)}`
  };
}

export function schedule(data) {
  const s = data.site, by = scheduleByDay(data), today = pragueNow().dow;
  return {
    page: 'rozvrh', title: 'Rozvrh lekcí', seoTitle: 'Rozvrh lekcí | ' + s.name + ' Brno', desc: short('Aktuální týdenní rozvrh skupinových lekcí v Brně: ' + lessonNames(data, 6) + '. Max ' + (+(s.default_capacity || 10)) + ' lidí na lekci, rezervace online.', 160), body: `
<section class="wrap page-head">
  <p class="eyebrow">Rozvrh</p>
  <h1>Rozvrh lekcí</h1>
  <p class="lead">Na každou lekci je max. ${+(s.default_capacity || 10)} míst, pokud není uvedeno jinak. Místo si rezervujte předem v&nbsp;rezervačním systému.</p>
  <div class="actions"><a class="btn btn-dark" href="${e(s.reservation_url)}" ${ext}>Otevřít rezervace ↗</a></div>
</section>
<section class="wrap">
  ${(() => { const names = [...new Set((data.schedule || []).map(l => l.lesson).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'cs'));
    return names.length > 1 ? `<div class="lesson-filter" role="group" aria-label="Filtrovat podle lekce">
    <button type="button" data-filter="" aria-pressed="true">Všechny lekce</button>${names.map(n => `<button type="button" data-filter="${e(n)}" aria-pressed="false">${e(n)}</button>`).join('')}
  </div>` : ''; })()}
  <div class="day-tabs" role="tablist" aria-label="Dny v týdnu">
    ${Object.entries(DAYS_SHORT).map(([n, d]) => `<button role="tab" data-day="${n}" aria-selected="${+n === today}">${d}</button>`).join('')}
  </div>
  <div class="week">
    ${Object.entries(DAYS).map(([n, day]) => `
    <div class="day${+n === today ? ' is-today is-active' : ''}" data-day="${n}">
      <h3>${day}${+n === today ? ' <span class="today-dot">dnes</span>' : ''}</h3>
      <p class="empty filter-empty" hidden>Žádná vybraná lekce</p>
      ${!by[n].length ? '<p class="empty">Bez lekcí</p>' : by[n].map(l => `
        <a class="slot" data-lesson="${e(l.lesson)}" href="${e(s.reservation_url)}" ${ext}>
          <span class="time">${e(l.start)}–${e(l.end)}</span>
          <span class="name">${e(l.lesson)}</span>
          <span class="sub">${l.trainer ? e(l.trainer) + ' · ' : ''}max ${capacity(l, data)} osob</span>
        </a>`).join('')}
    </div>`).join('')}
  </div>
  <p class="muted small">Kliknutím na lekci přejdete do rezervačního systému. Změny rozvrhu sledujte v <a href="/aktuality">aktualitách</a>.</p>
</section>
${(data.lessons || []).length ? `<section class="wrap section">
  <div class="section-head"><h2>Co u nás cvičíme</h2></div>
  <div class="lessons">${data.lessons.map(l => `
    <article class="lesson" id="${slug(l.name)}">${l.image ? img(l.image, l.name, 'lesson-img') : ''}<h3>${e(l.name)}</h3><p class="muted">${e(l.desc)}</p></article>`).join('')}
  </div>
</section>` : ''}`
  };
}

export function pricing(data) {
  const s = data.site;
  return {
    page: 'cenik', title: 'Ceník', seoTitle: 'Ceník lekcí a permanentek | ' + s.name + ' Brno', desc: short('Ceník lekcí v Brně: ' + (data.pricing || []).map(g => g.title).join(', ') + '. ' + (data.pricing_notes || []).filter(Boolean).join(' '), 160), body: `
<section class="wrap page-head">
  <p class="eyebrow">Ceník</p>
  <h1>Jednoduché ceny, žádné závazky</h1>
  <p class="lead">Přijďte jednorázově, kupte si permanentku, nebo si nabijte Wellness Kartu a získejte kredit navíc.</p>
</section>
<section class="wrap price-groups">
  ${(data.pricing || []).map(g => `
  <div class="price-group">
    <div class="price-head">
      <h2>${e(g.title)}</h2>
      ${g.note ? `<p class="muted">${e(g.note)}</p>` : ''}
    </div>
    <ul class="price-list">${(g.items || []).map(it => `
      <li>
        <span class="label">${e(it.label)}${it.sub ? ` <em>${e(it.sub)}</em>` : ''}</span>
        <span class="dots" aria-hidden="true"></span>
        <span class="price">${e(it.price)}</span>
      </li>`).join('')}
    </ul>
  </div>`).join('')}
</section>
${(data.pricing_notes || []).filter(Boolean).length ? `<section class="wrap"><ul class="notes">${data.pricing_notes.filter(Boolean).map(n => `<li>${e(n)}</li>`).join('')}</ul></section>` : ''}
${cta('Pronájem studia', 'Chcete studio jen pro sebe? Cenu a termín domluvíme individuálně.',
      `<a class="btn btn-dark" href="${e(telHref(s.phone))}">${e(s.phone)}</a><a class="btn btn-line" href="mailto:${e(s.email)}">Napsat e‑mail</a>`)}`
  };
}

export function news(data, url) {
  const s = data.site;
  const id = url.searchParams.get('id');
  if (id) {
    const p = publishedPosts(data).find(x => x.id === id);
    if (!p) return null;
    return {
      page: 'aktuality', title: p.title, desc: short(p.text, 155), body: `
<article class="wrap post">
  <a class="link-arrow back" href="/aktuality">← Zpět na aktuality</a>
  <p class="meta"><span class="tag tag-${e(p.type)}">${p.type === 'akce' ? 'Akce' : 'Aktualita'}</span> ${e(czDate(p.date))}</p>
  <h1>${e(p.title)}</h1>
  ${p.type === 'akce' && p.event_date ? `<p class="event-date">Termín: <strong>${e(p.event_date)}</strong></p>` : ''}
  ${p.image ? img(p.image, p.title, 'post-img') : ''}
  <div class="prose">${para(p.text)}</div>
  <div class="actions"><a class="btn btn-dark" href="${e(telHref(s.phone))}">Zeptat se: ${e(s.phone)}</a></div>
</article>`
    };
  }
  const t = url.searchParams.get('typ');
  const filter = t === 'akce' || t === 'aktualita' ? t : null;
  const posts = publishedPosts(data, filter);
  const f = (href, label, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}>${label}</a>`;
  return {
    page: 'aktuality', title: 'Aktuality a akce', desc: 'Novinky z fitness studia v Brně, změny rozvrhu a připravované akce a sportovní víkendy.', body: `
<section class="wrap page-head">
  <p class="eyebrow">Aktuality a akce</p>
  <h1>Co se u nás děje</h1>
  <nav class="filters" aria-label="Filtr">
    ${f('/aktuality', 'Vše', !filter)}${f('/aktuality?typ=aktualita', 'Aktuality', filter === 'aktualita')}${f('/aktuality?typ=akce', 'Akce', filter === 'akce')}
  </nav>
</section>
<section class="wrap section-tight">
  ${posts.length ? `<div class="cards">${posts.map(postCard).join('')}</div>` : '<p class="empty">Zatím tu nic není.</p>'}
</section>`
  };
}

export function contact(data) {
  const s = data.site;
  const q = encodeURIComponent(s.address || '');
  return {
    page: 'kontakt', title: 'Kontakt', seoTitle: 'Kontakt a otevírací doba | ' + s.name, desc: 'Najdete nás na adrese ' + s.address + ', kousek od centra Brna. Telefon ' + s.phone + ', otevírací doba a mapa.', body: `
<section class="wrap page-head">
  <p class="eyebrow">Kontakt</p>
  <h1>Kde nás najdete</h1>
</section>
<section class="wrap split contact">
  <div class="contact-info">
    <div><h4>Adresa</h4><p class="big">${e(s.address)}</p><p class="muted">Pár minut od centra Brna.</p></div>
    <div><h4>Telefon</h4><p class="big"><a href="${e(telHref(s.phone))}">${e(s.phone)}</a></p></div>
    <div><h4>E‑mail</h4><p class="big"><a href="mailto:${e(s.email)}">${e(s.email)}</a></p></div>
    <div><h4>Otevírací doba</h4>${hours(s)}</div>
    <div class="actions"><a class="btn btn-dark" href="${e(s.reservation_url)}" ${ext}>Rezervovat lekci</a></div>
  </div>
  <div class="map">
    <div class="map-ph">
      <p>${e(s.address)}</p>
      <button class="btn btn-dark" type="button" data-map-src="https://maps.google.com/maps?q=${q}&amp;z=16&amp;output=embed">Zobrazit mapu</button>
      <p class="small muted">Mapa se načte z Google Maps.<br><a href="https://mapy.com/?q=${q}" ${ext}>Otevřít v Mapy.com</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=${q}" ${ext}>Google Maps</a></p>
    </div>
  </div>
</section>`
  };
}

export function notFound() {
  return {
    page: '404', title: 'Stránka nenalezena', desc: '', body: `
<section class="wrap page-head" style="padding-bottom:120px">
  <p class="eyebrow">Chyba 404</p>
  <h1>Tahle stránka tu není.</h1>
  <p class="lead">Možná se změnila adresa. Zkuste to přes menu nahoře.</p>
  <div class="actions"><a class="btn btn-dark" href="/">Na úvod</a><a class="btn btn-line" href="/rozvrh">Rozvrh</a></div>
</section>`
  };
}

// ---------- administrace ----------
export function adminLogin(error = '') {
  return `<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Administrace</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/admin/admin.css?v=${V}"></head>
<body><main class="login">
  <form method="post" action="/admin/login" class="login-box">
    <div class="logo-mark">MZ</div>
    <h1>Administrace webu</h1>
    <p class="muted">Fitness Gym Martiny Zábranské</p>
    ${error ? `<p class="err">${e(error)}</p>` : ''}
    <label>Heslo<input type="password" name="password" autofocus required autocomplete="current-password"></label>
    <button class="btn btn-dark" type="submit">Přihlásit se</button>
    <a class="muted small" href="/">← Zpět na web</a>
  </form>
</main></body></html>`;
}

export function adminApp(data, csrf, defaultPassword) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
  return `<!DOCTYPE html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Administrace – Fitness Gym Martiny Zábranské</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/admin/admin.css?v=${V}"></head>
<body>
  <header class="bar">
    <div class="bar-left"><span class="logo-mark sm">MZ</span><strong>Administrace</strong></div>
    <nav class="tabs" id="tabs"></nav>
    <div class="bar-right">
      <span id="status" class="status"></span>
      <button id="save" class="btn btn-dark" disabled>Uložit změny</button>
      <a class="btn btn-line" href="/" target="_blank">Web ↗</a>
      <a class="btn btn-line" href="/admin/api/export" title="Stáhnout zálohu obsahu">Záloha</a>
      <a class="btn btn-line" href="/admin/logout">Odhlásit</a>
    </div>
  </header>
  ${defaultPassword ? '<div class="warn">Používáte výchozí heslo. Změňte ho prosím v záložce <a href="#heslo">Heslo</a>.</div>' : ''}
  <main id="app" class="app"></main>
  <script>window.ADMIN = { data: ${json}, csrf: ${JSON.stringify(csrf)} };</script>
  <script src="/admin/admin.js?v=${V}"></script>
</body></html>`;
}
