/* ==========================================================================
   ROKKEY リニューアル デザイン案 ― 共通の動き
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var R = window.ROKKEY || {};
  var cars = R.cars || [];
  var img = R.img || function (id) { return id; };

  /* ---------- 小さな道具 ---------- */
  function fmt(n) { return Number(n).toLocaleString('ja-JP'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function srcset(id, sizes) {
    return sizes.map(function (w) { return img(id, w) + ' ' + w + 'w'; }).join(', ');
  }

  /* ---------- ヘッダー：スクロールで背景をつけ、下に進むときは隠す ---------- */
  var header = $('.site-header');
  var spCta = $('.sp-cta');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 20);
      // 少し動いたときだけ向きを判断する（細かい揺れで出たり消えたりしないように）
      if (Math.abs(y - lastY) > 8) {
        var hide = y > lastY && y > 480 && !document.body.classList.contains('menu-open');
        header.classList.toggle('is-hidden', hide);
        lastY = y;
      }
      if (y <= 480) header.classList.remove('is-hidden');
    }
    if (spCta) spCta.classList.toggle('is-shown', y > 320);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- いまのページのメニューに印をつける ---------- */
  var page = document.body.getAttribute('data-page');
  if (page) {
    $$('[data-nav="' + page + '"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
  }

  /* ---------- スマホ用メニュー ---------- */
  var toggle = $('.menu-toggle');
  var menu = $('#mobile-menu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'メニューを閉じる' : 'メニューを開く';
    menu.setAttribute('aria-hidden', String(!open));
    if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
  }
  if (toggle && menu) {
    menu.setAttribute('inert', '');
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  /* ---------- スクロールで現れる動き ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;

  function observeReveal(root) {
    $$('[data-reveal]', root).forEach(function (el) {
      // 一覧は、中の項目に順番（--i）をつけて少しずつずらして出す
      if (el.getAttribute('data-reveal') === 'stagger') {
        Array.prototype.forEach.call(el.children, function (child, i) { child.style.setProperty('--i', i); });
      }
      if (io) io.observe(el); else el.classList.add('is-visible');
    });
    observeCount(root);
  }

  /* ---------- 数字を数え上げる（例：0 → 120） ---------- */
  var countIo = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      countIo.unobserve(entry.target);
      runCount(entry.target);
    });
  }, { threshold: 0.6 }) : null;

  function runCount(el) {
    var to = parseFloat(el.getAttribute('data-count-to'));
    var from = parseFloat(el.getAttribute('data-count-from') || '0');
    var digits = Number(el.getAttribute('data-count-digits') || 0);
    var duration = 1800;
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 4); // 最後はゆっくり止まる
      el.textContent = (from + (to - from) * eased).toFixed(digits);
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function observeCount(root) {
    if (!countIo) return;
    $$('[data-count]', root).forEach(function (el) {
      if (el.hasAttribute('data-count-to')) return; // すでに準備済み
      var text = el.textContent.trim();
      var digits = (text.split('.')[1] || '').length;
      el.setAttribute('data-count-to', text);
      el.setAttribute('data-count-digits', digits);
      el.textContent = parseFloat(el.getAttribute('data-count-from') || '0').toFixed(digits);
      countIo.observe(el);
    });
  }

  /* ---------- 写真をゆっくり動かす（パララックス） ---------- */
  // 端末の「視差効果を減らす」設定に関係なく、すべての動きを見せる
  var parallaxEls = $$('[data-parallax]');
  var driftEls = $$('.cta-band'); // 大きな ROKKEY の文字を横に流す帯
  if (parallaxEls.length || driftEls.length) {
    var ticking = false;
    var updateParallax = function () {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        var p = (vh - box.top) / (vh + box.height); // 0 〜 1
        var room = el.offsetHeight - box.height;
        el.style.transform = 'translate3d(0,' + (-p * room).toFixed(1) + 'px,0)';
      });
      driftEls.forEach(function (el) {
        var box = el.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        var p = (vh - box.top) / (vh + box.height);
        el.style.setProperty('--drift', ((0.5 - p) * 180).toFixed(1) + 'px');
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(updateParallax); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  /* ---------- トップのメインビジュアル ---------- */
  function initHero() {
    var slides = $$('.hero__slide');
    if (!slides.length) return;
    var current = $('.hero__current');
    var bar = $('.hero__progress span');
    var ms = 6500;
    var index = 0;
    var timer = null;

    function show(i) {
      slides[index].classList.remove('is-active');
      index = (i + slides.length) % slides.length;
      slides[index].classList.add('is-active');
      if (current) current.textContent = String(index + 1).padStart(2, '0');
      if (bar) {
        bar.classList.remove('is-running');
        void bar.offsetWidth; // アニメーションを最初から
        bar.classList.add('is-running');
      }
    }
    function start() {
      stop();
      timer = window.setInterval(function () { show(index + 1); }, ms);
    }
    function stop() { if (timer) window.clearInterval(timer); timer = null; }

    if (bar) bar.parentElement.style.setProperty('--slide-ms', ms + 'ms');
    show(0);
    if (slides.length < 2) return; // 動きを控える設定でも、写真の切り替え（ふわっと入れ替わる）は続ける
    start();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else { show(index); start(); }
    });
  }

  /* ---------- 在庫車両のカード ---------- */
  function statusTag(car) {
    if (car.status === 'new') return '<span class="car-card__tag car-card__tag--new">New Arrival</span>';
    if (car.status === 'nego') return '<span class="car-card__tag car-card__tag--nego">商談中</span>';
    if (car.status === 'sold') return '<span class="car-card__tag car-card__tag--sold">Sold Out</span>';
    return '';
  }
  function priceBlock(car) {
    if (car.status === 'sold') {
      return '<span class="price__label">ご成約済み</span><span class="price__ask">SOLD</span>';
    }
    if (car.total == null) {
      return '<span class="price__label">支払総額<small>税込</small></span><span class="price__ask">ASK</span>';
    }
    return '<span class="price__label">支払総額<small>税込</small></span>' +
      '<span class="price__value">' + fmt(car.total) + '<span class="price__unit">万円</span></span>';
  }
  function carCard(car, delay) {
    var first = car.images[0];
    return '' +
      '<a class="car-card' + (car.status === 'sold' ? ' is-sold' : '') + '" href="car.html?id=' + encodeURIComponent(car.id) + '" data-reveal' +
      (delay ? ' data-reveal-delay="' + delay + '"' : '') + '>' +
        '<div class="car-card__media">' +
          '<img src="' + img(first, 900) + '" srcset="' + srcset(first, [600, 900, 1300]) + '" ' +
          'sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw" ' +
          'alt="' + esc(car.maker + ' ' + car.name) + '（イメージ写真）" loading="lazy" decoding="async" width="900" height="675">' +
          statusTag(car) +
          '<span class="car-card__view" aria-hidden="true">View Details<span class="btn__arrow"></span></span>' +
        '</div>' +
        '<div class="car-card__body">' +
          '<p class="car-card__maker">' + esc(car.maker) + '</p>' +
          '<h3 class="car-card__name">' + esc(car.name) + '</h3>' +
          '<ul class="car-card__meta"><li>' + car.year + '年</li><li>' + fmt(car.mileage) + 'km</li><li>' + esc(car.type) + '</li></ul>' +
          '<div class="car-card__price">' + priceBlock(car) + '</div>' +
        '</div>' +
      '</a>';
  }
  function byArrival(a, b) { return a.arrival < b.arrival ? 1 : -1; }

  /* トップ：新着の在庫車両 */
  function initFeatured() {
    var box = $('[data-featured-cars]');
    if (!box) return;
    var list = cars.filter(function (c) { return c.status !== 'sold'; }).sort(byArrival).slice(0, 6);
    box.innerHTML = list.map(function (c, i) { return carCard(c, i % 3); }).join('');
    observeReveal(box);
  }

  /* ---------- 在庫一覧：絞り込みと並び替え ---------- */
  function initStock() {
    var form = $('[data-stock-filter]');
    var box = $('[data-stock-list]');
    if (!form || !box) return;
    var countEl = $('[data-stock-count]');
    var makerSel = form.elements.maker;

    var makers = cars.map(function (c) { return c.maker; })
      .filter(function (m, i, arr) { return arr.indexOf(m) === i; }).sort();
    makers.forEach(function (m) {
      var opt = document.createElement('option');
      opt.value = m; opt.textContent = m;
      makerSel.appendChild(opt);
    });

    // URLの条件（例：stock.html?maker=PORSCHE）を反映
    ['maker', 'type', 'price', 'sort'].forEach(function (key) {
      var v = param(key);
      if (v && form.elements[key]) form.elements[key].value = v;
    });

    function priceOf(c) { return c.total == null ? Infinity : c.total; }
    function matchPrice(c, range) {
      if (!range) return true;
      if (range === 'ask') return c.total == null && c.status !== 'sold';
      if (c.total == null) return false;
      if (range === 'u1000') return c.total < 1000;
      if (range === '1000-2000') return c.total >= 1000 && c.total < 2000;
      if (range === 'o2000') return c.total >= 2000;
      return true;
    }

    function render() {
      var f = form.elements;
      var list = cars.filter(function (c) {
        return (!f.maker.value || c.maker === f.maker.value) &&
               (!f.type.value || c.type === f.type.value) &&
               matchPrice(c, f.price.value);
      });
      var sort = f.sort.value;
      list.sort(function (a, b) {
        // 販売済みはいつも最後に
        if ((a.status === 'sold') !== (b.status === 'sold')) return a.status === 'sold' ? 1 : -1;
        if (sort === 'price-asc') return priceOf(a) - priceOf(b);
        if (sort === 'price-desc') {
          var pa = a.total == null ? -1 : a.total, pb = b.total == null ? -1 : b.total;
          return pb - pa;
        }
        if (sort === 'year-desc') return b.year - a.year;
        if (sort === 'mileage-asc') return a.mileage - b.mileage;
        return byArrival(a, b);
      });

      if (countEl) countEl.textContent = list.length;
      if (!list.length) {
        box.innerHTML = '<div class="empty" style="grid-column:1/-1"><p class="heading-sm">条件に合う車両が見つかりませんでした。</p>' +
          '<p>掲載していない車両や、ご希望の車両のお探しも承ります。お気軽にご相談ください。</p>' +
          '<a class="btn btn--ink" href="contact.html?type=search">車両探しを相談する<span class="btn__arrow"></span></a></div>';
        return;
      }
      box.innerHTML = list.map(function (c, i) { return carCard(c, i % 3); }).join('');
      observeReveal(box);

      var q = new URLSearchParams();
      ['maker', 'type', 'price', 'sort'].forEach(function (k) { if (f[k].value) q.set(k, f[k].value); });
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    }

    form.addEventListener('change', render);
    form.addEventListener('reset', function () { window.setTimeout(render, 0); });
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    render();
  }

  /* ---------- 車両詳細 ---------- */
  function initDetail() {
    var box = $('[data-car-detail]');
    if (!box) return;
    var id = param('id');
    var car = id ? cars.find(function (c) { return c.id === id; }) : cars[0];

    if (!car) {
      box.innerHTML = '<div class="empty"><p class="heading-sm">お探しの車両は見つかりませんでした。</p>' +
        '<p>ご成約などにより掲載を終了した可能性があります。</p>' +
        '<a class="btn btn--ink" href="stock.html">在庫一覧へ戻る<span class="btn__arrow"></span></a></div>';
      return;
    }

    var title = car.maker + ' ' + car.name;
    document.title = title + '｜在庫車両｜輸入車ディーラー ROKKEY（ロッキー）';
    var crumb = $('[data-crumb-car]');
    if (crumb) crumb.textContent = title;

    var sold = car.status === 'sold';
    var thumbs = car.images.map(function (im, i) {
      return '<button class="gallery__thumb" type="button" data-index="' + i + '" aria-label="写真' + (i + 1) + 'を表示"' +
        (i === 0 ? ' aria-current="true"' : '') + '><img src="' + img(im, 300) + '" alt="" loading="lazy"></button>';
    }).join('');

    var price;
    if (sold) {
      price = '<div class="price-box__ask"><span class="price__label">この車両はご成約済みです</span><br><span class="price__ask">SOLD OUT</span></div>';
    } else if (car.total == null) {
      price = '<div class="price-box__ask"><span class="price__label">支払総額・車両本体価格（税込）</span><br><span class="price__ask">ASK</span>' +
        '<p class="note" style="margin-top:10px">価格はお問い合わせください。</p></div>';
    } else {
      price = '<div class="price-box__item"><span class="price__label">支払総額<small>税込</small></span><br>' +
        '<span class="price__value">' + fmt(car.total) + '<span class="price__unit">万円</span></span></div>' +
        '<div class="price-box__item"><span class="price__label">車両本体価格<small>税込</small></span><br>' +
        '<span class="price__value">' + fmt(car.base) + '<span class="price__unit">万円</span></span></div>';
    }

    var statusLabel = car.status === 'new' ? '<span class="tag tag--gold">新着</span>' :
      car.status === 'nego' ? '<span class="tag tag--gold">商談中</span>' : '';

    var actions = sold
      ? '<a class="btn btn--ink btn--block" href="contact.html?type=search&car=' + encodeURIComponent(car.id) + '">同等の車両を探してほしい<span class="btn__arrow"></span></a>'
      : '<a class="btn btn--ink btn--block" href="contact.html?type=stock&car=' + encodeURIComponent(car.id) + '">この車について問い合わせる<span class="btn__arrow"></span></a>' +
        '<a class="btn btn--block" href="contact.html?type=visit&car=' + encodeURIComponent(car.id) + '">ご来店・見学を予約する<span class="btn__arrow"></span></a>';

    var s = car.specs || {};
    var rows = [
      ['メーカー', car.maker + '<br><small>' + esc(car.makerJa) + '</small>'],
      ['車名', esc(car.name) + '<br><small>' + esc(car.nameJa) + '</small>'],
      ['年式', car.year + '年'],
      ['走行距離', fmt(car.mileage) + 'km'],
      ['区分', esc(car.type)],
      ['ボディタイプ', esc(car.body)],
      s.engine ? ['エンジン', esc(s.engine)] : null,
      s.drive ? ['駆動方式', esc(s.drive)] : null,
      s.mission ? ['ミッション', esc(s.mission)] : null,
      s.color ? ['ボディカラー', esc(s.color)] : null
    ].filter(Boolean).map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('');

    box.innerHTML = '' +
      '<div class="detail">' +
        '<div class="gallery" data-reveal>' +
          '<div class="gallery__main"><img src="' + img(car.images[0], 1600) + '" srcset="' + srcset(car.images[0], [900, 1400, 2000]) + '" sizes="(max-width: 900px) 100vw, 58vw" alt="' + esc(title) + '（イメージ写真）" width="1600" height="1067"></div>' +
          '<div class="gallery__thumbs">' + thumbs + '</div>' +
          '<p class="note gallery__note">※写真は仮のイメージです。実際の車両とは異なります。</p>' +
        '</div>' +
        '<div class="detail__info" data-reveal="stagger">' +
          '<p class="detail__maker">' + esc(car.maker) + '</p>' +
          '<h1 class="detail__name">' + esc(car.name) + '</h1>' +
          '<p class="detail__name-ja">' + esc(car.makerJa + ' ' + car.nameJa) + '</p>' +
          '<div class="detail__tags"><span class="tag tag--ink">' + esc(car.type) + '</span><span class="tag">' + esc(car.body) + '</span>' + statusLabel + '</div>' +
          '<div class="price-box">' + price + '</div>' +
          '<dl class="detail__key">' +
            '<div><dt>年式</dt><dd>' + car.year + '<small>年</small></dd></div>' +
            '<div><dt>走行距離</dt><dd>' + fmt(car.mileage) + '<small>km</small></dd></div>' +
            '<div><dt>駆動方式</dt><dd>' + esc((s.drive || '—').replace(/（.*）/, '')) + '</dd></div>' +
          '</dl>' +
          '<div class="detail__actions">' + actions +
            '<p class="detail__tel">お電話でのお問い合わせ <a href="tel:0488626411">048-862-6411</a></p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<section class="detail__section split" aria-labelledby="spec-title">' +
        '<div data-reveal>' +
          '<div class="section-head"><p class="section-head__en">Details</p><h2 class="section-head__ja" id="spec-title">車両の詳細</h2></div>' +
          '<p class="detail__comment">' + esc(car.comment) + '</p>' +
          '<p class="detail__comment" style="margin-top:1.4em">ご購入後の点検・車検・修理まで、運輸局指定の自社ファクトリーでお任せいただけます。ご不明な点はお気軽にお問い合わせください。</p>' +
        '</div>' +
        '<div data-reveal data-reveal-delay="1"><table class="table"><tbody>' + rows + '</tbody></table>' +
          '<p class="note" style="margin-top:16px">※エンジン・駆動方式などは車種としての一般的な仕様です。装備や状態の詳細はお問い合わせください。</p></div>' +
      '</section>' +

      '<section class="detail__section" aria-labelledby="support-title">' +
        '<div class="section-head" data-reveal><p class="section-head__en">Support</p><h2 class="section-head__ja" id="support-title">ご購入をサポートする仕組み</h2></div>' +
        '<div class="mini-support">' +
          '<a href="index.html#support" data-reveal><h3>オートローン</h3><p>実質年率2.2%〜、最長120回払い。残価設定型ローンもご用意しています。</p></a>' +
          '<a href="index.html#support" data-reveal data-reveal-delay="1"><h3>独自の保証</h3><p>中古車も対象となる独自の保証をご用意。内容はお車ごとにご案内します。</p></a>' +
          '<a href="factory.html" data-reveal data-reveal-delay="2"><h3>自社ファクトリー</h3><p>点検・車検・修理・板金塗装まで、輸入車を知り尽くした工場が対応します。</p></a>' +
        '</div>' +
      '</section>' +

      '<section class="detail__section" aria-labelledby="related-title">' +
        '<div class="section-head section-head--split" data-reveal><div><p class="section-head__en">Related</p><h2 class="section-head__ja" id="related-title">こちらの車両もおすすめです</h2></div>' +
        '<a class="link-more" href="stock.html">在庫一覧を見る<span class="btn__arrow"></span></a></div>' +
        '<div class="car-grid" data-related></div>' +
      '</section>';

    // 写真の切り替え
    var main = $('.gallery__main img', box);
    $$('.gallery__thumb', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var im = car.images[Number(btn.getAttribute('data-index'))];
        $$('.gallery__thumb', box).forEach(function (b) { b.removeAttribute('aria-current'); });
        btn.setAttribute('aria-current', 'true');
        main.classList.add('is-changing');
        window.setTimeout(function () {
          main.src = img(im, 1600);
          main.srcset = srcset(im, [900, 1400, 2000]);
          main.classList.remove('is-changing');
        }, 250);
      });
    });

    // おすすめ：同じメーカーを優先して3台
    var others = cars.filter(function (c) { return c.id !== car.id && c.status !== 'sold'; });
    others.sort(function (a, b) {
      var sa = a.maker === car.maker ? 0 : 1, sb = b.maker === car.maker ? 0 : 1;
      return sa - sb || byArrival(a, b);
    });
    $('[data-related]', box).innerHTML = others.slice(0, 3).map(function (c, i) { return carCard(c, i); }).join('');
    observeReveal(box);
  }

  /* ---------- お知らせ ---------- */
  function initNews() {
    var box = $('[data-news]');
    if (!box || !R.news) return;
    box.innerHTML = R.news.map(function (n) {
      return '<li class="news-item"><a href="#">' +
        '<time datetime="' + n.date + '">' + n.date.replace(/-/g, '.') + '</time>' +
        '<span class="news-item__cat">' + esc(n.cat) + '</span>' +
        '<span class="news-item__title">' + esc(n.title) + '</span>' +
        '<span class="news-item__arrow" aria-hidden="true"></span></a></li>';
    }).join('');
  }

  /* ---------- お問い合わせ：車両名などを自動で入れる ---------- */
  function initContactPrefill() {
    var form = $('[data-contact-form]');
    if (!form) return;
    var typeMap = {
      stock: '在庫車両について',
      visit: 'ご来店・見学のご予約',
      search: 'ご希望の車両探し',
      import: '新車並行輸入のご相談',
      factory: '整備・車検・修理のご相談',
      purchase: '買取・下取りのご相談'
    };
    var type = param('type');
    if (type && typeMap[type] && form.elements.inquiry) form.elements.inquiry.value = typeMap[type];
    var id = param('car');
    var car = id && cars.find(function (c) { return c.id === id; });
    if (car && form.elements.car) form.elements.car.value = car.maker + ' ' + car.name + '（' + car.year + '年 / ' + fmt(car.mileage) + 'km）';
  }

  /* ---------- フォーム（デザイン案のため送信はしない） ---------- */
  function initForms() {
    $$('form[data-demo-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        var done = document.getElementById(form.getAttribute('data-done'));
        form.hidden = true;
        if (done) {
          done.classList.add('is-shown');
          done.setAttribute('tabindex', '-1');
          done.focus({ preventScroll: true });
          done.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  /* ---------- ページの切り替え：ふわっと消えてから次のページへ ---------- */
  function initPageLeave() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.protocol !== location.protocol || url.origin !== location.origin) return; // 電話・外部サイトはそのまま
      if (url.pathname === location.pathname && url.search === location.search) return; // 同じページ内の移動
      e.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(function () { location.href = url.href; }, 360);
    });
    // 「戻る」で戻ってきたときに、消えたままにならないように
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) document.body.classList.remove('is-leaving');
    });
  }

  /* ---------- ご提案用デザイン案の表示：× で閉じたら、そのタブでは出さない ---------- */
  function initProposalBadge() {
    var badge = $('[data-proposal-badge]');
    if (!badge) return;
    var key = 'rokkey-proposal-closed';
    try { if (window.sessionStorage.getItem(key) === '1') badge.classList.add('is-closed'); } catch (err) {}
    var close = $('[data-proposal-close]', badge);
    if (close) close.addEventListener('click', function () {
      badge.classList.add('is-closed');
      try { window.sessionStorage.setItem(key, '1'); } catch (err) {}
    });
  }

  /* ---------- はじめに動かす ---------- */
  initPageLeave();
  initProposalBadge();
  initHero();
  initFeatured();
  initStock();
  initDetail();
  initNews();
  initContactPrefill();
  initForms();
  observeReveal(document);
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  window.requestAnimationFrame(function () {
    window.setTimeout(function () { document.body.classList.add('is-loaded'); }, 80);
  });
})();
