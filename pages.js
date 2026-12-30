// ===== Google-ის გვერდები =====
// თითო პროდუქტს თავისი გვერდი აქვს: g/<id>.html. ამ ფაილს იყენებს ადმინ პანელი (გამოქვეყნებისას ავტომატურად)
// და შეიძლება ხელითაც: node pages.js
(function (root) {
  'use strict';
  const SITE = 'https://xboxspacegeorgia.com';
  const PHONE = '+995571406633';
  const GN = { action: 'ექშენი', adventure: 'სათავგადასავლო', racing: 'რბოლა', sports: 'სპორტული', football: 'ფეხბურთი', fighting: 'ორთაბრძოლა', shooter: 'შუტერი', rpg: 'RPG', openworld: 'ღია სამყარო', strategy: 'სტრატეგია', family: 'საოჯახო', coop: 'მეგობართან ერთად', horror: 'ჰორორი', simulation: 'სიმულატორი' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const gel = n => (+n).toFixed(2).replace(/\.00$/, '') + ' ₾';
  const kind = p => p.cats.includes('gamepass') ? 'gamepass' : (p.cats.includes('controllers') || p.cats.includes('accessories')) ? 'accessories' : 'games';
  const KN = { games: 'თამაშები', gamepass: 'Game Pass', accessories: 'აქსესუარები' };
  const okId = id => /^[a-z0-9][a-z0-9-]*$/.test(id);
  const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
  const ld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
  const thumb = src => /^img\/(?!t\/)[^?]+\.(webp|jpg)$/.test(src || '') ? 'img/t/' + src.slice(4) : src;
  const live = P => P.filter(p => !p.hidden && p.name && p.price > 0 && okId(p.id));

  const head = o => `<!DOCTYPE html>
<html lang="ka">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.url}">
<meta name="theme-color" content="#120914">
<meta property="og:type" content="${o.type}">
<meta property="og:site_name" content="XBOX SPACE GEORGIA">
<meta property="og:locale" content="ka_GE">
<meta property="og:title" content="${esc(o.ogTitle || o.title)}">
<meta property="og:description" content="${esc(o.ogDesc || o.desc)}">
<meta property="og:url" content="${o.url}">
<meta property="og:image" content="${esc(o.image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../img/crest.webp">
<link rel="stylesheet" href="../g.css">
${o.ld.map(ld).join('\n')}
</head>
<body>
<header class="gTop"><a class="gBrand" href="../"><img src="../img/crest.webp" alt="" width="44" height="36"><b>XBOX SPACE<small>GEORGIA</small></b></a><a class="gAll" href="./">ყველა პროდუქტი</a></header>`;
  const foot = `<footer class="gFoot"><p>XBOX SPACE GEORGIA — Xbox-ის ონლაინ მაღაზია საქართველოში</p><p><a href="tel:${PHONE}">+995 571 40 66 33</a> · <a href="https://wa.me/${PHONE.slice(1)}">WhatsApp</a> · <a href="../">მთავარი გვერდი</a></p></footer>
</body>
</html>
`;
  const item = p => `<a class="gCard" href="${p.id}.html"><span class="gIm"><img src="../${esc(thumb(p.card || p.img))}" alt="${esc(p.name)}" loading="lazy" decoding="async"${p.card ? ' class="cut"' : ''}></span><b>${esc(p.name)}</b><span class="gP">${gel(p.price)}${p.old ? ` <s>${gel(p.old)}</s>` : ''}</span></a>`;

  function page(p, P, og) {
    const k = kind(p), url = `${SITE}/g/${p.id}.html`, g = (p.genre || []).filter(x => GN[x]);
    const image = `${SITE}/${og && og.has(p.id) ? `img/og/${p.id}.jpg` : p.img}`;
    const about = p.about || p.desc || '';
    const xb = /xbox/i.test(p.name) ? '' : ' Xbox';
    const deliv = p.physical ? 'ფიზიკური ნივთი მიწოდებით' : 'ციფრული პროდუქტი';
    const rel = P.filter(q => q.id !== p.id && kind(q) === k).map(q => [q, (q.genre || []).filter(x => g.includes(x)).length + (q.top ? .5 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
    const offer = { '@type': 'Offer', url, price: String(p.price), priceCurrency: 'GEL', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'XBOX SPACE GEORGIA' } };
    return head({
      title: `${p.name}${xb} — ფასი ${gel(p.price)} | XBOX SPACE GEORGIA`, ogTitle: `${p.name} — XBOX SPACE GEORGIA`, ogDesc: cut(p.desc || about, 158),
      desc: cut(`იყიდე ${p.name}${xb} საქართველოში — ${gel(p.price)}. ${p.desc || about}`, 158), url, image, type: 'product',
      ld: [
        { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: cut(about, 800), image: [image, `${SITE}/${p.img}`].filter((x, i, a) => a.indexOf(x) === i), sku: p.id, category: KN[k], offers: offer },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['მთავარი', SITE + '/'], ['ყველა პროდუქტი', SITE + '/g/'], [p.name, url]].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) }]
    }) + `
<main class="gMain">
  <nav class="gCrumb"><a href="../">მთავარი</a> / <a href="./#${k}">${KN[k]}</a> / <span>${esc(p.name)}</span></nav>
  <article class="gHero">
    <div class="gMedia"><img class="gBlur" src="../${esc(thumb(p.img))}" alt="" aria-hidden="true"><img class="gImg" src="../${esc(p.img)}" alt="${esc(p.name)} — Xbox" fetchpriority="high"></div>
    <div class="gInfo">
      <h1>${esc(p.name)}</h1>
      <p class="gTags"><span>${esc(p.platform)}</span>${g.map(x => `<span>${GN[x]}</span>`).join('')}</p>
      <p class="gLead">${esc(p.desc)}</p>
      <p class="gPrice"><b>${gel(p.price)}</b>${p.old ? ` <s>${gel(p.old)}</s>` : ''}</p>
      <div class="gBtns"><a class="gBtn main" href="../#p/${p.id}">შეკვეთა საიტზე</a><a class="gBtn" href="https://wa.me/${PHONE.slice(1)}?text=${encodeURIComponent('გამარჯობა! მაინტერესებს: ' + p.name)}">WhatsApp</a></div>
      <p class="gNote">${deliv} · გადახდა ლარში</p>
    </div>
  </article>
  ${p.about ? `<section class="gAbout"><h2>${k === 'games' ? 'თამაშის შესახებ' : 'პროდუქტის შესახებ'}</h2><p>${esc(p.about)}</p></section>` : ''}
  ${rel.length ? `<section class="gRel"><h2>მსგავსი პროდუქტები</h2><div class="gGrid">${rel.map(item).join('')}</div></section>` : ''}
</main>
${foot}`;
  }
  function list(P) {
    const url = SITE + '/g/';
    return head({ title: 'ყველა Xbox თამაში, Game Pass და აქსესუარი — ფასები | XBOX SPACE GEORGIA', desc: `Xbox თამაშები, Game Pass და აქსესუარები საქართველოში: ${P.length} პროდუქტი ფასებით ლარში. შეუკვეთე ონლაინ.`, url, image: SITE + '/img/og/site-3.jpg', type: 'website',
      ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: P.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/g/${p.id}.html`, name: p.name })) }] }) + `
<main class="gMain"><nav class="gCrumb"><a href="../">მთავარი</a> / <span>ყველა პროდუქტი</span></nav>
<h1 class="gH1">Xbox თამაშები, Game Pass და აქსესუარები</h1>
${['games', 'gamepass', 'accessories'].map(k => { const l = P.filter(p => kind(p) === k); return l.length ? `<section class="gRel" id="${k}"><h2>${KN[k]}</h2><div class="gGrid">${l.map(item).join('')}</div></section>` : ''; }).join('\n')}
</main>
${foot}`;
  }
  const sitemap = P => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/g/', '/news.html', '/reviews/', ...P.map(p => `/g/${p.id}.html`)].map(u => `<url><loc>${SITE}${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`;
  // products → { ფაილის გზა: შიგთავსი }. ogIds = იმ პროდუქტების id, რომლებსაც img/og/<id>.jpg აქვს
  function build(products, ogIds) {
    const P = live(products), og = new Set(ogIds || []), out = {};
    P.forEach(p => { out[`g/${p.id}.html`] = page(p, P, og); });
    out['g/index.html'] = list(P); out['sitemap.xml'] = sitemap(P);
    return out;
  }
  root.XSGPages = { build };

  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    const fs = require('fs'), path = require('path'), dir = __dirname;
    global.window = {}; require('./products.js');
    const og = fs.existsSync(path.join(dir, 'img/og')) ? fs.readdirSync(path.join(dir, 'img/og')).map(f => f.replace(/\.jpg$/, '')) : [];
    const out = build(window.PRODUCTS, og);
    fs.mkdirSync(path.join(dir, 'g'), { recursive: true });
    fs.readdirSync(path.join(dir, 'g')).forEach(f => { if (f.endsWith('.html') && !out['g/' + f]) fs.unlinkSync(path.join(dir, 'g', f)); });
    Object.entries(out).forEach(([f, c]) => fs.writeFileSync(path.join(dir, f), c));
    console.log(Object.keys(out).length + ' files');
  }
})(typeof window !== 'undefined' ? window : globalThis);
