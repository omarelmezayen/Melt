/* MELT · the shared runtime for every page.
   Product data, the site chrome (nav, phone menu, cart drawer, footer), search, the cart, product cards,
   and the section behaviours (melting edges, reveals, questions). Pages add their own script after this one
   and reach everything through window.MELT.
   The site is one page (index.html): every time a page of it opens, the router there runs MELT_BOOT() afresh, the
   way a page load used to run this file, and keeps what it returns as window.MELT. */
window.MELT_BOOT = () => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // the page's options: the address's own (?still, ?skip) plus the route's (#/product?f=kinder)
  const params = new URLSearchParams(location.search);
  if (window.MELT_ROUTE) new URLSearchParams(MELT_ROUTE.query).forEach((v, k) => params.set(k, v));
  // calm: the system asks for less motion, the address says ?still, or the footer's motion switch is off
  const MOTION_OFF = (() => { try { return localStorage.getItem('melt-motion') === 'off'; } catch (err) { return false; } })();
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('still') || MOTION_OFF;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (CALM) document.documentElement.classList.add('calm');
  const PAGE = document.body.dataset.page || 'home';
  const HOME = PAGE === 'home' ? '' : 'index.html';
  // every page is a route of the one-page site: shop.html?cat=x → #/shop?cat=x, index.html#faq (or #faq) → #/#faq.
  // The address's own ?still / ?skip stay put as you move around, so review modes carry across pages by themselves.
  const link = (href) => {
    const m = /^([\w-]+)\.html(\?[^#]*)?(#.*)?$/.exec(href) || /^()()(#[\w-]+)$/.exec(href);
    return m ? '#/' + (m[1] === 'index' ? '' : m[1]) + (m[2] || '') + (m[3] || '') : href;
  };

  /* ───────── The catalog ─────────
     Built to grow: every list on the site (shop filters, best sellers, the menu, search) reads from here, so a new
     product is one more entry below. Categories marked live:false show as "coming soon" (the brief: sweet and
     savory frozen products are planned). rank and badge are demo values until there's real sales data. */
  const CATS = [
    { id: 'cookie-dough', name: 'Cookie dough', icon: 'mi-tray', live: true, color: '#D71920', colorDeep: '#9A0F16', blurb: 'Filled, frozen, and baked in its own tray.' },
    { id: 'sweet', name: 'Something sweet', icon: 'mi-cupcake', live: false, blurb: 'More desserts for the freezer.' },
    { id: 'savory', name: 'Something savory', icon: 'mi-pie', live: false, blurb: 'Dinner, ready in minutes.' },
  ];
  const PACKS = [{ id: 'box', name: 'Single box', icon: 'mi-box' }, { id: 'bundle', name: 'Bundle', icon: 'mi-gift' }];
  const NOTES = [{ id: 'chocolate', name: 'Chocolatey' }, { id: 'nutty', name: 'Nutty' }, { id: 'creamy', name: 'Creamy' }, { id: 'caramel', name: 'Caramel' }, { id: 'salty', name: 'Sweet & salty' }];
  const ING ={ chunk: 'assets/ing-chunk.webp', hazel: 'assets/ing-hazel.webp', kinder: 'assets/ing-kinder.webp', toffee: 'assets/ing-toffee.webp', pretzel: 'assets/ing-pretzel.webp' };
  const BOX_H = { nutella: 555, kinder: 588, toffee: 568 };
  const F = [
    { key: 'nutella', name: 'OG Nutella', no: '01', cat: 'cookie-dough', pack: 'box', notes: ['chocolate', 'nutty'], rank: 1, badge: 'Best seller', tag: 'The original', word: 'Nutella', lines: ['Made to', 'melt.'],
      desc: 'Chocolate-chip cookie dough with a gooey Nutella® center.',
      long: 'Our original. Chocolate-chip cookie dough wrapped around a gooey Nutella® center, frozen in its own tray and ready to bake whenever the craving hits.',
      short: 'Gooey Nutella® center · 3 × 140 g', meta: '3 trays · 140 g each · Bake 8–11 min',
      price: 395, band: '#4A2416', deep: '#2E140B', cardDeep: '#3D1D11', tray: 'assets/tray-nutella.webp', thumb: 'assets/thumb-nutella.webp', trayLg: 'assets/tray-nutella-lg.webp', photo: 'assets/photo-nutella', hero: 'assets/hero-nutella', heroH: 672, trayH: 760, close: 'assets/pull-nutella.webp',
      filling: 'Nutella® hazelnut spread', mixins: 'Chocolate chips', allergens: 'Wheat (gluten), milk, hazelnuts and soy',
      ing: ['hazel', 'chunk'], words: 'og nutella hazelnut chocolate spread classic chip',
      set: ['hazel', 'chunk', 'chunk', 'hazel', 'chunk', 'hazel', 'hazel', 'chunk', 'chunk', 'hazel', 'chunk', 'hazel'] },
    // Kinder® Chocolate fingers (the milk chocolate bars with the milky center), not Kinder Bueno: the client's correction
    { key: 'kinder', name: 'Kinder', no: '02', cat: 'cookie-dough', pack: 'box', notes: ['chocolate', 'creamy'], rank: 3, tag: 'Kinder inside', word: 'Kinder', lines: ['Kinder', 'inside.'],
      desc: 'Chocolate-chip cookie dough with Kinder® Chocolate fingers baked in.',
      long: 'Chocolate-chip cookie dough loaded with Kinder® Chocolate fingers, the milk chocolate with the creamy milky center. Bake it from frozen and dig in while it is still warm.',
      short: 'Kinder® Chocolate fingers · 3 × 140 g', meta: '3 trays · 140 g each · Bake 8–11 min',
      price: 395, band: '#7A3F24', deep: '#4E2414', cardDeep: '#6A3520', tray: 'assets/tray-kinder.webp', thumb: 'assets/thumb-kinder.webp', trayLg: 'assets/tray-kinder-lg.webp', photo: 'assets/photo-kinder', hero: 'assets/hero-kinder', heroH: 730, trayH: 760, close: 'assets/pull-kinder.webp',
      filling: 'Kinder® Chocolate fingers', mixins: 'Chocolate chips', allergens: 'Wheat (gluten), milk and soy',
      ing: ['kinder', 'chunk'], words: 'kinder chocolate fingers milk cream creamy milky',
      set: ['kinder', 'chunk', 'kinder', 'chunk', 'kinder', 'kinder', 'chunk', 'kinder', 'kinder', 'chunk', 'chunk', 'kinder'] },
    { key: 'toffee', name: 'Pretzel & Toffee', no: '03', cat: 'cookie-dough', pack: 'box', notes: ['chocolate', 'caramel', 'salty'], rank: 4, tag: 'Sweet & salty', word: 'Toffee', lines: ['Sweet &', 'salty.'],
      desc: 'Cookie dough with pretzel pieces, chocolate chunks and a toffee filling.',
      long: 'Sweet and salty in every bite: cookie dough with crunchy pretzel pieces, chocolate chunks and a toffee filling.',
      short: 'Pretzel, chocolate & toffee · 3 × 140 g', meta: '3 trays · 140 g each · Bake 8–11 min',
      price: 395, band: '#C46A21', deep: '#8E4A14', cardDeep: '#AE5B18', tray: 'assets/tray-toffee.webp', thumb: 'assets/thumb-toffee.webp', trayLg: 'assets/tray-toffee-lg.webp', photo: 'assets/photo-toffee', hero: 'assets/hero-toffee', heroH: 708, trayH: 758, close: 'assets/pull-toffee.webp',
      filling: 'Toffee', mixins: 'Pretzel pieces and chocolate chunks', allergens: 'Wheat (gluten) and milk',
      ing: ['pretzel', 'toffee'], words: 'pretzel toffee caramel salty salted sweet chocolate chunk',
      set: ['toffee', 'pretzel', 'chunk', 'toffee', 'pretzel', 'toffee', 'chunk', 'pretzel', 'pretzel', 'toffee', 'chunk', 'toffee'] },
    { key: 'bundle', name: 'The MELT Bundle', no: '04', cat: 'cookie-dough', pack: 'bundle', notes: ['chocolate', 'nutty', 'creamy', 'caramel', 'salty'], rank: 2, badge: 'Best value', tag: 'One of each', word: 'Bundle', lines: ['One of', 'each.'],
      desc: 'One box of each flavor. Nine trays, EGP 136 less than buying them separately.',
      long: 'Can’t pick? Take all three. One box each of OG Nutella, Kinder and Pretzel & Toffee: nine trays for movie nights, guests, and anyone who refuses to choose.',
      short: 'One box of each flavor · 9 trays', meta: '3 boxes · 9 trays · Save EGP 136', was: 1185, save: 136, boxes: ['toffee', 'kinder', 'nutella'],
      price: 1049, band: '#D71920', deep: '#9A0F16', cardDeep: '#B9151C', tray: 'assets/tray-kinder.webp', thumb: 'assets/thumb-kinder.webp', trayLg: 'assets/tray-bundle-lg.webp', photo: 'assets/photo-bundle', trayH: 506, hero: 'assets/hero-bundle', heroH: 599, close: 'assets/story-share.webp',
      filling: 'Nutella®, Kinder® Chocolate and toffee, one box each', mixins: 'Chocolate chips, chocolate chunks, pretzel pieces',
      allergens: 'OG Nutella: wheat (gluten), milk, hazelnuts, soy · Kinder: wheat (gluten), milk, soy · Pretzel & Toffee: wheat (gluten), milk',
      ing: ['pretzel', 'kinder'], words: 'bundle all three every flavor box deal save gift party',
      set: ['hazel', 'pretzel', 'kinder', 'toffee', 'chunk', 'kinder', 'toffee', 'hazel', 'pretzel', 'chunk', 'kinder', 'toffee'] },
    // the two-box bundle (client, 2026-11-29): OG Nutella + Pretzel & Toffee, EGP 749 instead of 790
    { key: 'duo', name: 'The MELT Duo', no: '05', cat: 'cookie-dough', pack: 'bundle', notes: ['chocolate', 'nutty', 'caramel', 'salty'], rank: 5, tag: 'Nutella + Toffee', word: 'Duo', lines: ['Double', 'up.'],
      desc: 'OG Nutella and Pretzel & Toffee, one box each. Six trays, EGP 41 less than buying them separately.',
      long: 'The gooey one and the sweet-and-salty one: a box of OG Nutella and a box of Pretzel & Toffee. Six trays to share, or not.',
      short: 'OG Nutella + Pretzel & Toffee · 6 trays', meta: '2 boxes · 6 trays · Save EGP 41', was: 790, save: 41, boxes: ['toffee', 'nutella'],
      price: 749, band: '#0057C8', deep: '#003C8F', cardDeep: '#0049AA', tray: 'assets/tray-nutella.webp', thumb: 'assets/thumb-nutella.webp', trayLg: 'assets/tray-nutella-lg.webp', photo: 'assets/photo-duo', trayH: 760, hero: 'assets/hero-nutella', heroH: 672, close: 'assets/pull-toffee.webp',
      filling: 'Nutella® and toffee, one box each', mixins: 'Chocolate chips, chocolate chunks, pretzel pieces',
      allergens: 'OG Nutella: wheat (gluten), milk, hazelnuts, soy · Pretzel & Toffee: wheat (gluten), milk',
      ing: ['pretzel', 'chunk'], words: 'duo two pair bundle nutella toffee pretzel save gift',
      set: ['pretzel', 'chunk', 'toffee', 'hazel', 'chunk', 'pretzel', 'toffee', 'chunk', 'hazel', 'pretzel', 'chunk', 'toffee'] },
  ];
  const N = F.length;
  const byKey = k => F.findIndex(f => f.key === k);
  const egp = n => 'EGP ' + n.toLocaleString('en-US');
  // a bundle (the MELT Bundle, the Duo) holds boxes of the flavours (f.boxes, back to front) and saves f.save
  const isPack = f => f.pack === 'bundle';
  const boxesIn = f => f.boxes ? f.boxes.length : 1;
  const two = f => boxesIn(f) === 2 ? ' pile--two' : '';   // the Duo's pile has two boxes, not three
  const saveSealHTML = (f, cls) => `<span class="badge ${cls}" aria-hidden="true">${sealSvg()}<b><small>Save</small><span>${f.save}</span><small>EGP</small></b></span>`;
  // MELT Stamps: one per box; ten of them and the next box is free (see the cart)
  const STAMPS_FOR_FREE = 10;

  /* reviews: sample content for the design preview, until real reviews come in */
  const DIST = [112, 13, 2, 1, 0];
  const TAGS = { gooey: 'Gooey center', easy: 'Easy to bake', fresh: 'Arrived frozen', share: 'Good for sharing', fast: 'Fast delivery' };
  const REVIEWS = [
    { r: 5, k: 'nutella', t: 'Better than the bakery', b: 'Ten minutes and the middle was still molten. We ate it straight from the tray with spoons.', n: 'Mariam K.', d: 3, img: 'assets/pull-nutella.webp', tags: ['gooey', 'easy'] },
    { r: 5, k: 'bundle', t: 'Movie night, sorted', b: 'We took the bundle and the Kinder tray went first. Straight from the freezer to the oven, no prep at all.', n: 'Youssef H.', d: 6, img: 'assets/story-share.webp', tags: ['share', 'easy'] },
    { r: 4, k: 'toffee', t: 'Sweet and salty, the good way', b: 'The pretzel pieces stay crunchy. I’ll go 11 minutes next time for a firmer edge.', n: 'Salma R.', d: 9, tags: ['easy'] },
    { r: 5, k: 'kinder', t: 'The kids ask for it every weekend', b: 'Pop, bake, done. It bakes in its own tray, so there’s nothing to wash up.', n: 'Ahmed S.', d: 12, img: 'assets/pull-kinder.webp', tags: ['easy', 'share'] },
    { r: 5, k: 'nutella', t: 'Arrived frozen solid', b: 'Delivered in two days and still rock hard. Paid cash on delivery, no hassle.', n: 'Nadine F.', d: 15, tags: ['fast', 'fresh'] },
    { r: 5, k: 'toffee', t: 'Air fryer works perfectly', b: 'Nine minutes at 180°C in the air fryer. Crisp outside, gooey inside.', n: 'Karim T.', d: 18, img: 'assets/pull-toffee.webp', tags: ['easy', 'gooey'] },
    { r: 4, k: 'kinder', t: 'Rich, so share it', b: 'One tray is plenty for two of us. Getting the bundle next time.', n: 'Hana M.', d: 21, tags: ['share'] },
    { r: 5, k: 'nutella', t: 'That center, though', b: 'The Nutella middle is the real deal. Tastes like a café dessert.', n: 'Layla G.', d: 26, img: 'assets/story-melt.webp', tags: ['gooey'] },
    { r: 5, k: 'bundle', t: 'Our freezer is never empty now', b: 'Three flavors, nine trays. Perfect for when friends drop by.', n: 'Farida N.', d: 31, tags: ['share', 'fast'] },
  ];

  /* scalloped edge, like a wax seal or a sale sticker */
  function scallop(cx, cy, r, amp, lobes) {
    let d = '';
    for (let i = 0; i <= 180; i++) {
      const a = i / 180 * Math.PI * 2, rr = r + amp * Math.cos(a * lobes);
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2);
    }
    return d + 'Z';
  }
  const WAX = scallop(50, 50, 46, 3.2, 10);
  const sealSvg = () => '<svg viewBox="0 0 100 100"><use href="#seal"/></svg>';
  /* every badge on the site is the brand's wax seal (see melt-sprite.js): a word above on the arc, the main word or
     number in the middle between the two short arcs, a word below. A badge written as
     <span class="badge"><b><small>top</small><span>MID</span><small>bottom</small></b></span> is turned into it. */
  function sealSVG(top, mid, bottom, midId) {
    const size = mid.length <= 1 ? 20 : mid.length <= 3 ? 24 : mid.length <= 4 ? 17 : 13;
    const arc = (path, words) => words ? `<text class="seal-arc"><textPath href="#${path}" startOffset="50%" text-anchor="middle">${esc(words)}</textPath></text>` : '';
    return `<svg class="seal-svg" viewBox="0 0 100 100" aria-hidden="true"><use href="#seal"/>${arc('sealTop', top)}<text class="seal-mid"${midId ? ` id="${midId}"` : ''} x="50" y="51" text-anchor="middle" dominant-baseline="central" style="font-size:${size}px">${esc(mid)}</text>${arc('sealBot', bottom)}</svg>`;
  }
  /* the seal as a stamp, for a badge that has to be read at a glance (a product's "Save 126", "Best seller"): the
     wider-pitted seal (#sealStamp), its words set straight and big instead of small round the rim. A small word over
     the big one, and one under it; the big one sized to its length. A badge with data-stamp is drawn this way. */
  function stampSVG(top, mid, bottom) {
    const short = mid.length <= 3, big = short ? 33 : 23;
    // with nothing on top (BEST / SELLER) the two words sit together in the middle of the seal
    const midY = short ? 62 : top ? 59.5 : 52, botY = short ? 77 : top ? 74.5 : 66.5;
    const line = (cls, y, words, size) => words ? `<text class="${cls}" x="50" y="${y}" text-anchor="middle"${size ? ` style="font-size:${size}px"` : ''}>${esc(words)}</text>` : '';
    // a thin cream rim round the wax, like a sticker's edge, so the red seal still reads on red (the MELT Bundle's colour)
    return `<svg class="seal-svg seal-svg--stamp" viewBox="0 0 100 100" aria-hidden="true"><use href="#sealOutline" class="stamp-rim"/><use href="#sealStamp"/>`
      + line('stamp-sm', 33.5, top) + line('stamp-big', midY, mid, big) + line('stamp-sm', botY, bottom) + '</svg>';
  }
  function seals(root = document) {
    $$('.badge, .seal', root).forEach(el => {
      if (el._seal) return;
      const b = [...el.children].find(c => c.tagName === 'B');
      if (!b) return;
      const sm = [...b.querySelectorAll('small')], sp = b.querySelector('span');
      if (el.hasAttribute('data-stamp')) { el.innerHTML = stampSVG(sm[0] ? sm[0].textContent.trim() : '', sp ? sp.textContent.trim() : '', sm[1] ? sm[1].textContent.trim() : ''); el._seal = true; return; }
      el.innerHTML = sealSVG(sm[0] ? sm[0].textContent.trim() : '', sp ? sp.textContent.trim() : '✦', sm[1] ? sm[1].textContent.trim() : (el.dataset.bottom || '✦ Melt ✦'), sp && sp.id);
      el._seal = true;
    });
  }
  const ui = (id, cls = 'ui') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const mi = (id, cls = 'mi') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const productHref = f => link(`product.html?f=${f.key}`);

  /* ───────── Site chrome: nav, phone menu, cart drawer, footer ───────── */
  const NAV = [
    { id: 'shop', label: 'Shop', href: 'shop.html', icon: 'mi-cookie', cls: 'i-cookie' },
    { id: 'story', label: 'Our Story', href: 'story.html', icon: 'mi-seal', cls: 'i-seal' },
    { id: 'quiz', label: 'Find your melt', href: 'quiz.html', icon: 'mi-heart', cls: 'i-heart' },
  ];
  const current = id => (id === PAGE || (id === 'shop' && PAGE === 'product')) ? ' aria-current="page"' : '';
  const live = c => F.filter(f => f.cat === c.id).length;
  const ranked = () => [...F].sort((a, b) => a.rank - b.rank);
  const catLinks = (cls) => CATS.map(c => c.live
    ? `<a class="${cls}" href="${link('shop.html?cat=' + c.id)}">${mi(c.icon)}<span><b>${c.name}</b><small>${live(c)} product${live(c) === 1 ? '' : 's'}</small></span></a>`
    : `<span class="${cls} is-soon">${mi(c.icon)}<span><b>${c.name}</b><small>Coming soon</small></span></span>`).join('');
  // the Shop menu: categories, the best sellers, the bundle. It grows with the catalog.
  const megaHTML = `
    <div class="mega" id="mega" aria-label="Shop menu">
      <div class="mega-col">
        <p class="mega-h">Shop by category</p>
        ${catLinks('mega-cat')}
        <a class="mega-cat" href="${link('shop.html?pack=bundle')}">${mi('mi-gift')}<span><b>Bundles</b><small>Save when you take more</small></span></a>
      </div>
      <div class="mega-col">
        <p class="mega-h">Best sellers</p>
        ${ranked().slice(0, 3).map(f => `<a class="mega-item" href="${productHref(f)}" style="--c:${f.band}"><span class="mega-thumb">${isPack(f) ? `<span class="trio${two(f)}">${f.boxes.map(k => `<img src="assets/tray-${k}.webp" alt="">`).join('')}</span>` : `<img src="${f.tray}" alt="">`}</span><span><b>${esc(f.name)}</b><small>${egp(f.price)}</small></span></a>`).join('')}
        <a class="more" href="${link('shop.html')}">Shop all<svg class="ui" aria-hidden="true"><use href="#ui-arrow"/></svg></a>
      </div>
      <a class="mega-promo" href="${productHref(F[byKey('bundle')])}" data-tone="color">
        <span class="mega-promo-pile"><img src="assets/box-toffee-sm.webp" alt=""><img src="assets/box-kinder-sm.webp" alt=""><img src="assets/box-nutella-sm.webp" alt=""></span>
        ${saveSealHTML(F[byKey('bundle')], 'mega-promo-seal')}
        <b>The MELT Bundle</b><small>One of each, ${egp(F[byKey('bundle')].price)}</small>
      </a>
    </div>`;
  // the announcement bar: on every page, always there; one message at a time, each with somewhere to go
  const MSGS = [
    { icon: 'mi-truck', text: 'Delivered within 3 business days', cta: 'Delivery info', href: HOME + '#faq' },
    { icon: 'mi-gift', text: `The MELT Bundle saves you EGP ${F[byKey('bundle')].save}`, cta: 'Get the bundle', href: 'product.html?f=bundle' },
    { icon: 'mi-oven', text: 'Bake from frozen in 8–11 minutes', cta: 'How it works', href: HOME + '#how-it-works' },
    { icon: 'mi-cash', text: 'Pay with InstaPay or cash on delivery', cta: '', href: HOME + '#faq' },
    // the stamps: to the section on this page when it has one (the shop, a product), else to the shop's
    { icon: 'mi-coin', text: `Every box earns a stamp. The ${STAMPS_FOR_FREE + 1}th is on us`, cta: 'MELT Stamps', href: ['shop', 'product'].includes(PAGE) ? '#stamps' : 'shop.html#stamps', here: ['shop', 'product'].includes(PAGE) },
  ];
  const abarHTML = `
    <div class="abar" id="abar" role="region" aria-label="Announcements" aria-roledescription="carousel">
      <span class="abar-side">${mi('mi-pin')}Delivering to Greater Cairo &amp; Giza</span>
      <div class="abar-mid">
        <button class="abar-arrow" type="button" data-dir="-1" aria-label="Previous announcement">${ui('ui-chev')}</button>
        <div class="abar-track" id="abarTrack" aria-live="off">
          ${MSGS.map((m, k) => `<a class="abar-msg${k ? '' : ' on'}" href="${m.here ? m.href : link(m.href)}"${k ? ' aria-hidden="true" tabindex="-1"' : ''}>${mi(m.icon)}<span>${m.text}</span>${m.cta ? `<em>${m.cta}</em>` : ''}</a>`).join('')}
        </div>
        <button class="abar-arrow" type="button" data-dir="1" aria-label="Next announcement">${ui('ui-chev')}</button>
      </div>
      <a class="abar-side abar-side--end" href="https://www.instagram.com/melt.cai/" target="_blank" rel="noopener">${mi('mi-insta')}@melt.cai</a>
      <svg class="abar-drip" data-drip="7" data-s=".9" data-len="17" aria-hidden="true"></svg>
    </div>`;
  const navHTML = abarHTML + `
    <nav class="nav" id="nav" aria-label="Main">
      <a class="nav-logo" href="${link(HOME || '#flavors')}" aria-label="MELT home">
        <svg viewBox="0 0 1086 300" id="navLogo"><use href="#lg-m"/><use href="#lg-e"/><use href="#lg-l"/><use href="#lg-t"/><use href="#lg-tm1"/><use href="#lg-tm2"/></svg>
      </a>
      <div class="island island--links" id="links">
        ${NAV.map(n => `<a class="navlink" href="${link(n.href)}"${current(n.id)}${n.id === 'shop' ? ' id="shopLink" aria-haspopup="true" aria-expanded="false"' : ''}>${mi(n.icon, 'mi ico ' + n.cls)}<span class="lbl"><span data-t="${n.label}">${n.label}</span></span>${n.id === 'shop' ? ui('ui-chev', 'ui chev') : ''}</a>`).join('')}
        ${megaHTML}
      </div>
      <div class="island tools" id="tools">
        <button class="round" id="searchBtn" aria-label="Search" aria-expanded="false" aria-controls="search">${ui('ui-search', 'ui i-search')}</button>
        <button class="round cart-btn" id="cartBtn" aria-label="Cart, 0 items">${ui('ui-bag')}<span class="cart-count" id="cartCount"></span></button>
        <button class="round burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="sheet">${ui('ui-menu')}</button>
        <div class="search" id="search" role="dialog" aria-label="Search flavors">
          <label class="search-field">${ui('ui-search')}<input id="searchInput" type="search" placeholder="Search flavors or fillings" autocomplete="off" aria-label="Search flavors or fillings"></label>
          <ul class="results" id="results"></ul>
        </div>
      </div>
    </nav>
    <div class="sheet" id="sheet" aria-label="Menu" data-tone="color">
      <div class="sheet-in">
      <div class="sheet-top">
        <a class="sheet-logo" href="${link(HOME || '#flavors')}" aria-label="MELT home"><svg viewBox="0 0 1086 300"><use href="#lg-m"/><use href="#lg-e"/><use href="#lg-l"/><use href="#lg-t"/><use href="#lg-tm1"/><use href="#lg-tm2"/></svg></a>
        <button class="round sheet-close" id="sheetClose" aria-label="Close menu">${ui('ui-close')}</button>
      </div>
      <nav class="sheet-nav" aria-label="Menu">
        ${NAV.map((n, k) => n.id === 'shop'
          ? `<div class="sheet-group" style="--k:${k}">
              <button class="sheet-link" type="button" aria-expanded="false" aria-controls="sheetSub"${current(n.id) ? ' data-current' : ''}><small>0${k + 1}</small><b>${n.label}</b><span class="go">${ui('ui-plus')}</span></button>
              <div class="sheet-sub" id="sheetSub"><div class="sheet-sub-in"><div class="sheet-sub-card">
                <p class="mega-h">Shop by category</p>
                ${catLinks('mega-cat')}
                <a class="mega-cat" href="${link('shop.html?pack=bundle')}">${mi('mi-gift')}<span><b>Bundles</b><small>Save when you take more</small></span></a>
                <a class="sheet-all" href="${link('shop.html')}">Shop all flavors${ui('ui-arrow')}</a>
              </div></div></div>
            </div>`
          : `<a class="sheet-link" href="${link(n.href)}"${current(n.id)} style="--k:${k}"><small>0${k + 1}</small><b>${n.label}</b><span class="go">${ui('ui-arrow')}</span></a>`).join('')}
      </nav>
      <div class="sheet-shop" style="--k:3">
        <p class="sheet-h">Best sellers<a href="${link('shop.html')}">Shop all</a></p>
        <div class="sheet-tiles">
          ${ranked().filter(f => !isPack(f)).slice(0, 3).map(f => `<a class="sheet-tile" href="${productHref(f)}" style="--c:${f.band}"><span class="sheet-pic"><img src="${f.thumb}" alt="" loading="lazy"></span><b>${esc(f.name)}</b><small>${egp(f.price)}</small></a>`).join('')}
        </div>
        ${(B => `<a class="sheet-promo" href="${productHref(B)}"><span class="sheet-promo-t"><small>${esc(B.name)}</small><b>One of each</b><em>${egp(B.price)}${B.was ? `<s>${egp(B.was)}</s>` : ''}</em></span><span class="sheet-promo-pile mega-promo-pile" aria-hidden="true"><img src="assets/box-toffee-sm.webp" alt=""><img src="assets/box-kinder-sm.webp" alt=""><img src="assets/box-nutella-sm.webp" alt=""></span>${saveSealHTML(B, 'sheet-promo-seal')}</a>`)(F[byKey('bundle')])}
      </div>      <div class="sheet-foot" style="--k:4">
        <span>${mi('mi-truck')}Delivering across Greater Cairo &amp; Giza</span>
        <a href="https://www.instagram.com/melt.cai/" target="_blank" rel="noopener">${mi('mi-insta')}@melt.cai</a>
        <a href="mailto:support@meltcai.com">${mi('mi-mail')}support@meltcai.com</a>
      </div>
      </div>
      <svg class="edge in" data-drip="31" data-len="70" aria-hidden="true"></svg>
    </div>`;

  const drawerHTML = `
    <div class="drawer is-empty" id="drawer" aria-hidden="true">
      <div class="drawer-scrim" data-close></div>
      <aside class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
        <header class="drawer-head">
          <h2 id="drawerTitle">Your cart<span id="drawerCount"></span></h2>
          <button class="round" type="button" data-close aria-label="Close cart">${ui('ui-close')}</button>
        </header>
        <div class="drawer-body">
          <div class="swap" id="cartSwap" hidden></div>
          <ul class="lines" id="cartLines"></ul>
          <div class="cart-stamps" id="cartStamps">
            <div class="sc-top"><svg viewBox="0 0 1086 300" aria-hidden="true"><use href="#lg-m"/><use href="#lg-e"/><use href="#lg-l"/><use href="#lg-t"/><use href="#lg-tm1"/><use href="#lg-tm2"/></svg><span>This order earns</span></div>
            <ol class="stamps" id="csRow" aria-hidden="true"></ol>
            <div class="sc-foot" aria-live="polite"><span><b id="csNum">0</b> <span id="csOf">/ ${STAMPS_FOR_FREE} stamps</span></span><span id="csLeft"></span></div>
          </div>
          <div class="empty">
            <svg viewBox="0 0 120 90" aria-hidden="true"><use href="#ill-tray"/></svg>
            <b>Your cart is empty</b>
            <span>Your freezer deserves better.</span>
            <a class="cta" href="${link('shop.html')}"><span>Shop the flavors</span><i>${ui('ui-arrow')}</i></a>
          </div>
        </div>
        <footer class="drawer-foot">
          <dl class="sum">
            <div><dt>Subtotal</dt><dd id="sumSub">EGP 0</dd></div>
            <div><dt>Delivery · Cairo &amp; Giza</dt><dd>EGP 80</dd></div>
            <div class="total"><dt>Total</dt><dd id="sumTotal">EGP 0</dd></div>
          </dl>
          <button class="checkout" type="button" id="checkout"><span>Checkout</span><span id="checkoutTotal"></span></button>
          <p class="pay-note">InstaPay or cash on delivery · Arrives within 3 business days</p>
        </footer>
      </aside>
    </div>
    <p class="toast" id="toast" role="status" aria-live="polite"></p>
    <p class="sr" aria-live="polite" id="live"></p>`;

  const footHTML = `
    <footer class="foot" id="contact" data-tone="color">
      <svg class="edge" data-drip="47" data-len="70" aria-hidden="true"></svg>
      <div class="wrap">
        <form class="news rv" id="news" novalidate>
          <div>
            <p class="news-k">${mi('mi-mail')}The MELT list</p>
            <h3 class="news-t">First dibs on new flavors<span class="dot"></span></h3>
            <p class="news-s">New drops, sweet and savory, before anyone else. Just dessert, no spam.</p>
          </div>
          <div class="news-field"><label class="sr" for="newsEmail">Email</label><input id="newsEmail" type="email" placeholder="you@email.com" autocomplete="email" required><button class="btn btn--cream" type="submit">Join the list<i>${ui('ui-arrow')}</i></button></div>
        </form>
        <div class="foot-top">
          <p class="foot-big rv">Good things come to those who bake<span class="dot"></span></p>
          <div class="foot-cols rv" style="--d:1">
            <div><h3>Shop</h3><a href="${link('shop.html')}">All flavors</a>${F.map(f => `<a href="${productHref(f)}">${esc(f.name)}</a>`).join('')}</div>
            <div><h3>MELT</h3><a href="${link('story.html')}">Our story</a><a href="${link(HOME + '#how-it-works')}">How it works</a><a href="${link('shop.html#stamps')}">MELT Stamps</a><a href="${link(HOME + '#faq')}">Delivery &amp; payment</a><a href="${link(HOME + '#faq')}">Returns &amp; refunds</a></div>
            <div><h3>Say hi</h3><a class="ci" href="mailto:support@meltcai.com">${mi('mi-mail')}support@meltcai.com</a><a class="ci" href="https://www.instagram.com/melt.cai/" target="_blank" rel="noopener">${mi('mi-insta')}@melt.cai</a><span class="ci">${mi('mi-pin')}Greater Cairo &amp; Giza</span></div>
          </div>
        </div>
        <svg class="foot-logo" id="footLogo" viewBox="0 0 1086 300" role="img" aria-label="MELT"><use href="#lg-m" style="--k:0"/><use href="#lg-e" style="--k:1"/><use href="#lg-l" style="--k:2"/><use href="#lg-t" style="--k:3"/><use href="#lg-tm1" style="--k:4"/><use href="#lg-tm2" style="--k:4"/></svg>
        <div class="foot-base"><span>© 2026 MELT. All rights reserved.</span><button class="motion" type="button" id="motionBtn" aria-pressed="${!MOTION_OFF}"><i></i>Motion ${MOTION_OFF ? 'off' : 'on'}</button><span>meltcai.com</span></div>
      </div>
    </footer>`;

  const top = $('#chrome-top'), bottom = $('#chrome-foot');
  if (top) top.outerHTML = navHTML;
  if (bottom) bottom.outerHTML = footHTML + drawerHTML;

  /* ───────── MELT Stamps ─────────
     The loyalty section, shared: the shop and every product page leave a <div data-stamps> where it goes (the home
     page had it too until 2026-11-30).
     A stamp card you can press (seven of ten stamped; at ten it shows the free box, then starts again), and the
     rules, titles in one column and their lines in the next. */
  const stampsHTML = () => `
    <section class="sec points" id="stamps" aria-labelledby="ptsTitle">
      <div class="wrap points-grid">
        <div class="stamp-card rv" id="stampCard" role="button" tabindex="0" aria-label="Try the stamp card: add a stamp">
          <div class="sc-top"><svg viewBox="0 0 1086 300"><use href="#lg-m"/><use href="#lg-e"/><use href="#lg-l"/><use href="#lg-t"/><use href="#lg-tm1"/><use href="#lg-tm2"/></svg><span>Stamp card</span></div>
          <ol class="stamps" id="stampList"></ol>
          <div class="sc-foot" aria-live="polite"><span><b id="scPts">7</b> / ${STAMPS_FOR_FREE} stamps</span><span id="scLeft">3 more for a free box</span></div>
          <span class="badge sc-reward" data-stamp aria-hidden="true"><b><small>Your</small><span>Free</span><small>Box</small></b></span>
          <span class="sc-hint" aria-hidden="true">Tap the card to stamp it</span>
        </div>
        <div>
          <p class="eyebrow rv"><svg viewBox="0 0 100 100"><use href="#sparkle"/></svg>MELT Stamps</p>
          <h2 class="title rv" style="--d:1" id="ptsTitle">Bake. Stamp.<br><em>Repeat<span class="dot"></span></em></h2>
          <p class="lead rv" style="--d:2">Every box you order earns a stamp. Collect ten and your ${STAMPS_FOR_FREE + 1}th box is on us.</p>
          <ul class="pts rv" style="--d:3">
            <li><b>1 box = 1 stamp</b><span>Bundles count every box inside: the MELT Bundle earns 3 stamps, the Duo 2.</span></li>
            <li><b>${STAMPS_FOR_FREE} stamps = a free box</b><span>Your ${STAMPS_FOR_FREE + 1}th box is on us, in any flavor.</span></li>
            <li><b>They add up</b><span>Stamps carry over from order to order. Once your free box is taken, the card starts again.</span></li>
          </ul>
        </div>
      </div>
    </section>`;
  $$('[data-stamps]').forEach(spot => { spot.outerHTML = stampsHTML(); });

  /* ───────── Product art ─────────
     Every product sits on its own wax seal: a cream "plate" with the seal's scalloped edge, melting down into the
     flavour's colour, the product's name stamped around the rim. The baked tray sits on the seal, the box in front. */
  const PLATE = scallop(100, 96, 84, 3.4, 16) + [[62, 36, 6.5], [90, 60, 7.5], [118, 26, 6], [144, 18, 5.5]].map(([x, L, w]) => {
    const y0 = 96 + Math.sqrt(84 * 84 - (x - 100) ** 2) - 12;
    return `M${x - w} ${y0.toFixed(1)}V${(y0 + L).toFixed(1)}a${w} ${w} 0 0 0 ${2 * w} 0V${y0.toFixed(1)}Z`;
  }).join('');
  let uid = 0;
  function plateSVG(label) {
    const id = 'pr' + (++uid), t = esc(`${label} ✦ Made to melt ✦ `);
    return `<svg class="plate" viewBox="0 0 200 240" aria-hidden="true">
      <path class="plate-body" d="${PLATE}"/>
      <circle class="plate-rim" cx="100" cy="96" r="59"/>
      <g class="plate-spin"><path id="${id}" d="M100 96m-71 0a71 71 0 1 1 142 0a71 71 0 1 1-142 0" fill="none"/>
        <text class="plate-text"><textPath href="#${id}" textLength="443" lengthAdjust="spacing">${t}${t}</textPath></text></g>
    </svg>`;
  }
  const boxImg = (k, cls, sizes = '(max-width: 760px) 44vw, 24vw') => `<img class="${cls}" src="assets/box-${k}-sm.webp" srcset="assets/box-${k}-sm.webp 720w, assets/box-${k}.webp 1400w" sizes="${sizes}" width="1400" height="${BOX_H[k]}" alt="" loading="lazy">`;
  const pileHTML = (f, cls, sizes) => `<span class="${cls}${two(f)}">${f.boxes.map((k, n) => boxImg(k, n === f.boxes.length - 1 ? 'card-box-src' : '', sizes)).join('')}</span>`;
  // the card art: the baked tray on the seal; the box slides in on hover
  function artHTML(f, sizes, label) {
    const box = isPack(f) ? pileHTML(f, 'art-alt art-alt--pile', sizes) : boxImg(f.key, 'art-alt', sizes);
    return `<img class="art-hero card-box" src="${f.hero}-sm.webp" srcset="${f.hero}-sm.webp 600w, ${f.hero}.webp 900w" sizes="${sizes || '(max-width: 760px) 46vw, 26vw'}" width="900" height="${f.heroH}" alt="" loading="lazy">
      ${box}
      ${isPack(f) ? saveSealHTML(f, 'art-save') : ''}`;
  }
  // the box itself, on the seal with its baked tray (the product page's "box" view)
  function boxArtHTML(f, sizes, label) {
    if (isPack(f)) return `${plateSVG(label || f.tag)}
      <span class="art-fan${two(f)}">${f.boxes.map(k => `<img src="assets/tray-${k}.webp" alt="" loading="lazy">`).join('')}</span>
      ${pileHTML(f, 'art-pile', sizes)}
      ${saveSealHTML(f, 'art-save')}`;
    return `${plateSVG(label || f.name)}
      <img class="art-ing art-ing--back" src="${ING[f.ing[1]]}" alt="" loading="lazy">
      <img class="art-tray" src="${f.trayLg}" width="760" height="${f.trayH}" alt="" loading="lazy">
      ${boxImg(f.key, 'art-box card-box', sizes)}
      <img class="art-ing art-ing--front" src="${ING[f.ing[0]]}" alt="" loading="lazy">`;
  }

  /* ───────── The melt edge ─────────
     The brand's drip as a mask, so anything can melt off at the bottom: card photos, the product stage, review
     photos. Each mask is a 200×200 shape: solid to the base line, then rounded drips of different lengths. */
  function dripMask(seed, base, minL, maxL, wave = 2) {
    const r = rng(seed), n = v => v.toFixed(1), drips = [];
    let x = 10 + r() * 16;
    while (x < 188) {
      const w = 3 + r() * 4.2, long = r() < .42;
      drips.push({ x, w, L: long ? minL + (maxL - minL) * (.5 + r() * .5) : minL * (.35 + r() * .8), b: w * (1.22 + r() * .3) });
      x += 22 + r() * 34;
    }
    // the edge wobbles a little; each drip is a neck with soft shoulders and a round drop at the end
    const by = v => base + wave * Math.sin(v * .065 + seed) + wave * .5 * Math.sin(v * .17 + seed * 2);
    let d = `M0 0H200V${n(by(200))}`, at = 200;
    const edgeTo = x1 => { for (let v = at - 7; v > x1; v -= 7) d += `L${n(v)} ${n(by(v))}`; d += `L${n(x1)} ${n(by(x1))}`; at = x1; };
    for (const p of [...drips].reverse()) {
      const fl = p.w * 1.1, y0 = by(p.x), yb = y0 + p.L;
      edgeTo(p.x + p.w + fl);
      d += `Q${n(p.x + p.w)} ${n(y0)} ${n(p.x + p.w)} ${n(y0 + fl)}V${n(yb)}A${n(p.w)} ${n(p.w)} 0 0 1 ${n(p.x - p.w)} ${n(yb)}V${n(y0 + fl)}Q${n(p.x - p.w)} ${n(y0)} ${n(p.x - p.w - fl)} ${n(by(p.x - p.w - fl))}`;
      at = p.x - p.w - fl;
    }
    edgeTo(0);
    d += 'Z';
    for (const p of drips) { const yb = by(p.x) + p.L; d += `M${n(p.x - p.b)} ${n(yb)}a${n(p.b)} ${n(p.b)} 0 1 1 ${n(2 * p.b)} 0a${n(p.b)} ${n(p.b)} 0 1 1 ${n(-2 * p.b)} 0Z`; }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' preserveAspectRatio='none'><path d='${d}'/></svg>`)}")`;
  }
  [['--drip-photo', 21, 112, 5, 22, 2.4], ['--drip-sauce', 37, 121, 9, 50, 2], ['--drip-stage', 52, 180, 4, 13, 1.4], ['--drip-review', 64, 168, 5, 20, 1.8], ['--drip-card', 83, 88, 14, 62, 2.4], ['--drip-band', 91, 150, 12, 44, 1.6], ['--drip-cta', 17, 34, 46, 150, 1], ['--drip-row', 29, 160, 10, 36, 1.6], ['--drip-shot', 47, 172, 7, 22, 1.6]]
    .forEach(([name, ...a]) => document.documentElement.style.setProperty(name, dripMask(...a)));

  // a product's seal, set as a stamp (see stampSVG): the bundle's saving, or best seller; at most one
  const cardSealHTML = f => isPack(f) ? `<span class="badge card-seal" data-stamp aria-hidden="true"><b><small>Save</small><span>${f.save}</span><small>EGP</small></b></span>`
    : f.badge === 'Best seller' ? '<span class="badge card-seal" data-stamp aria-hidden="true"><b><small></small><span>Best</span><small>Seller</small></b></span>' : '';
  // the card picture: the flavour's colour melts down from the top, and the box (the real one, as printed) stands in it.
  // Its seal isn't in here: it sits on the card's top corner (cardHTML), outside the melting picture
  function meltArtHTML(f) {
    // a product with its photograph shows it full frame, the flavour's colour melting over its top; otherwise the box
    const box = f.photo
      ? `<img class="ma-photo card-box" src="${f.photo}-sm.webp" srcset="${f.photo}-sm.webp 640w, ${f.photo}.webp 1024w" sizes="(max-width: 759px) 74vw, (max-width: 1199px) 34vw, 25vw" width="1024" height="1024" alt="" loading="lazy" draggable="false">`
      : isPack(f) ? pileHTML(f, 'ma-box ma-box--pile') : boxImg(f.key, 'ma-box card-box');
    return `<span class="ma-sauce"></span><span class="ma-word" aria-hidden="true" style="--len:${f.word.length}">${esc(f.word)}</span><span class="card-spark" style="left:12%;top:14%"></span><span class="card-spark" style="left:84%;top:40%;animation-delay:-1.6s"></span>${box}`;
  }
  // the small picture of a product (search, the add bar, the flavour picker, the cart): its tray as printed on the
  // box (cut from the client's box art, so it's always the right filling), or the three for the bundle
  const thumbHTML = f => isPack(f)
    ? `<span class="trio trio--thumb${two(f)}">${f.boxes.map(k => `<img src="assets/thumb-${k}.webp" alt="">`).join('')}</span>`
    : `<img class="thumb" src="${f.thumb}" alt="">`;

  /* ───────── Reviews (sample content for the design preview, until real reviews come in) ─────────
     Rated in drops of melt, not stars. A plain, tidy section: the score on one ruled strip, words to narrow it
     down (on a product page), then the reviews as cards, a few at first and the rest a click away. The page brings
     the markup (.pr-summary, optional .pr-tabs, .pr-grid, .pr-more, .pr-write); this fills it. */
  const TOTAL = DIST.reduce((a, b) => a + b, 0), AVG = (DIST.reduce((s, c, k) => s + c * (5 - k), 0) / TOTAL).toFixed(1);
  const DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6C12 2.6 5.2 10.3 5.2 14.9a6.8 6.8 0 0 0 13.6 0c0-4.6-6.8-12.3-6.8-12.3Z"/></svg>';
  const drops = (r, sm) => `<span class="drops${sm ? ' drops--sm' : ''}" style="--r:${r}" role="img" aria-label="${r} out of 5">${DROP.repeat(5)}<span class="drops-on">${DROP.repeat(5)}</span></span>`;
  function mountReviews(root, key) {
    if (!root) return;
    const q = s => root.querySelector(s);
    const ago = d => d < 7 ? `${d} days ago` : d < 30 ? `${Math.round(d / 7)} week${Math.round(d / 7) > 1 ? 's' : ''} ago` : '1 month ago';
    const avatar = (r, g) => `<span class="rev-av" style="--c:${g.band}"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sealOutline"/></svg><b>${esc(r.n[0])}</b></span>`;
    // the score card: the average big with its drops and how it spreads; the wax seal stamped over its corner
    q('.pr-summary').innerHTML = `<span class="ps-seal" role="img" aria-label="97% would buy it again">${sealSVG('Would buy', '97%', 'it again')}</span>
      <div class="ps-head"><b class="ps-avg">${AVG}</b><div>${drops(+AVG)}<small>Average from ${TOTAL} reviews</small></div></div>
      <ul class="ps-bars" aria-label="How the ratings spread">${DIST.map((c, k) => `<li style="--k:${k}"><span>${5 - k}${DROP}</span><i style="--p:${(c / TOTAL * 100).toFixed(1)}%"></i><em>${c}</em></li>`).join('')}</ul>`;
    const write = q('.pr-write'); if (write) write.addEventListener('click', () => toast('Reviews open once the store goes live.'));
    const rs = [...REVIEWS].sort((a, b) => (b.k === key) - (a.k === key) || b.r - a.r || a.d - b.d);
    const card = r => {
      const g = F.find(x => x.key === r.k);
      return `<li class="pr-card" style="--c:${g.band}">
        <div class="pc-top">${drops(r.r, true)}<time>${ago(r.d)}</time></div>
        <h3>${esc(r.t)}</h3><p>${esc(r.b)}</p>
        ${r.img ? `<img class="pc-pic" src="${r.img}" alt="Photo from ${esc(r.n)}" loading="lazy" draggable="false">` : ''}
        <footer>${avatar(r, g)}<span><b>${esc(r.n)}</b><small>${ui('ui-check')}Verified buyer · <a href="${productHref(g)}" draggable="false">${esc(g.name)}</a></small></span></footer>
      </li>`;
    };

    /* the reviews keep drifting by on their own, and you can take hold of them. With a mouse (on a computer) they
       stand in two columns, one going up and one down: drag one, fling it, and it slows back into its drift; pointing
       at one stops it. On a phone or a touch screen they're one row you swipe sideways, drifting when left alone. */
    const wall = q('.pr-wall'), mouseCols = matchMedia('(min-width: 960px) and (hover: hover) and (pointer: fine)');
    let lanes = [], raf = 0, last = 0, onScreen = false;
    const lane = (list, dir, cls) => `<div class="${cls}" data-dir="${dir}"><div class="pw-track"><ul class="pw-run">${list.map(card).join('')}</ul><ul class="pw-run" aria-hidden="true">${list.map(card).join('')}</ul></div></div>`;
    function apply(l) {
      const run = l.track.firstElementChild, L = l.row ? run.offsetWidth : run.offsetHeight;
      if (!L) return;
      l.pos = ((l.pos % L) + L) % L;
      if (l.row) { l.el.scrollLeft = l.pos; l.set = l.el.scrollLeft; }
      else l.track.style.transform = `translate3d(0,${(-l.pos).toFixed(1)}px,0)`;
    }
    function bind(l) {
      l.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') l.hover = true; });
      l.el.addEventListener('pointerleave', () => { l.hover = false; });
      l.el.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return; // fingers scroll the row natively
        const p = l.row ? e.clientX : e.clientY;
        l.drag = { start: p, from: l.pos, last: p, t: performance.now(), moved: 0 };
        l.v = 0; l.el.setPointerCapture(e.pointerId); wall.classList.add('is-dragging');
      });
      l.el.addEventListener('pointermove', e => {
        const d = l.drag; if (!d) return;
        const p = l.row ? e.clientX : e.clientY, now = performance.now();
        l.v = (d.last - p) / Math.max(8, now - d.t) * 1000;
        d.last = p; d.t = now; d.moved = Math.max(d.moved, Math.abs(p - d.start));
        l.pos = d.from + (d.start - p); apply(l);
      });
      const end = () => { const d = l.drag; if (!d) return; l.drag = null; l.v = Math.max(-1300, Math.min(1300, l.v)); wall.classList.remove('is-dragging'); if (d.moved > 6) { l.clicked = true; setTimeout(() => { l.clicked = false; }, 60); } };
      l.el.addEventListener('pointerup', end); l.el.addEventListener('pointercancel', end);
      // a drag that ends over a link doesn't follow it
      l.el.addEventListener('click', e => { if (l.clicked) { e.preventDefault(); e.stopPropagation(); } }, true);
      // a swipe (or a trackpad) moves the row itself: follow it, and let it rest before drifting again
      if (l.row) l.el.addEventListener('scroll', () => { if (!l.drag && Math.abs(l.el.scrollLeft - l.set) > 1) { l.pos = l.el.scrollLeft; l.set = l.pos; l.rest = performance.now(); } }, { passive: true });
    }
    function frame(now) {
      raf = 0;
      const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
      lanes.forEach(l => {
        if (l.drag) return;
        const idle = !l.hover && now - l.rest > 2600, target = idle ? 24 * l.dir : 0;
        l.v += (target - l.v) * Math.min(1, dt * (Math.abs(l.v) > 80 ? 2 : 3.2));
        if (Math.abs(l.v) > .5 || idle) { l.pos += l.v * dt; apply(l); }
      });
      if (onScreen && !CALM) raf = requestAnimationFrame(frame);
    }
    function build() {
      const cols = mouseCols.matches;
      wall.classList.toggle('is-cols', cols); wall.classList.toggle('is-row', !cols);
      if (cols) { const two = [[], []]; rs.forEach((r, k) => two[k % 2].push(r)); wall.innerHTML = two.map((list, c) => lane(list, c ? -1 : 1, 'pw-col')).join(''); }
      else wall.innerHTML = lane(rs, 1, 'pw-row');
      $$('.pw-run[aria-hidden] a', wall).forEach(a => { a.tabIndex = -1; });
      lanes = $$('.pw-col, .pw-row', wall).map(el => ({ el, row: el.classList.contains('pw-row'), track: $('.pw-track', el), dir: +el.dataset.dir, pos: 0, set: 0, v: 0, rest: 0, hover: false, drag: null }));
      lanes.forEach(l => { bind(l); if (!l.row && l.dir < 0) { l.pos = l.track.firstElementChild.offsetHeight * .5; apply(l); } });
    }
    build();
    mouseCols.addEventListener('change', build);
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => {
      onScreen = en.isIntersecting;
      if (onScreen && !raf && !CALM) { last = 0; raf = requestAnimationFrame(frame); }
    }).observe(wall);

    // the average counts up, and the seal's 97% with it, the first time the card comes into view
    if (!CALM && 'IntersectionObserver' in window) {
      const avg = q('.ps-avg'), mid = q('.ps-seal .seal-mid');
      avg.textContent = '0.0'; mid.textContent = '0%';
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return; io.disconnect();
        const t0 = performance.now() + 400, dur = 1500, ease = u => 1 - Math.pow(1 - u, 3);
        const tick = now => {
          const u = Math.min(1, Math.max(0, (now - t0) / dur)), e = ease(u);
          avg.textContent = (AVG * e).toFixed(1); mid.textContent = `${Math.round(97 * e)}%`;
          if (u < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(() => { avg.textContent = AVG; mid.textContent = '97%'; }, dur + 1300);
      }, { threshold: .4 });
      io.observe(q('.pr-summary'));
    }
  }
  /* ───────── Product cards ───────── */
  function cardHTML(f, d = 0) {
    const i = F.indexOf(f);
    return `<li class="card rv" data-i="${i}" data-key="${f.key}" style="--d:${d};--c:${f.band};--cd:${f.cardDeep}">
      <a class="card-media art art--melt" href="${productHref(f)}" tabindex="-1" aria-hidden="true">
        ${meltArtHTML(f)}
      </a>
      ${cardSealHTML(f)}
      <div class="card-info">
        <p class="card-kicker">${esc(f.tag)}</p>
        <h3 class="card-name"><a href="${productHref(f)}">${esc(f.name)}</a></h3>
        <p class="card-sub">${esc(f.short)}</p>
        <div class="card-row">
          <span class="price">${f.was ? `<s>${egp(f.was)}</s>` : ''}${egp(f.price)}</span>
          <button class="cta cta--add" type="button"><i>${mi('mi-bag')}</i><span>Add to cart</span></button>
          <div class="qty" role="group"><button type="button" data-d="-1">${ui('ui-minus')}</button><output>0</output><button type="button" data-d="1">${ui('ui-plus')}</button></div>
        </div>
      </div>
    </li>`;
  }
  // the card picture: the close-up, the box sliding in on hover, and one seal at most (the bundle's saving, or best seller)
  function photoArtHTML(f, photo = f.close, plain = false) {
    const badge = plain ? '' : isPack(f) ? saveSealHTML(f, 'art-save')
      : f.badge === 'Best seller' ? '<span class="badge art-save"><b><small></small><span>Best</span><small>Seller</small></b></span>' : '';
    const box = isPack(f) ? pileHTML(f, 'art-alt art-alt--pile') : boxImg(f.key, 'art-alt');
    return `<img class="art-photo card-box" src="${photo}" width="1000" height="1000" alt="" loading="lazy">${box}${badge}`;
  }
  // the outline of the seal, empty and dashed, for what isn't out yet
  const soonSeal = '<svg class="soon-seal" viewBox="0 0 100 100" aria-hidden="true"><use href="#sealOutline"/></svg>';
  // a category that isn't out yet: the same seal, empty, with a question mark
  function soonHTML(c, d = 0) {
    return `<li class="card card--soon rv" data-soon="${c.id}" style="--d:${d}">
      <div class="card-media art art--melt art--soon">
        <span class="ma-sauce"></span>
        <span class="art-q">?</span>
        <span class="art-icon">${mi(c.icon)}</span>
      </div>
      <div class="card-info">
        <p class="card-kicker">Coming soon</p>
        <h3 class="card-name">${esc(c.name)}</h3>
        <p class="card-sub">${esc(c.blurb)}</p>
        <div class="card-row"><a class="more" href="https://www.instagram.com/melt.cai/" target="_blank" rel="noopener">Hear it first<svg class="ui" aria-hidden="true"><use href="#ui-arrow"/></svg></a></div>
      </div>
    </li>`;
  }
  /* ───────── A drop-down in the house style ─────────
     The browser draws a <select>'s open list in its own colours, so we draw our own. The <select> stays (hidden)
     as the source of truth: the page's code keeps reading .value and hearing 'change'. */
  function dropdown(select, label) {
    const host = document.createElement('div'), id = 'dd' + (++uid);
    host.className = 'dd';
    select.parentNode.insertBefore(host, select); host.append(select);
    select.classList.add('sr'); select.tabIndex = -1; select.setAttribute('aria-hidden', 'true');
    host.insertAdjacentHTML('beforeend', `<button class="fs dd-btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span class="fs-t"><small>${esc(label)}</small><b></b></span>${ui('ui-chev')}</button>
      <ul class="dd-pop" id="${id}" role="listbox" aria-label="${esc(label)}">${[...select.options].map((o, k) => `<li role="option" tabindex="-1" data-v="${esc(o.value)}" style="--n:${k}"><span>${esc(o.text)}</span>${ui('ui-check')}</li>`).join('')}</ul>`);
    const btn = host.querySelector('.dd-btn'), opts = [...host.querySelectorAll('.dd-pop li')];
    const paint = () => { btn.querySelector('b').textContent = select.options[select.selectedIndex].text; opts.forEach(li => li.setAttribute('aria-selected', li.dataset.v === select.value)); };
    const open = v => {
      // the list hangs to the right of its button unless there's no room on that side
      if (v) host.classList.toggle('dd--left', host.getBoundingClientRect().right - host.querySelector('.dd-pop').offsetWidth < 8);
      host.classList.toggle('open', v); btn.setAttribute('aria-expanded', v);
      if (v) (opts.find(li => li.dataset.v === select.value) || opts[0]).focus({ preventScroll: true });
    };
    const choose = li => {
      if (select.value !== li.dataset.v) { select.value = li.dataset.v; select.dispatchEvent(new Event('change', { bubbles: true })); }
      paint(); open(false); btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => open(!host.classList.contains('open')));
    host.querySelector('.dd-pop').addEventListener('click', e => { const li = e.target.closest('li'); if (li) choose(li); });
    host.addEventListener('keydown', e => {
      const k = opts.indexOf(document.activeElement);
      if (e.key === 'Escape' && host.classList.contains('open')) { open(false); btn.focus(); }
      if (k < 0) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(k + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length].focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[k]); }
      if (e.key === 'Tab') open(false);
    });
    document.addEventListener('click', e => { if (!host.contains(e.target)) open(false); });
    select.addEventListener('change', paint);
    paint();
    return host;
  }

  // which products a list shows: "best" (by rank), "box", "bundle", "all", or indexes like "0,2"
  function pick(spec) {
    if (spec === 'best') return ranked().slice(0, 4);
    if (spec === 'all') return [...F];
    if (spec === 'box' || spec === 'bundle') return ranked().filter(f => f.pack === spec);
    return spec.split(',').map(Number).filter(i => F[i]).map(i => F[i]);
  }
  // a list with data-cards fills itself, and refills when asked
  function renderCards(ul, list, soon = []) {
    ul.innerHTML = list.map((f, k) => cardHTML(f, k % 4)).join('') + soon.map((c, k) => soonHTML(c, (list.length + k) % 4)).join('');
    bindCards(ul);
    frostAll(ul);
  }

  /* ───────── What isn't out yet is still in the freezer ─────────
     A coming-soon picture is iced over. Run a finger or the pointer across it and the frost wipes away to show what's
     underneath; leave it and it slowly freezes over again. */
  function frost(art) {
    if (art._frost || CALM) return; art._frost = true;
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    cv.className = 'frost'; cv.setAttribute('aria-hidden', 'true');
    const hint = document.createElement('span'); hint.className = 'frost-hint'; hint.setAttribute('aria-hidden', 'true'); hint.textContent = 'Wipe to peek';
    art.append(cv, hint);
    let W = 0, H = 0, tex = null, raf = 0, wiped = 0;
    function size() {
      const r = art.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (!w || !h || (w === W && h === H)) return;
      W = cv.width = w; H = cv.height = h;
      // the frost, drawn once: an icy wash, a powder of crystals, and a few six-pointed glints
      tex = document.createElement('canvas'); tex.width = W; tex.height = H;
      const t = tex.getContext('2d'), rn = rng(11), g = t.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, 'rgba(238,247,255,.95)'); g.addColorStop(.55, 'rgba(208,229,250,.9)'); g.addColorStop(1, 'rgba(240,248,255,.96)');
      t.fillStyle = g; t.fillRect(0, 0, W, H);
      for (let k = 0; k < W * H / (260 * dpr * dpr); k++) { t.fillStyle = `rgba(255,255,255,${(.35 + rn() * .6).toFixed(2)})`; const s = (rn() * 2.2 + .6) * dpr; t.fillRect(rn() * W, rn() * H, s, s); }
      t.strokeStyle = 'rgba(255,255,255,.85)'; t.lineWidth = dpr; t.lineCap = 'round';
      for (let k = 0; k < 22; k++) { const cx = rn() * W, cy = rn() * H, l = (4 + rn() * 8) * dpr, a0 = rn() * Math.PI;
        for (let a = 0; a < 3; a++) { const an = a0 + a * Math.PI / 3; t.beginPath(); t.moveTo(cx - Math.cos(an) * l, cy - Math.sin(an) * l); t.lineTo(cx + Math.cos(an) * l, cy + Math.sin(an) * l); t.stroke(); } }
      x.clearRect(0, 0, W, H); x.drawImage(tex, 0, 0);
    }
    const wipe = e => {
      if (!tex) return;
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * dpr, py = (e.clientY - r.top) * dpr, rad = Math.max(30, r.width * .13) * dpr;
      const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.6, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.beginPath(); x.arc(px, py, rad, 0, Math.PI * 2); x.fill(); x.globalCompositeOperation = 'source-over';
      wiped = performance.now(); art.classList.add('is-wiped');
      if (!raf) raf = requestAnimationFrame(refreeze);
    };
    // once you stop, the frost creeps back over a few seconds
    function refreeze(now) {
      raf = 0;
      if (now - wiped > 1100) { x.globalAlpha = .04; x.drawImage(tex, 0, 0); x.globalAlpha = 1; }
      if (now - wiped < 8000) raf = requestAnimationFrame(refreeze); else art.classList.remove('is-wiped');
    }
    art.addEventListener('pointermove', wipe); art.addEventListener('pointerdown', wipe);
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(art); else size();
  }
  function frostAll(root = document) { $$('.art--soon', root).forEach(frost); }

  /* the cards lean toward the pointer, and the box inside leans a little further than its colour, so the picture has
     depth (only with a mouse) */
  if (!CALM && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tilted = null;
    const untilt = () => { if (!tilted) return; tilted.classList.remove('is-tilt'); tilted.style.removeProperty('--tx'); tilted.style.removeProperty('--ty'); tilted = null; };
    document.addEventListener('pointermove', e => {
      const m = e.target.closest ? e.target.closest('.card-media.art--melt, .cat-tile .art--melt:not(.art--soon)') : null;
      if (m !== tilted) untilt();
      if (!m) return;
      tilted = m;
      const r = m.getBoundingClientRect();
      m.classList.add('is-tilt');
      m.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      m.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    }, { passive: true });
    document.addEventListener('pointerleave', untilt);
  }
  // every wax stamp written into the page by hand
  $$('.js-wax').forEach(p => p.setAttribute('d', WAX));
  seals();
  $$('.js-wax-big').forEach(p => p.setAttribute('d', scallop(200, 200, 188, 9, 8)));

  /* the announcement bar: every 5 s the message drips away and the next one drops in.
     It waits while you point at it or tab into it; the arrows step through by hand. */
  (() => {
    const bar = $('#abar'); if (!bar) return;
    const msgs = $$('.abar-msg', bar), track = $('#abarTrack');
    let i = 0, t = 0, held = false;
    function show(n, dir = 1, byHand = false) {
      const from = msgs[i]; i = (n + msgs.length) % msgs.length; const to = msgs[i];
      if (from === to) return;
      msgs.forEach(m => m.classList.remove('in', 'out', 'back'));
      from.classList.remove('on'); to.classList.add('on');
      if (!CALM) { from.classList.add('out'); to.classList.add('in'); bar.classList.toggle('rev', dir < 0); }
      msgs.forEach(m => { const on = m === to; m.setAttribute('aria-hidden', !on); m.tabIndex = on ? 0 : -1; });
      track.setAttribute('aria-live', byHand ? 'polite' : 'off');
      restart();
    }
    function restart() {
      clearTimeout(t);
      bar.classList.remove('run'); void bar.offsetWidth;
      if (CALM || held) return;
      bar.classList.add('run');
      t = setTimeout(() => show(i + 1), 5000);
    }
    $$('.abar-arrow', bar).forEach(b => b.addEventListener('click', () => show(i + +b.dataset.dir, +b.dataset.dir, true)));
    const hold = v => { held = v; restart(); };
    bar.addEventListener('pointerenter', () => hold(true)); bar.addEventListener('pointerleave', () => hold(false));
    bar.addEventListener('focusin', () => hold(true)); bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) hold(false); });
    document.addEventListener('visibilitychange', () => hold(document.hidden));
    restart();
  })();

  /* ───────── Toast ───────── */
  const toast = (() => {
    const el = $('#toast'); let t = 0;
    return msg => { el.textContent = msg; el.classList.add('on'); clearTimeout(t); t = setTimeout(() => el.classList.remove('on'), 3000); };
  })();

  /* ───────── Cart ─────────
     Kept in the browser so it survives a reload and follows you between pages. Delivery is EGP 80 per order (launch
     checklist). MELT Stamps (the client, 2026-11-29): one stamp for every box, a bundle's boxes included (the MELT
     Bundle 3, the Duo 2); ten stamps and the 11th box is free; stamps carry over between orders and start again
     once the free box is taken. */
  const Cart = (() => {
    const KEY = 'melt-cart', DELIVERY = 80;
    const items = {};
    try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); F.forEach(f => { const q = s[f.key] | 0; if (q > 0) items[f.key] = Math.min(q, 20); }); } catch (err) { /* a broken saved cart starts empty */ }
    const qty = key => items[key] || 0;
    const count = () => F.reduce((s, f) => s + qty(f.key), 0);
    const subtotal = () => F.reduce((s, f) => s + qty(f.key) * f.price, 0);
    const drawer = $('#drawer'), lines = $('#cartLines'), btn = $('#cartBtn'), badgeEl = $('#cartCount');
    const listeners = [];

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* private mode: the cart just won't persist */ } };
    // the badge on the nav catches up when a box lands in the cart
    function badge(bump) {
      const n = count();
      badgeEl.textContent = n || '';
      btn.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
      if (bump && !CALM) { btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); }
    }
    function change(key, d, { quiet = false } = {}) {
      const q = clamp(qty(key) + d, 0, 20);
      if (q) items[key] = q; else delete items[key];
      save(); render();
      if (!quiet) badge(d > 0);
    }
    function line(f) {
      const li = document.createElement('li'), q = qty(f.key);
      li.className = 'cart-line'; li.dataset.key = f.key; li.style.setProperty('--c', f.band);
      const pic = thumbHTML(f);
      li.innerHTML = `<a class="line-img" href="${productHref(f)}" tabindex="-1">${pic}</a><div class="line-info"><b></b><small></small><em></em></div>`
        + `<div class="qty" role="group"><button type="button" data-d="-1">${ui('ui-minus')}</button><output></output><button type="button" data-d="1">${ui('ui-plus')}</button></div>`;
      li.querySelector('b').textContent = f.name;
      li.querySelector('small').textContent = isPack(f) ? `${boxesIn(f)} boxes · ${boxesIn(f) * 3} trays` : '3 trays · 140 g each';
      li.querySelector('em').textContent = egp(f.price * q);
      li.querySelector('output').textContent = q;
      const [minus, plus] = li.querySelectorAll('.qty button');
      minus.setAttribute('aria-label', q > 1 ? `One less ${f.name}` : `Remove ${f.name}`);
      plus.setAttribute('aria-label', `One more ${f.name}`);
      [minus, plus].forEach(b => b.addEventListener('click', () => change(f.key, +b.dataset.d)));
      return li;
    }
    function render() {
      // keep keyboard focus on the same stepper button across the redraw
      const a = document.activeElement, fl = a && a.closest && a.closest('.cart-line'), fd = fl && a.dataset.d;
      $$('.card[data-i]').forEach(c => {
        const f = F[+c.dataset.i], q = qty(f.key);
        c.classList.toggle('in-cart', q > 0);
        c.querySelector('.qty output').textContent = q;
        c.querySelector('.qty').setAttribute('aria-label', `${f.name} in your cart: ${q}`);
      });
      const n = count(), sub = subtotal();
      drawer.classList.toggle('is-empty', !n);
      $('#drawerCount').textContent = n ? `(${n})` : '';
      lines.textContent = '';
      F.forEach(f => { if (qty(f.key)) lines.append(line(f)); });
      $('#sumSub').textContent = egp(sub);
      $('#sumTotal').textContent = egp(sub + DELIVERY);
      $('#checkoutTotal').textContent = egp(sub + DELIVERY);
      // the cart's stamp card: a stamp for every box in the order, pressed in along one row of ten; past ten, the
      // card is full (the free box) and the rest count toward the next one
      const stamps = F.reduce((s, f) => s + qty(f.key) * boxesIn(f), 0), row = $('#csRow');
      if (!row.children.length) row.innerHTML = '<li></li>'.repeat(STAMPS_FOR_FREE);
      [...row.children].forEach((li, k) => {
        const on = k < stamps;
        if (on && !li.firstChild) { li.innerHTML = '<svg viewBox="0 0 100 100"><use href="#seal"/><use href="#lg-m" transform="translate(29.2 34.4) scale(.1)" fill="#FFF1E7"/></svg>'; li.classList.add('is-new'); }
        else if (!on && li.firstChild) { li.textContent = ''; li.classList.remove('is-new'); }
      });
      $('#csNum').textContent = stamps;
      $('#csOf').textContent = stamps > STAMPS_FOR_FREE ? 'stamps' : `/ ${STAMPS_FOR_FREE} stamps`;
      $('#csLeft').textContent = stamps < STAMPS_FOR_FREE ? `${STAMPS_FOR_FREE - stamps} more for a free box`
        : stamps === STAMPS_FOR_FREE ? `A full card: your ${STAMPS_FOR_FREE + 1}th box is free` : `A full card, and ${stamps - STAMPS_FOR_FREE} toward the next`;
      $('#cartStamps').classList.toggle('is-full', stamps >= STAMPS_FOR_FREE);
      // a bundle's boxes all in the cart as single boxes: offer the bundle instead (the bigger saving first)
      const B = F.filter(isPack).sort((a, b) => b.save - a.save).find(p => p.boxes.every(k => qty(k) > 0)), swap = $('#cartSwap');
      swap.hidden = !B;
      if (B && swap.dataset.key !== B.key) {
        swap.dataset.key = B.key;
        const names = B.boxes.length === 3 ? 'one of each' : B.boxes.map(k => F[byKey(k)].name).reverse().join(' and ');
        swap.innerHTML = `<span class="badge" aria-hidden="true"><b><small>Save</small><span>${B.save}</span></b></span>`
          + `<p>You've got ${esc(names)}. <b>Swap them for ${esc(B.name)} and save EGP ${B.save}.</b></p><button type="button" data-swap>Swap to the ${B.key === 'duo' ? 'Duo' : 'bundle'}</button>`;
        seals(swap);
      }
      if (fl) { const again = lines.querySelector(`.cart-line[data-key="${fl.dataset.key}"] [data-d="${fd}"]`) || lines.querySelector('.qty button') || $('.drawer-head [data-close]'); again.focus({ preventScroll: true }); }
      listeners.forEach(fn => fn());
    }

    $('#cartSwap').addEventListener('click', e => {
      if (!e.target.closest('[data-swap]')) return;
      const B = F[byKey($('#cartSwap').dataset.key)];
      B.boxes.forEach(k => change(k, -1, { quiet: true }));
      change(B.key, 1);
      toast(`Swapped for ${B.name}. You saved EGP ${B.save}.`);
    });
    $('#checkout').addEventListener('click', () => toast('Checkout gets connected when the store goes live.'));

    // the drawer
    let lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('cart-open');
      setTimeout(() => $('.drawer-head [data-close]').focus({ preventScroll: true }), 80);
    }
    function close() {
      if (!drawer.classList.contains('open')) return;
      drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.classList.remove('cart-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    btn.addEventListener('click', open);
    $$('[data-close]', drawer).forEach(el => el.addEventListener('click', close));
    $('.empty .cta', drawer).addEventListener('click', e => { if (PAGE === 'shop') { e.preventDefault(); close(); } });
    addEventListener('keydown', e => {
      if (!drawer.classList.contains('open')) return;
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      // keep Tab inside the open drawer
      const f = $$('button, a[href]', drawer.querySelector('.drawer-panel')).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });

    return { change, badge, open, qty, render, onChange: fn => listeners.push(fn) };
  })();

  // a box (or n of them) goes in the cart; the picture you clicked flies to the cart button
  function addToCart(e, i, src, add, seal, n = 1) {
    const f = F[i], btn = $('#cartBtn');
    Cart.change(f.key, n, { quiet: !CALM && !!src });
    if (add) { add.classList.add('added'); clearTimeout(add._t); add._t = setTimeout(() => add.classList.remove('added'), 1600); }
    if (seal && !CALM) seal.animate([{ transform: 'none' }, { transform: 'scale(.82) rotate(-14deg)', offset: .35 }, { transform: 'scale(1.08) rotate(6deg)', offset: .7 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
    $('#live').textContent = `${n > 1 ? n + ' × ' : ''}${f.name}${isPack(f) ? '' : ' box'} added to your cart.`;
    if (CALM || !src) return;
    const from = src.getBoundingClientRect(), to = btn.getBoundingClientRect();
    const fly = src.cloneNode(); fly.removeAttribute('srcset'); fly.removeAttribute('class'); fly.removeAttribute('id'); fly.removeAttribute('loading'); fly.src = src.currentSrc || src.src; fly.alt = '';
    const w = Math.min(from.width, 220), sx = (e && e.clientX) || from.left + from.width / 2, sy0 = (e && e.clientY) || from.top + from.height / 2;
    Object.assign(fly.style, { position: 'fixed', left: sx - w / 2 + 'px', top: sy0 - w * .22 + 'px', width: w + 'px', height: 'auto', zIndex: 35, pointerEvents: 'none', rotate: '0deg', translate: 'none' });
    document.body.appendChild(fly);
    const dx = to.left + to.width / 2 - sx, dy = to.top + to.height / 2 - sy0;
    // the count updates when the box lands, with a timer as a safety net so it can never be missed
    let landed = false;
    const land = () => { if (landed) return; landed = true; fly.remove(); Cart.badge(true); };
    fly.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 120}px) scale(.55) rotate(-16deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(-30deg)`, opacity: .4 }
    ], { duration: 820, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = land;
    setTimeout(land, 900);
  }

  // the cards: add, then a stepper
  function bindCards(root = document) {
    $$('.card[data-i]', root).forEach(c => {
      if (c._bound) return; c._bound = true;
      const i = +c.dataset.i, f = F[i], cta = c.querySelector('.cta');
      cta.setAttribute('aria-label', `Add ${f.name}${isPack(f) ? '' : ' box'} to cart, EGP ${f.price}`);
      cta.addEventListener('click', e => { addToCart(e, i, c.querySelector('.card-box, .card-box-src'), null, c.querySelector('.card-seal')); c.querySelector('.qty [data-d="1"]').focus({ preventScroll: true }); });
      c.querySelectorAll('.qty button').forEach(b => b.addEventListener('click', () => {
        Cart.change(f.key, +b.dataset.d);
        if (!Cart.qty(f.key)) cta.focus({ preventScroll: true });
      }));
      c.querySelector('.qty [data-d="-1"]').setAttribute('aria-label', `One less ${f.name}`);
      c.querySelector('.qty [data-d="1"]').setAttribute('aria-label', `One more ${f.name}`);
    });
    Cart.render();
    seals(root);
    if (Sections) Sections.reveal(root);
  }
  let Sections = null;   // set below; cards rendered before it are revealed once it exists
  $$('[data-cards]').forEach(ul => renderCards(ul, pick(ul.dataset.cards)));
  // a row you scroll through ("More to melt"): with a mouse it can be dragged too, and a drag doesn't count as a click
  if (FINE) $$('.grid--scroll').forEach(row => {
    let down = false, moved = false, sx = 0, sl = 0;
    row.addEventListener('dragstart', e => e.preventDefault());
    row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = false; sx = e.clientX; sl = row.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; row.classList.add('is-dragging'); }
      if (moved) row.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; row.classList.remove('is-dragging'); });
    row.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  // tabs that switch what a card list shows (home: best sellers, boxes, bundles)
  $$('.tabs').forEach(tabs => {
    const shows = $$('[data-show]', tabs); if (!shows.length) return;
    const ul = tabs.parentElement.querySelector('ul[data-cards]'); if (!ul) return;
    // how many each tab holds, and one red bar that slides between them
    shows.forEach(t => { if (!t.querySelector('sup')) t.insertAdjacentHTML('beforeend', `<sup>${pick(t.dataset.show).length}</sup>`); });
    const ink = document.createElement('span'); ink.className = 'tabs-ink'; ink.setAttribute('aria-hidden', 'true');
    tabs.append(ink); tabs.classList.add('has-ink');
    const place = () => { const t = shows.find(x => x.getAttribute('aria-selected') === 'true') || shows[0]; ink.style.left = t.offsetLeft + 'px'; ink.style.width = t.offsetWidth + 'px'; };
    place(); addEventListener('resize', place); if (document.fonts) document.fonts.ready.then(place);
    shows.forEach(tab => tab.addEventListener('click', () => {
      if (tab.getAttribute('aria-selected') === 'true') return;
      const from = shows.find(x => x.getAttribute('aria-selected') === 'true');
      shows.forEach(x => x.setAttribute('aria-selected', x === tab));
      // the bar first stretches over both words, then lets go of the old one
      if (!CALM && from) {
        const a = Math.min(from.offsetLeft, tab.offsetLeft), b = Math.max(from.offsetLeft + from.offsetWidth, tab.offsetLeft + tab.offsetWidth);
        ink.style.left = a + 'px'; ink.style.width = b - a + 'px';
        setTimeout(place, 180);
      } else place();
      deal(ul, () => renderCards(ul, pick(tab.dataset.show)));
    }));
  });
  /* a new hand: the cards on the table drop away one after another, then the new ones are dealt in (their boxes land,
     the sauce runs down) by the same reveal that brings them in on scroll */
  function deal(ul, change) {
    ul._next = change;
    if (CALM) { change(); return; }
    if (ul._busy) return;
    ul._busy = true;
    ul.style.minHeight = ul.offsetHeight + 'px';
    const old = $$(':scope > li', ul);
    const outs = old.map((li, k) => li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(28px) rotate(-2deg) scale(.96)' }],
      { duration: 260, delay: k * 55, easing: 'cubic-bezier(.55,0,.8,.5)', fill: 'forwards' }));
    let done = false;
    const swap = () => {
      if (done) return; done = true;
      ul._next(); ul._busy = false; ul.scrollLeft = 0;
      ul.style.minHeight = '';
      // the reveal adds .in as they come into view; a timer makes sure they always arrive
      const fresh = $$(':scope > .rv', ul);
      setTimeout(() => fresh.forEach(li => li.classList.add('in')), 700);
    };
    Promise.all(outs.map(a => a.finished.catch(() => {}))).then(swap);
    setTimeout(swap, 260 + old.length * 55 + 120);
  }
  // shop by category (home): a tile each, saying what it holds with a big house icon on its colour (the cookie on red,
  // the gift on blue with its saving); the ones still to come are frozen over, waiting in the freezer
  const rows = $('#catRows');
  if (rows) {
    // the Bundles tile keeps the brand blue (the Duo's colour); the cookie dough tile is the brand red
    const blue = F[byKey('duo')], maxSave = Math.max(...F.filter(isPack).map(f => f.save));
    const icon = (name, extra = '') => `<span class="cr-pic cr-pic--icon" aria-hidden="true">${mi(name)}${extra}</span>`;
    const list = [
      ...CATS.filter(c => c.live).map(c => ({ href: link('shop.html?cat=' + c.id), name: c.name, sub: `${live(c)} products`, c: c.color || F[0].band, cd: c.colorDeep || F[0].deep, pic: icon(c.id === 'cookie-dough' ? 'mi-cookie' : c.icon) })),
      // the saving is in its line already ("Save up to EGP 136"), so the tile has no seal
      { href: link('shop.html?pack=bundle'), name: 'Bundles', sub: `<span class="cr-long">Two or three boxes · </span>Save up to EGP ${maxSave}`, c: blue.band, cd: blue.deep,
        pic: icon('mi-gift') },
      ...CATS.filter(c => !c.live).map(c => ({ name: c.name, sub: `${mi('mi-snow')}Coming soon`, soon: true, pic: icon(c.icon) })),
    ];
    rows.innerHTML = list.map((x, k) => {
      const inner = `<span class="cr-name">${esc(x.name)}</span>`
        + `<span class="cr-meta"><span class="cr-sub">${x.sub}</span>${x.href ? `<span class="go">${ui('ui-arrow')}</span>` : ''}</span>${x.pic}`;
      return `<li class="cr rv${x.soon ? ' cr--soon' : ''}" style="--d:${k}${x.c ? `;--c:${x.c};--cd:${x.cd}` : ''}">${x.href ? `<a class="cr-in" href="${x.href}">${inner}</a>` : `<div class="cr-in">${inner}</div>`}</li>`;
    }).join('');    seals(rows);
  }
  Cart.badge(false);

  // moves cards to their new places when a list is filtered or sorted (first, last, invert, play)
  function flip(ul, change) {
    const before = new Map($$('.card', ul).map(c => [c.dataset.key || c.dataset.soon, c.getBoundingClientRect()]));
    change();
    if (CALM) return;
    $$('.card', ul).forEach((c, k) => {
      const was = before.get(c.dataset.key || c.dataset.soon), now = c.getBoundingClientRect();
      c.classList.add('in');
      if (!was) { c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); return; }
      const dx = was.left - now.left, dy = was.top - now.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.65,0,.25,1)' });
    });
  }

  /* ───────── Search: a flavour by name or by what's in it, straight to its page ───────── */
  (() => {
    const btn = $('#searchBtn'), panel = $('#search'), input = $('#searchInput'), list = $('#results');
    let open = false;
    function render(q) {
      const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const hits = F.filter(f => words.every(w => (f.name + ' ' + f.desc + ' ' + f.words).toLowerCase().includes(w)));
      list.textContent = '';
      if (!hits.length) { const li = document.createElement('li'); li.className = 'no-results'; li.textContent = `No flavor matches “${q.trim()}”. Try nutella, kinder, pretzel or caramel.`; list.append(li); return; }
      for (const f of hits) {
        const li = document.createElement('li'), a = document.createElement('a');
        a.className = 'result'; a.href = productHref(f);
        a.innerHTML = `<span class="result-img">${thumbHTML(f)}</span><span><b></b><small></small></span><em>${egp(f.price)}</em>`;
        a.querySelector('b').textContent = f.name; a.querySelector('small').textContent = f.desc;
        li.append(a); list.append(li);
      }
    }
    function toggle(v) {
      open = v; panel.classList.toggle('open', v); btn.setAttribute('aria-expanded', v);
      if (v) { render(input.value); input.focus({ preventScroll: true }); } else if (document.activeElement && panel.contains(document.activeElement)) btn.focus();
    }
    btn.addEventListener('click', () => toggle(!open));
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { const first = list.querySelector('.result'); if (first) first.click(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggle(false); });
    addEventListener('pointerdown', e => { if (open && !$('#tools').contains(e.target)) toggle(false); });
  })();

  /* ───────── Phone menu ───────── */
  (() => {
    const sheet = $('#sheet'), burger = $('#burger');
    const set = open => { sheet.classList.toggle('open', open); document.body.classList.toggle('sheet-open', open); burger.setAttribute('aria-expanded', open); if (open) $('#sheetClose').focus(); else burger.focus(); };
    burger.addEventListener('click', () => set(true));
    $('#sheetClose').addEventListener('click', () => set(false));
    $$('a', sheet).forEach(a => a.addEventListener('click', () => set(false)));
    const grp = $('.sheet-group', sheet);
    if (grp) { const b = $('button', grp); b.addEventListener('click', () => { const o = !grp.classList.contains('open'); grp.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }); }
    addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('open')) set(false); });
  })();

  /* ───────── Footer: the newsletter (not connected yet) and the motion switch ───────── */
  (() => {
    const form = $('#news');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#newsEmail', form);
      if (!input.checkValidity()) { input.focus(); toast('That email doesn’t look right yet.'); return; }
      form.classList.add('done'); input.value = '';
      toast('You’re on the list. (Sign-up connects when the store goes live.)');
    });
    const m = $('#motionBtn');
    if (m) m.addEventListener('click', () => {
      try { localStorage.setItem('melt-motion', MOTION_OFF ? 'on' : 'off'); } catch (err) { /* private mode */ }
      location.reload();
    });
  })();
  /* ───────── Shop menu (desktop): opens on hover or keyboard focus, closes on leave or Escape ───────── */
  (() => {
    const shop = $('#shopLink'), mega = $('#mega'), wrap = $('#links');
    if (!shop || !mega) return;
    let t = 0;
    const set = v => { clearTimeout(t); wrap.classList.toggle('mega-open', v); shop.setAttribute('aria-expanded', v); };
    const later = v => { clearTimeout(t); t = setTimeout(() => set(v), v ? 70 : 200); };
    if (FINE) {
      shop.addEventListener('pointerenter', () => later(true));
      mega.addEventListener('pointerenter', () => clearTimeout(t));
      $$('.navlink', wrap).forEach(a => { if (a !== shop) a.addEventListener('pointerenter', () => later(false)); });
      wrap.addEventListener('pointerleave', () => later(false));
    }
    wrap.addEventListener('focusin', e => set(e.target === shop || mega.contains(e.target)));
    wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('mega-open')) { set(false); shop.focus(); } });
  })();

  /* ───────── Sections: melting edges, reveals, questions ───────── */
  Sections = (() => {
    // a melting edge drawn to the width of its svg: the hero band's drip shape, standing still
    function dripPath(W, seed, s, maxLen) {
      const r = rng(seed), list = [], f = v => v.toFixed(1);
      for (let x = 12 + r() * 30 * s; x < W - 12; x += (46 + r() * 80) * s) {
        const n = (5 + r() * 7.5) * s, long = r() < .32;
        list.push({ x, n, L: long ? maxLen * (.55 + r() * .45) * s : (10 + r() * maxLen * .38) * s });
      }
      let d = `M-2 -3H${f(W + 2)}V0`;
      for (const dr of list.sort((a, b) => b.x - a.x)) {
        const sh = Math.min(dr.n * .95, dr.L * .5), be = Math.min(dr.n * 1.32, Math.max(1.5, (dr.L - sh) * .45)), n = Math.min(dr.n, be * .86);
        const cx = dr.x, yb = dr.L - be, yf = Math.max(sh, yb - be * 1.25);
        d += `L${f(cx + n + sh)} 0Q${f(cx + n)} 0 ${f(cx + n)} ${f(sh)}L${f(cx + n)} ${f(yf)}`
          + `C${f(cx + n)} ${f(yf + be * .5)} ${f(cx + be)} ${f(yb - be * .5)} ${f(cx + be)} ${f(yb)}`
          + `A${f(be)} ${f(be)} 0 0 1 ${f(cx - be)} ${f(yb)}`
          + `C${f(cx - be)} ${f(yb - be * .5)} ${f(cx - n)} ${f(yf + be * .5)} ${f(cx - n)} ${f(yf)}`
          + `L${f(cx - n)} ${f(sh)}Q${f(cx - n)} 0 ${f(cx - n - sh)} 0`;
      }
      return d + 'L-2 0Z';
    }
    function layout() {
      $$('[data-drip]').forEach(svg => {
        const W = svg.clientWidth, H = svg.clientHeight;
        if (!W || !H) return;
        const s = svg.dataset.s ? +svg.dataset.s : clamp(W / 1440, .6, 1);
        const d = dripPath(W, +svg.dataset.drip, s, +(svg.dataset.len || 80));
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        // the darker copy sits 5px lower to shade the drips' tips; between the drips the colour runs on over that 5px
        // (the strip), so no hairline of the page shows between the section and its melting edge
        // (on a panel with rounded corners the strip stops where the curve begins)
        const lip = 5 * s, R = Math.min(W / 2, parseFloat(getComputedStyle(svg.parentElement).borderBottomLeftRadius) || 0);
        svg.innerHTML = `<path class="dp" transform="translate(0 ${lip.toFixed(1)})" d="${d}"/><path class="m" d="${d}"/>`
          + `<rect class="m" x="${R.toFixed(1)}" y="-3" width="${(W - 2 * R).toFixed(1)}" height="${(3 + lip + .6).toFixed(1)}"/>`;
      });
    }
    // a melt fitted to the element it masks. A square drip mask stretched over a long, thin band (a review card's
    // colour band, a quiz answer's fill, the result's pour) squashed its round drops into flat pipes; here each one is
    // drawn at the element's real size: solid down to its drip zone, then the house drips, round. Kept up to date as
    // the element is added or resized. [selector, drip zone in px (0: the whole height), height of a ::before (0: own)]
    const FIT = [['.rs-band', 24, 0], ['.pr-card', 16, 40], ['.qz-a-fill', 27, 0], ['.qz-pour', 0, 0], ['.cat-tiles .cr-in', 34, 0], ['.card > .card-media', 30, 0], ['.pdp-stage', 42, 0]];
    const meltURL = (W, H, zone, seed) => {
      const s = clamp(W / 600, .62, 1), z = Math.min(H, zone || H * .85), base = H - z, f = v => v.toFixed(1);
      const d = dripPath(W, seed, s, z / s);
      return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${f(W)} ${f(H)}' preserveAspectRatio='none'><rect x='-2' y='-2' width='${f(W + 4)}' height='${f(base + 2.6)}'/><path transform='translate(0 ${f(base)})' d='${d}'/></svg>`)}")`;
    };
    let fitN = 0;
    const fitOne = (el, zone, pseudoH) => {
      const W = el.clientWidth, H = pseudoH || el.offsetHeight;
      if (!W || !H || (el._mw === W && el._mh === H)) return;
      el._mw = W; el._mh = H; el._ms = el._ms || 13 + (fitN++ % 9) * 11;
      el.style.setProperty('--melt', meltURL(W, H, zone, el._ms));
    };
    const fitRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(en => { const c = en.target._melt; if (c) fitOne(en.target, c[0], c[1]); })) : null;
    function fitMelts(root = document) {
      FIT.forEach(([sel, zone, pseudoH]) => {
        const els = root.matches && root.matches(sel) ? [root] : $$(sel, root);
        els.forEach(el => { if (!el._melt) { el._melt = [zone, pseudoH]; if (fitRO) fitRO.observe(el); } fitOne(el, zone, pseudoH); });
      });
    }
    fitMelts();
    // the footer melts the other way: its red top is cut out in the drips' shape, so whatever is behind it (the page,
    // or the story's boxes rising into it) shows through the drips, instead of a cream layer laid over the red
    const foot = $('.foot');
    if (foot) {
      const fitFoot = () => {
        const W = foot.clientWidth; if (!W || foot._fw === W) return; foot._fw = W;
        const s = clamp(W / 1440, .6, 1), Z = 100, d = dripPath(W, 47, s, 70);
        foot.style.setProperty('--foot-melt', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${Z}' preserveAspectRatio='none'><path fill-rule='evenodd' d='M0 0H${W}V${Z}H0Z${d}'/></svg>`)}")`);
      };
      fitFoot(); addEventListener('resize', fitFoot); if (fitRO) { foot._melt = null; new ResizeObserver(fitFoot).observe(foot); }
    }
    // cards and answers that are written in later get theirs too
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) fitMelts(n); }))).observe(document.body, { childList: true, subtree: true });
    addEventListener('resize', () => FIT.forEach(([sel, zone, pseudoH]) => $$(sel).forEach(el => fitOne(el, zone, pseudoH))));
    // things slide in the first time they come into view; the melting edges run down
    let io = null;
    if ('IntersectionObserver' in window && !CALM) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    function reveal(root = document) {
      const els = $$('.rv, .edge, #footLogo', root).filter(el => !el.classList.contains('in'));
      if (io) els.forEach(el => io.observe(el)); else els.forEach(el => el.classList.add('in'));
    }
    reveal();

    // freezer to fork: drag the line from −18° to 180°; it nudges itself once when it first shows, so it reads as draggable
    $$('.melt-slider').forEach(el => {
      const r = $('input', el), temp = $('.ms-temp', el);
      const set = v => {
        el.style.setProperty('--x', v + '%');
        const c = Math.round(-18 + 198 * (1 - v / 100));
        temp.textContent = (c < 0 ? '−' : '') + Math.abs(c) + '°';
        el.classList.toggle('is-hot', c >= 90);
      };
      r.addEventListener('input', () => set(+r.value));
      set(+r.value);
      el.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse') return;   // the range itself handles a mouse
        el._touched = true;
        const box = el.getBoundingClientRect();
        const to = ev => { const v = Math.max(0, Math.min(100, (ev.clientX - box.left) / box.width * 100)); r.value = v; set(v); };
        const end = () => { el.removeEventListener('pointermove', to); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); };
        to(e); el.addEventListener('pointermove', to); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      });
      if (CALM || !('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return; io.disconnect();
        const keys = [50, 80, 22, 50], dur = 2200, t0 = performance.now();
        const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur), seg = Math.min(keys.length - 2, Math.floor(p * (keys.length - 1))), u = p * (keys.length - 1) - seg;
          const v = keys[seg] + (keys[seg + 1] - keys[seg]) * ease(u); r.value = v; set(v);
          if (p < 1 && !el._touched) requestAnimationFrame(tick);
        };
        r.addEventListener('pointerdown', () => { el._touched = true; }, { once: true });
        setTimeout(() => requestAnimationFrame(tick), 400);
      }, { threshold: .5 });
      io.observe(el);
    });

    // the reviews on the home page: the same stage as a product's
    if ($('.pr--home')) mountReviews($('.pr--home'));

    // section titles rise word by word as they come into view (pages that set a title later just fade it in)
    if (PAGE !== 'story') $$('.title.rv, .deal-title').forEach(el => {
      let k = 0;
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(p); return; }
            const w = document.createElement('span'); w.className = 'tw'; w.style.setProperty('--w', k++);
            const i = document.createElement('span'); i.textContent = p; w.append(i); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('dot') && !n.classList.contains('tw')) walk(n);
      });
      walk(el);
    });

    // the bundle banner
    const dealAdd = $('#dealAdd');
    if (dealAdd) dealAdd.addEventListener('click', e => addToCart(e, byKey('bundle'), $('#dealImg'), dealAdd, $('#dealSeal')));

    // the stamp card: 7 of its 10 stamps, pressed in one by one when it comes into view
    const stamps = $('#stampList'), card = $('#stampCard');
    if (stamps) for (let k = 0; k < 10; k++) {
      const li = document.createElement('li');
      if (k < 7) li.innerHTML = `<svg viewBox="0 0 100 100" style="--k:${k}"><use href="#seal"/><use href="#lg-m" transform="translate(29.2 34.4) scale(.1)" fill="#FFF1E7"/></svg>`;
      stamps.append(li);
    }
    // press the card to stamp it; at ten the free box shows, then the card starts again
    if (stamps && card) {
      const pts = $('#scPts'), left = $('#scLeft'), START = 7;
      const seal = () => '<svg viewBox="0 0 100 100"><use href="#seal"/><use href="#lg-m" transform="translate(29.2 34.4) scale(.1)" fill="#FFF1E7"/></svg>';
      let n = START, busy = false;
      const show = () => { pts.textContent = n; left.textContent = n >= STAMPS_FOR_FREE ? `Your ${STAMPS_FOR_FREE + 1}th box is free` : `${STAMPS_FOR_FREE - n} more for a free box`; };
      const press = () => {
        if (busy || n >= STAMPS_FOR_FREE) return;
        const li = stamps.children[n]; li.innerHTML = seal(); li.classList.add('is-new'); n++; show();
        card.classList.add('was-pressed');
        if (n === STAMPS_FOR_FREE) {
          busy = true; card.classList.add('is-full');
          setTimeout(() => {
            $$('.is-new', stamps).forEach(l => { l.innerHTML = ''; l.classList.remove('is-new'); });
            n = START; show(); card.classList.remove('is-full'); busy = false;
          }, 3400);
        }
      };
      card.addEventListener('click', press);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    }

    // questions open and close smoothly
    function accordions(root = document) {
      $$('.faq-list details', root).forEach(d => {
        if (d._acc) return; d._acc = true;
        const sum = d.querySelector('summary'), a = d.querySelector('.faq-a');
        sum.addEventListener('click', e => {
          if (CALM) return;
          e.preventDefault();
          a.getAnimations().forEach(x => x.cancel());
          if (d.open) {
            const h = a.offsetHeight;
            const shut = a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
            const close = () => { if (shut.playState === 'idle') return; d.open = false; shut.cancel(); };
            shut.onfinish = close; setTimeout(close, 380);
          } else {
            d.open = true;
            const h = a.offsetHeight;
            a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' });
          }
        });
      });
    }
    accordions();

    // a wax seal that turns slowly as you scroll past it
    const turners = $$('[data-turn]');
    function scroll() {
      if (CALM) return;
      turners.forEach(el => {
        const host = el.closest('section') || el, r = host.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
        el.style.setProperty('--sr', (-22 + p * 40).toFixed(2) + 'deg');
      });
    }
    return { layout, scroll, reveal, accordions };
  })();

  /* ───────── Nav: stays with you; tucks up past the ticker, the logo turns red over cream ───────── */
  const Nav = (() => {
    const nav = $('#nav'), logo = $('.nav-logo'), zones = [], covers = [];
    let queued = false;
    function update() {
      queued = false;
      nav.classList.toggle('is-stuck', scrollY > 24);
      // where the logo rests (offsets ignore the nav's slide-in, so this is right even during the intro)
      const x = nav.offsetLeft + logo.offsetLeft + logo.offsetWidth / 2, y = nav.offsetTop + logo.offsetTop + logo.offsetHeight / 2;
      const inside = r => r && r.top <= y && r.bottom > y && (r.left == null || (r.left <= x && r.right > x));
      // a cream band pinned behind the nav (the shop's filter bar) hides whatever colour scrolls under it
      const covered = covers.some(fn => fn());
      const onColor = !covered && (zones.some(fn => inside(fn())) || $$('[data-tone="color"]').some(el => inside(el.getBoundingClientRect())));
      nav.classList.toggle('on-cream', !onColor);
      Sections.scroll();
    }
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    return { update, zone: fn => { zones.push(fn); update(); }, cover: fn => { covers.push(fn); update(); } };
  })();

  // every page but the home one starts with the chrome already in place
  if (PAGE !== 'home') document.body.classList.add('nav-in', 'is-in', 'logo-in');
  let rq = 0;
  const relayout = () => { Sections.layout(); Nav.update(); };
  addEventListener('resize', () => { clearTimeout(rq); rq = setTimeout(relayout, 80); });
  relayout();
  if (document.fonts) document.fonts.ready.then(relayout);

  return { $, $$, clamp, lerp, rng, esc, egp, scallop, sealSvg, ui, mi, link, productHref, CALM, FINE, PAGE, params, F, N, ING, BOX_H, CATS, PACKS, NOTES, TAGS, REVIEWS, DIST, seals, sealSVG, stampSVG, photoArtHTML, meltArtHTML, thumbHTML, dripMask, dropdown, mountReviews, drops, AVG, TOTAL, byKey, ranked, pick, Cart, addToCart, toast, Sections, Nav, cardHTML, soonHTML, artHTML, boxArtHTML, plateSVG, boxImg, renderCards, flip };
};
