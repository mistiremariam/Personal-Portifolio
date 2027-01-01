/* =====================================================
   MISTIREMARIAM GIRMA PORTFOLIO · shared interactions
   Works on every page; page-specific parts only run
   when their elements exist.
===================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== Theme (dark / light), remembered between visits ===== */
  const themeBtn = $('#themeToggle');
  const setTheme = dark => {
    document.body.classList.toggle('dark-mode', dark);
    if (themeBtn) themeBtn.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    try { localStorage.setItem('mg-theme', dark ? 'dark' : 'light'); } catch (e) {}
  };
  let saved = null; try { saved = localStorage.getItem('mg-theme'); } catch (e) {}
  setTheme(saved === 'dark');
  if (themeBtn) themeBtn.addEventListener('click', () => setTheme(!document.body.classList.contains('dark-mode')));

  /* ===== Mobile menu ===== */
  const header = $('header');
  const menuBtn = $('#menuToggle');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      header.classList.toggle('nav-open');
      menuBtn.innerHTML = header.classList.contains('nav-open') ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => header.classList.remove('nav-open')));
  }

  /* ===== Scroll progress, sticky header, back-to-top ===== */
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; document.body.prepend(bar);
  const toTop = document.createElement('button'); toTop.className = 'to-top'; toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>'; document.body.appendChild(toTop);
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100) + '%';
    if (header) header.classList.toggle('scrolled', h.scrollTop > 30);
    toTop.classList.toggle('show', h.scrollTop > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ===== Smooth scroll for in-page links ===== */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ===== Reveal on scroll ===== */
  const revealTargets = $$('.reveal, .stagger');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        /* after the stagger animation, hand transforms back to hover/tilt effects */
        setTimeout(() => $$(':scope > *', en.target).forEach(c => c.classList.add('revealed')), 1200);
        io.unobserve(en.target);
      }
    }), { threshold: 0.12 });
    revealTargets.forEach(el => io.observe(el));
  } else revealTargets.forEach(el => el.classList.add('in'));

  /* ===== Count-up numbers ===== */
  const counters = $$('[data-count]');
  const runCounter = el => {
    const end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } }), { threshold: .6 });
    counters.forEach(c => co.observe(c));
  } else counters.forEach(runCounter);

  /* ===== Typing roles ===== */
  const typed = $('[data-typed]');
  if (typed) {
    const words = JSON.parse(typed.dataset.typed); let w = 0, i = 0, del = false;
    if (reduceMotion) typed.textContent = words[0];
    else (function tick() {
      const word = words[w];
      typed.textContent = word.slice(0, i);
      if (!del && i < word.length) { i++; setTimeout(tick, 70); }
      else if (!del) { del = true; setTimeout(tick, 1600); }
      else if (i > 0) { i--; setTimeout(tick, 35); }
      else { del = false; w = (w + 1) % words.length; setTimeout(tick, 300); }
    })();
  }

  /* ===== Gentle 3D tilt on cards (desktop only) ===== */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ===== Missing images: show a warm gradient instead of a broken icon ===== */
  const failImg = img => { if (img.classList.contains('img-missing')) return; img.classList.add('img-missing'); img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; };
  document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') failImg(e.target); }, true);
  $$('img').forEach(img => { if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) failImg(img); });

  /* ===== Toast ===== */
  let toastEl;
  const toast = msg => {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + msg;
    toastEl.classList.add('show'); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  /* ===== Modal (shared by projects and certificates) ===== */
  let modal;
  const openModal = html => {
    if (!modal) {
      modal = document.createElement('div'); modal.className = 'modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = '<div class="modal-box"><button class="icon-btn modal-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div class="modal-content"></div></div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal-close')) closeModal(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    }
    $('.modal-content', modal).innerHTML = html;
    initSlideshows(modal);
    modal.classList.add('open'); document.body.classList.add('modal-lock');
    $('.modal-close', modal).focus();
  };
  const closeModal = () => {
    if (!modal) return; $$('video', modal).forEach(v => v.pause()); modal.classList.remove('open'); document.body.classList.remove('modal-lock');
    setTimeout(() => { if (!modal.classList.contains('open')) $('.modal-content', modal).innerHTML = ''; }, 400);
  };

  /* ===== Slideshows (arrows, dots, swipe, auto-play) ===== */
  function initSlideshows(root = document) {
    $$('.slideshow-container', root).forEach(box => {
      if (box.dataset.ready) return; box.dataset.ready = 1;
      const slides = $$('.slides', box); if (!slides.length) return;
      let cur = 0;
      const dots = document.createElement('div'); dots.className = 'dots';
      slides.forEach((_, k) => { const d = document.createElement('button'); d.setAttribute('aria-label', 'Slide ' + (k + 1)); d.addEventListener('click', e => { e.stopPropagation(); go(k); }); dots.appendChild(d); });
      box.appendChild(dots);
      const go = k => { slides[cur].classList.remove('current'); dots.children[cur].classList.remove('on'); cur = (k + slides.length) % slides.length; slides[cur].classList.add('current'); dots.children[cur].classList.add('on'); };
      go(0);
      $$('.prev', box).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); go(cur - 1); }));
      $$('.next', box).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); go(cur + 1); }));
      let sx = null;
      box.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
      if (!reduceMotion && slides.length > 1) {
        let timer = setInterval(() => go(cur + 1), 4500);
        box.addEventListener('mouseenter', () => clearInterval(timer));
        box.addEventListener('mouseleave', () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 4500); });
      }
    });
  }
  initSlideshows();

  /* ===== Filter + search (certificates) ===== */
  function setupFilter({ cards, chips, search, empty }) {
    if (!cards.length) return;
    let active = 'all', q = '';
    chips.forEach(c => {
      const cat = c.dataset.filter;
      const n = cat === 'all' ? cards.length : cards.filter(x => x.classList.contains(cat)).length;
      const s = $('.count', c); if (s) s.textContent = n;
    });
    const apply = () => {
      let shown = 0;
      cards.forEach(card => {
        const okCat = active === 'all' || card.classList.contains(active);
        const okQ = !q || card.textContent.toLowerCase().includes(q);
        const show = okCat && okQ;
        if (show) {
          shown++;
          if (card.classList.contains('hide')) { card.classList.add('leaving'); card.classList.remove('hide'); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('leaving'))); }
        } else if (!card.classList.contains('hide')) {
          card.classList.add('leaving'); setTimeout(() => { if (card.classList.contains('leaving')) card.classList.add('hide'); }, 300);
        }
      });
      if (empty) empty.classList.toggle('show', shown === 0);
    };
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.classList.remove('active')); c.classList.add('active'); active = c.dataset.filter; apply();
    }));
    if (search) search.addEventListener('input', () => { q = search.value.trim().toLowerCase(); apply(); });
  }

  /* ---------- Projects page ---------- */
  const grid = $('#projectGrid');
  if (grid) {
    const cards = $$('.project-card', grid);
    const chips = $$('.filter-btn');
    const search = $('#projectSearch');
    const empty = $('#projectsEmpty');
    const resultLine = $('#resultLine');
    const cloud = $('#toolCloud');
    const toolToggle = $('#toolToggle');
    const state = { cat: 'all', q: '', tag: '' };
    const catName = c => { const chip = chips.find(x => x.dataset.filter === c); return chip ? chip.textContent.replace(/\d+/g, '').trim() : c; };
    const tagsOf = card => $$('.project-tags .project-tag', card).map(t => t.textContent.trim());

    /* decorate each card: number, status badge, date, inline "View more" panel */
    cards.forEach((card, k) => {
      const media = $('.media', card);
      if (media) {
        const num = document.createElement('span'); num.className = 'card-num'; num.textContent = String(k + 1).padStart(2, '0');
        media.appendChild(num);
        const st = card.dataset.status;
        if (st) {
          const b = document.createElement('span'); b.className = 'status-badge ' + st;
          b.innerHTML = '<span class="pulse"></span>' + (st === 'award' ? 'Award winner' : 'Ongoing');
          media.appendChild(b);
        }
      }
      const h3 = $('.body h3', card);
      if (card.dataset.date && h3) {
        const d = document.createElement('span'); d.className = 'card-date';
        d.innerHTML = '<i class="fa-regular fa-calendar"></i> ' + card.dataset.date;
        h3.parentNode.insertBefore(d, h3);
      }
      const details = $('.details', card), foot = $('.card-foot', card);
      if (details && foot) {
        const ex = document.createElement('div'); ex.className = 'expand';
        ex.innerHTML = '<div class="expand-inner"><div class="expand-content">' + details.innerHTML + '</div></div>';
        foot.parentNode.insertBefore(ex, foot);
      }
      $$('.project-tags .project-tag', card).forEach(t => { t.classList.add('tagbtn'); t.title = 'Show all projects using ' + t.textContent.trim(); });
    });

    /* counts on category chips */
    chips.forEach(c => {
      const cat = c.dataset.filter;
      const n = cat === 'all' ? cards.length : cards.filter(x => x.classList.contains(cat)).length;
      const s = $('.count', c); if (s) s.textContent = n;
    });

    /* tool cloud, built from every tag used on the page */
    const tagCount = {};
    cards.forEach(c => tagsOf(c).forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; }));
    Object.keys(tagCount).sort((x, y) => tagCount[y] - tagCount[x] || x.localeCompare(y)).forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.tag = t;
      b.innerHTML = t + ' <small>' + tagCount[t] + '</small>';
      cloud.appendChild(b);
    });
    if (toolToggle) toolToggle.addEventListener('click', () => {
      const open = cloud.hidden; cloud.hidden = !open; toolToggle.setAttribute('aria-expanded', open);
    });

    const visible = () => cards.filter(c => !c.classList.contains('hide') && !c.classList.contains('leaving'));

    const apply = () => {
      let shown = 0;
      cards.forEach(card => {
        const ok = (state.cat === 'all' || card.classList.contains(state.cat)) &&
                   (!state.q || card.textContent.toLowerCase().includes(state.q)) &&
                   (!state.tag || tagsOf(card).includes(state.tag));
        if (ok) {
          shown++;
          if (card.classList.contains('hide')) { card.classList.add('leaving'); card.classList.remove('hide'); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('leaving'))); }
          else card.classList.remove('leaving');
        } else if (!card.classList.contains('hide')) {
          card.classList.add('leaving'); setTimeout(() => { if (card.classList.contains('leaving')) card.classList.add('hide'); }, 300);
        }
      });
      if (empty) empty.classList.toggle('show', shown === 0);
      $$('button', cloud).forEach(b => b.classList.toggle('on', b.dataset.tag === state.tag));
      $$('.project-tag.tagbtn').forEach(t => t.classList.toggle('on', t.textContent.trim() === state.tag));
      if (resultLine) {
        const bits = [];
        if (state.cat !== 'all') bits.push('in <b>' + catName(state.cat) + '</b>');
        if (state.tag) bits.push('using <b>' + state.tag + '</b>');
        if (state.q) bits.push('matching "<b>' + state.q.replace(/</g, '&lt;') + '</b>"');
        resultLine.innerHTML = 'Showing <b>' + shown + '</b> of ' + cards.length + ' projects ' + bits.join(' · ') +
          (bits.length ? ' <button class="clear" type="button"><i class="fa-solid fa-xmark"></i> Clear filters</button>' : '');
        const clr = $('.clear', resultLine);
        if (clr) clr.addEventListener('click', () => { state.cat = 'all'; state.q = ''; state.tag = ''; if (search) search.value = '';
          chips.forEach(x => x.classList.toggle('active', x.dataset.filter === 'all')); apply(); });
      }
    };

    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.classList.remove('active')); c.classList.add('active'); state.cat = c.dataset.filter; apply();
    }));
    if (search) search.addEventListener('input', () => { state.q = search.value.trim().toLowerCase(); apply(); });
    const setTag = t => { state.tag = (state.tag === t) ? '' : t; apply(); };
    cloud.addEventListener('click', e => { const b = e.target.closest('button[data-tag]'); if (b) setTag(b.dataset.tag); });
    grid.addEventListener('click', e => {
      const t = e.target.closest('.project-tag.tagbtn');
      if (t && !t.closest('.card-foot')) { e.stopPropagation(); setTag(t.textContent.trim());
        const bar = $('.project-toolbar'); if (bar) bar.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); }
    });

    /* press "/" to jump to search */
    document.addEventListener('keydown', e => {
      if (e.key === '/' && search && document.activeElement !== search && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
    });

    /* grid / list view, remembered */
    const viewBtns = $$('[data-view]');
    const setView = v => { grid.classList.toggle('list-view', v === 'list'); viewBtns.forEach(b => b.classList.toggle('active', b.dataset.view === v)); try { localStorage.setItem('mg-view', v); } catch (e) {} };
    viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    let savedView = null; try { savedView = localStorage.getItem('mg-view'); } catch (e) {}
    if (savedView) setView(savedView);

    /* inline "View more" */
    const toggleExpand = (card, force) => {
      const open = force !== undefined ? force : !card.classList.contains('open');
      card.classList.toggle('open', open);
      const btn = $('[data-expand]', card);
      if (btn) { btn.setAttribute('aria-expanded', open); btn.innerHTML = (open ? 'View less' : 'View more') + ' <i class="fa-solid fa-chevron-down"></i>'; }
    };
    cards.forEach(card => $$('[data-expand]', card).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); toggleExpand(card); })));

    /* videos: play a silent preview on hover, show an icon if the file is missing */
    cards.forEach(card => {
      const v = $('.media video', card); if (!v) return;
      const fallback = () => {
        if (v.classList.contains('video-missing')) return;
        v.classList.add('video-missing');
        const c = document.createElement('div'); c.className = 'cover alt';
        c.innerHTML = '<i class="' + ($('h3 i', card) ? $('h3 i', card).className : 'fa-solid fa-film') + '"></i>';
        v.replaceWith(c); const b = $('.video-badge', card); if (b) b.remove();
      };
      v.addEventListener('error', fallback);
      if (v.networkState === 3) fallback();
      card.addEventListener('mouseenter', () => { if (!v.classList.contains('video-missing')) { const p = v.play(); if (p) p.catch(() => {}); } });
      card.addEventListener('mouseleave', () => { v.pause(); });
    });

    /* cursor glow */
    if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
      cards.forEach(card => card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }));
    }

    /* full view in a pop-up, with previous / next */
    let list = [], idx = 0;
    const render = () => {
      const card = list[idx];
      const title = $('h3', card).innerHTML;
      const media = $('.media', card);
      let mediaHTML = '';
      const slides = media ? $$('.slides img', media) : [];
      const vid = media ? $('video', media) : null;
      if (vid && !vid.classList.contains('video-missing')) {
        mediaHTML = `<div class="modal-media video"><video src="${vid.getAttribute('src')}" controls autoplay playsinline aria-label="${vid.getAttribute('aria-label') || ''}"></video></div>`;
      } else if (slides.length) {
        mediaHTML = '<div class="modal-media"><div class="slideshow-container">' +
          slides.map(im => `<div class="slides"><img src="${im.getAttribute('src') || ''}" alt="${im.alt}"></div>`).join('') +
          '<button class="prev" aria-label="Previous">&#10094;</button><button class="next" aria-label="Next">&#10095;</button></div></div>';
      } else if (media && $('img', media) && $('img', media).getAttribute('src') && !$('img', media).classList.contains('img-missing')) {
        const im = $('img', media); mediaHTML = `<div class="modal-media"><img src="${im.getAttribute('src')}" alt="${im.alt}"></div>`;
      } else if (media && $('.cover', media)) {
        mediaHTML = '<div class="modal-media">' + $('.cover', media).outerHTML + '</div>';
      } else if (media) {
        mediaHTML = '<div class="modal-media"><div class="cover"><i class="' + ($('h3 i', card) ? $('h3 i', card).className : 'fa-solid fa-gears') + '"></i></div></div>';
      }
      const details = $('.details', card), tags = $('.project-tags', card);
      const date = card.dataset.date ? `<span class="card-date"><i class="fa-regular fa-calendar"></i> ${card.dataset.date}</span>` : '';
      const nav = list.length > 1 ? `<div class="modal-nav"><button class="btn secondary small" data-step="-1"><i class="fa-solid fa-arrow-left"></i> Previous</button>
        <span class="count">${idx + 1} / ${list.length}</span>
        <button class="btn secondary small" data-step="1">Next <i class="fa-solid fa-arrow-right"></i></button></div>` : '';
      openModal(mediaHTML + `<div class="modal-body">${date}<h3>${title}</h3>${details ? details.innerHTML : ''}${tags ? '<div class="project-tags">' + tags.innerHTML + '</div>' : ''}</div>` + nav);
      $$('[data-step]', modal).forEach(b => b.addEventListener('click', () => step(+b.dataset.step)));
    };
    const step = d => { idx = (idx + d + list.length) % list.length; render(); };
    const openProject = card => { list = visible(); if (!list.includes(card)) list = cards.slice(); idx = list.indexOf(card); render(); };
    document.addEventListener('keydown', e => {
      if (!modal || !modal.classList.contains('open') || !list.length || !$('.modal-nav', modal)) return;
      if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    });
    cards.forEach(card => $$('[data-open]', card).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); openProject(card); })));
    const rnd = $('#randomProject');
    if (rnd) rnd.addEventListener('click', () => { const v = visible().length ? visible() : cards; openProject(v[Math.floor(Math.random() * v.length)]); });

    /* spotlight carousel */
    const spot = $('#spotlight');
    if (spot) {
      const slides = $$('.spot-slide', spot), dotsBox = $('.spot-dots', spot), bar = $('.spot-progress span', spot);
      const DUR = 6500; let cur = 0, timer = null;
      slides.forEach((_, k) => { const d = document.createElement('button'); d.setAttribute('aria-label', 'Featured project ' + (k + 1)); d.addEventListener('click', () => go(k, true)); dotsBox.appendChild(d); });
      const restartBar = () => { if (!bar || reduceMotion) return; bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = `spotProgress ${DUR}ms linear forwards`; };
      const go = (k, user) => {
        slides[cur].classList.remove('current'); dotsBox.children[cur].classList.remove('on');
        cur = (k + slides.length) % slides.length;
        slides[cur].classList.add('current'); dotsBox.children[cur].classList.add('on');
        restartBar(); if (user) schedule();
      };
      const schedule = () => { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => go(cur + 1), DUR); };
      $('.spot-nav.prev', spot).addEventListener('click', () => go(cur - 1, true));
      $('.spot-nav.next', spot).addEventListener('click', () => go(cur + 1, true));
      spot.addEventListener('mouseenter', () => { spot.classList.add('paused'); clearInterval(timer); });
      spot.addEventListener('mouseleave', () => { spot.classList.remove('paused'); restartBar(); schedule(); });
      let sx = null;
      spot.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      spot.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), true); sx = null; });
      $$('[data-spot-open]', spot).forEach(b => b.addEventListener('click', () => {
        const card = $(b.closest('.spot-slide').dataset.target); if (!card) return;
        openProject(card);
      }));
      go(0); schedule();
    }

    apply();
  }

  /* ---------- Certificates page ---------- */
  const certCards = $$('.cert-card');
  if (certCards.length) {
    setupFilter({ cards: $$('.cert-grid .cert-card'), chips: $$('.cert-btn'), search: $('#certSearch'), empty: $('#certEmpty') });
    certCards.forEach(card => {
      const btn = $('[data-pdf]', card); if (!btn) return;
      btn.addEventListener('click', () => {
        const title = $('h3', card).textContent.trim(), pdf = btn.dataset.pdf;
        openModal(`<div class="modal-body"><h3>${title}</h3><p>${$('p', card).textContent.trim()}</p>
          <iframe src="${encodeURI(pdf)}" title="${title}" loading="lazy"></iframe>
          <p style="margin-top:16px"><a class="btn secondary small" href="${encodeURI(pdf)}" target="_blank" rel="noopener">Open in a new tab <i class="fa-solid fa-arrow-up-right-from-square"></i></a></p></div>`);
      });
    });
  }

  /* ---------- Contact page ---------- */
  const form = $('#contactMailtoForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => $('#' + id).value.trim();
      const body = `Name: ${v('name')}\n\nEmail: ${v('email')}\n\n\nMessage:\n\n${v('message')}\n`;
      window.location.href = `mailto:mistiremariamgirma@gmail.com?subject=${encodeURIComponent(v('subject'))}&body=${encodeURIComponent(body)}`;
      toast('Opening your email app with the message ready');
    });
  }
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const text = b.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Email address copied')).catch(() => toast(text));
  }));

  /* ===== Footer year ===== */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();