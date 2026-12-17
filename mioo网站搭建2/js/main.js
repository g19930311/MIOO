/* MIOO 玩具工厂 — clone interactions */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- header shadow ---------- */
  var header = $('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- mobile menu ---------- */
  var menu = $('#mobileMenu'), toggle = $('.menu-toggle'), closeBtn = $('.mm-close');
  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(menu.hidden); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- toast ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  window.toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  };

  /* ---------- hero carousel ---------- */
  var heroWord = $('#heroWord'), heroSub = $('#heroSub'), heroPhoto = $('#heroPhoto'), heroToy = $('#heroToy'), pager = $('#heroPager');
  var slides = [
    { word: '瞬间', sub: '变成值得握在手里的纪念', photo: 'assets/hero-bassist-photo.webp', toy: 'assets/hero-bassist-toy.webp', pa: '舞台上弹贝斯的白裙女乐手', ta: '同款造型的收藏手办' },
    { word: '派对合影', sub: '变成一件纪念品', photo: 'assets/hero-party-photo.webp', toy: 'assets/hero-party-toy.webp', pa: '派对合影：脸颊一吻和烟花', ta: '红衬衫和银裙的配对公仔' },
    { word: '好友', sub: '变成一件永恒的纪念', photo: 'assets/hero-man-with-cat-photo.webp', toy: 'assets/hero-man-with-cat-toy.webp', pa: '戴眼镜的年轻人抱着灰猫', ta: '人和猫合成一只收藏手办' },
    { word: '身边的人', sub: '变成小小艺术品', photo: 'assets/hero-mom-and-baby-photo.webp', toy: 'assets/hero-mom-and-baby-toy.webp', pa: '门廊前抱着宝宝的母亲', ta: '母子合成一枚收藏钥匙扣' },
    { word: '照片', sub: '变成永远陪伴的手办', photo: 'assets/hero-woman-with-cat-photo.webp', toy: 'assets/hero-woman-with-cat-toy.webp', pa: '戴眼镜的女子抱着黑白猫', ta: '一人一猫合成一只收藏手办' },
    { word: '爱情故事', sub: '变成值得收藏的手办', photo: 'assets/hero-cafe-couple-photo.webp', toy: 'assets/hero-cafe-couple-toy.webp', pa: '晴天咖啡窗边聊天的情侣', ta: '情侣变成两只收藏手办' },
    { word: '搭子', sub: '变成真实的实体手办', photo: 'assets/hero-man-with-dog-photo.webp', toy: 'assets/hero-man-with-dog-toy.webp', pa: '戴眼镜的男子亲吻长毛狗', ta: '男子和狗变成两只手办加钥匙扣' }
  ];
  if (heroWord && heroPhoto) {
    var cur = 1, timer = null, animating = false;
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', '查看示例：' + s.word);
      if (i === 1) b.className = 'active';
      b.addEventListener('click', function () { go(i); });
      if (pager) pager.appendChild(b);
    });
    var dots = pager ? $$('button', pager) : [];
    function render(idx) {
      var s = slides[idx];
      heroWord.textContent = s.word; heroSub.textContent = s.sub;
      heroPhoto.src = s.photo; heroPhoto.alt = s.pa;
      heroToy.src = s.toy; heroToy.alt = s.ta;
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }
    function go(idx) {
      if (animating) return;
      idx = (idx + slides.length) % slides.length;
      animating = true;
      heroWord.classList.add('swap');
      setTimeout(function () {
        cur = idx; render(cur);
        heroWord.classList.remove('swap');
        setTimeout(function () { animating = false; }, 240);
      }, 200);
      restart();
    }
    function next() { go(cur + 1); }
    function restart() { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) go(cur + 1); }, 4500); }
    var prevBtn = $('.hero-arrow.prev'), nextBtn = $('.hero-arrow.next');
    if (prevBtn) prevBtn.addEventListener('click', function () { go(cur - 1); });
    if (nextBtn) nextBtn.addEventListener('click', next);
    var hero = $('.hero');
    if (hero) {
      hero.addEventListener('mouseenter', function () { clearInterval(timer); });
      hero.addEventListener('mouseleave', restart);
    }
    render(cur);
    restart();
  }

  /* ---------- press modal ---------- */
  var press = {
    forbes: { img: 'assets/press-forbes-art.webp', title: 'Forbes：Reddit 创始人 Ohanian 领投 MIOO 5400 万美元融资' },
    variety: { img: 'assets/press-variety-art.webp', title: 'Variety：MIOO Records 携 Pharrell Williams、Lil Wayne 与 Lil Yachty 单曲上线' },
    vogue: { img: 'assets/press-vogue-art.webp', title: 'Vogue Business：100 位创新者，Pharrell Williams 为 MIOO 策划数字可穿戴藏品' }
  };
  var modal = $('#pressModal');
  if (modal) {
    var mImg = $('img', modal), mTitle = $('h3', modal);
    function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
    $$('[data-press]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = press[b.getAttribute('data-press')]; if (!d) return;
        mImg.src = d.img; mImg.alt = d.title; mTitle.textContent = d.title;
        modal.hidden = false; document.body.style.overflow = 'hidden';
      });
    });
    var mc = $('.modal-close', modal);
    if (mc) mc.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  }

  /* ---------- community videos ---------- */
  $$('.review-video .media').forEach(function (m) {
    var v = $('video', m), card = m.closest('.review-video');
    if (!v) return;
    m.addEventListener('click', function () {
      if (v.paused) { v.play(); card.classList.add('playing'); if (v.requestFullscreen) {} }
      else { v.pause(); card.classList.remove('playing'); }
    });
    v.addEventListener('pause', function () { card.classList.remove('playing'); });
  });

  /* ---------- newsletter ---------- */
  var newsForm = $('#newsForm');
  if (newsForm) {
    var msg = $('.news-msg', newsForm.parentElement) || $('.news-msg');
    var btn = $('button', newsForm), input = $('input', newsForm);
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (input.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { if (msg) msg.textContent = '请输入有效的邮箱地址。'; input.focus(); return; }
      btn.disabled = true; btn.textContent = '保存中…';
      setTimeout(function () {
        btn.disabled = false; btn.textContent = '已保存 ✓';
        if (msg) msg.textContent = '快去看看邮箱里的优惠码，已发送至 ' + v;
        input.value = '';
        setTimeout(function () { btn.textContent = '保存邮箱'; }, 2600);
      }, 700);
    });
  }

  /* ---------- product configurator ---------- */
  var toyData = {
    '3in': { title: '3 英寸的你，全彩呈现', price: '$79 起', old: '$89', feats: ['3 英寸手办', '全彩 3D 打印', 'MIOO 原创画风'], poster: 'assets/toy-3in.webp', video: 'assets/toy-3in.mp4' },
    '4in': { title: '4 英寸的你，全彩呈现', price: '$116 起', old: '$129', feats: ['4 英寸手办', '全彩 3D 打印', 'MIOO 原创画风'], poster: 'assets/toy-4in.webp', video: 'assets/toy-4in.mp4' },
    'keychain': { title: '2 英寸的你，全彩呈现', price: '$39 起', old: '$45', feats: ['2 英寸钥匙扣', '全彩 3D 打印', '含钥匙链'], poster: 'assets/toy-keychain.webp', video: 'assets/toy-keychain.mp4' }
  };
  var toyTabs = $$('.toy-tab');
  if (toyTabs.length) {
    var tTitle = $('#toyTitle'), tPrice = $('#toyPrice'), tOld = $('#toyOld'), tFeats = $('#toyFeats'), tVideo = $('#toyVideo');
    toyTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var d = toyData[tab.getAttribute('data-size')]; if (!d) return;
        toyTabs.forEach(function (t) { t.classList.toggle('active', t === tab); t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        tTitle.textContent = d.title; tPrice.textContent = d.price; tOld.textContent = d.old;
        tFeats.innerHTML = d.feats.map(function (f) { return '<li>' + f + '</li>'; }).join('');
        if (tVideo) { tVideo.poster = d.poster; tVideo.src = d.video; tVideo.load(); tVideo.play().catch(function () {}); }
      });
    });
  }

  /* ---------- bundle / add to cart ---------- */
  $$('[data-add-to-cart]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (b.tagName === 'A') e.preventDefault();
      window.toast('已加入购物车 — ' + (b.getAttribute('data-add-to-cart') || 'MIOO 手办'));
    });
  });

  /* ---------- dropzones (final CTA) ---------- */
  $$('.dropzone[data-dropzone]').forEach(function (dz) {
    var fileInput = $('input[type=file]', dz);
    dz.addEventListener('click', function (e) {
      if (e.target.closest('a,button')) return;
      if (e.target === fileInput) return;
      if (fileInput) fileInput.click(); else window.location.href = 'create.html';
    });
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('drag'); }); });
    dz.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) window.location.href = 'create.html';
    });
    if (fileInput) fileInput.addEventListener('change', function () { if (fileInput.files.length) window.location.href = 'create.html'; });
  });

  /* ---------- cookie consent ---------- */
  var cookie = $('#cookieBar');
  if (cookie) {
    var KEY = 'mioo_cookie_consent';
    var stored = null; try { stored = localStorage.getItem(KEY); } catch (e) {}
    if (stored) cookie.hidden = true;
    $$('button', cookie).forEach(function (b) {
      b.addEventListener('click', function () {
        try { localStorage.setItem(KEY, b.getAttribute('data-choice') || 'allow'); } catch (e) {}
        cookie.hidden = true;
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.12 });
      reveals.forEach(function (el) { io.observe(el); });
    } else reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- create page ---------- */
  var uploadDrop = $('#uploadDrop'), uploadInput = $('#uploadInput'), thumbs = $('#uploadThumbs'), altBtn = $('#altTextBtn'), altBox = $('#altTextBox');
  var createBtn = $('#createBtn'), result = $('#createResult'), sizePills = $$('.size-pills button');
  var chosen = 0;
  if (uploadDrop && uploadInput) {
    uploadDrop.addEventListener('click', function (e) { if (e.target === uploadInput) return; uploadInput.click(); });
    ['dragenter', 'dragover'].forEach(function (ev) { uploadDrop.addEventListener(ev, function (e) { e.preventDefault(); uploadDrop.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { uploadDrop.addEventListener(ev, function (e) { e.preventDefault(); uploadDrop.classList.remove('drag'); }); });
    uploadDrop.addEventListener('drop', function (e) { handleFiles(e.dataTransfer.files); });
    uploadInput.addEventListener('change', function () { handleFiles(uploadInput.files); });
  }
  function handleFiles(files) {
    if (!files) return;
    var arr = Array.prototype.slice.call(files).filter(function (f) { return /^image\/(jpeg|png)$/.test(f.type); }).slice(0, 2);
    if (!arr.length) { window.toast('请上传 JPG 或 PNG 格式的照片'); return; }
    chosen = arr.length; thumbs.innerHTML = '';
    arr.forEach(function (f) {
      var im = document.createElement('img'); im.alt = f.name; im.src = URL.createObjectURL(f); thumbs.appendChild(im);
    });
    if (createBtn) createBtn.disabled = false;
  }
  if (altBtn && altBox) altBtn.addEventListener('click', function () { altBox.classList.toggle('show'); if (altBox.classList.contains('show')) altBox.focus(); });
  if (altBox) altBox.addEventListener('input', function () { if (createBtn) createBtn.disabled = !(altBox.value.trim().length > 0 || chosen > 0); });
  if (createBtn) createBtn.addEventListener('click', function () {
    if (createBtn.disabled) return;
    createBtn.textContent = '正在生成你的手办…'; createBtn.disabled = true;
    setTimeout(function () {
      createBtn.textContent = '生成手办'; createBtn.disabled = false;
      if (result) { result.classList.add('show'); result.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }, 1100);
  });
  sizePills.forEach(function (p) {
    p.addEventListener('click', function () { sizePills.forEach(function (x) { x.classList.toggle('active', x === p); }); });
  });

  /* ---------- gift page ---------- */
  var giftOpts = $$('.gift-opt'), giftNext = $('#giftNext'), giftContinue = $('#giftContinue');
  giftOpts.forEach(function (o) {
    o.addEventListener('click', function () { giftOpts.forEach(function (x) { x.classList.toggle('selected', x === o); x.setAttribute('aria-checked', x === o ? 'true' : 'false'); }); });
  });
  if (giftContinue && giftNext) giftContinue.addEventListener('click', function () { giftNext.classList.add('show'); giftNext.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  var giftForm = $('#giftForm') || $('#giftNext');
  if (giftForm) giftForm.addEventListener('submit', function (e) { e.preventDefault(); window.toast('礼品卡已加入购物车（演示）'); });

  /* ---------- explore scroll spy ---------- */
  var tabs = $$('.explore-tabs a');
  if (tabs.length && 'IntersectionObserver' in window) {
    var map = {};
    tabs.forEach(function (t) { var id = t.getAttribute('href').slice(1); var s = document.getElementById(id); if (s) map[id] = t; });
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { tabs.forEach(function (t) { t.classList.remove('active'); }); var tab = map[en.target.id]; if (tab) tab.classList.add('active'); } });
    }, { rootMargin: '-150px 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) sio.observe(s); });
  }
})();
