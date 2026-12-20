(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  const STORAGE_KEYS = {
    glass: 'tasarim-v1-glass',
    theme: 'tasarim-v1-theme',
    palette: 'tasarim-v1-palette',
    favs: 'tasarim-v1-fav-loaders',
    snow: 'tasarim-v1-snow',
  };

  const LOADERS = [
    { id: 'bouncing-ball', name: 'Bouncing Ball', html: '<div class="ldr-bouncing-ball"></div>' },
    { id: 'spinner-arc', name: 'Spinner Arc', html: '<div class="ldr-spinner-arc"></div>' },
    { id: 'bouncing-dots', name: 'Bouncing Dots', html: '<div class="ldr-bouncing-dots"><span></span><span></span><span></span></div>' },
    { id: 'pulse-rings', name: 'Pulse Rings', html: '<div class="ldr-pulse-rings"><span></span><span></span></div>' },
    { id: 'indeterminate-bar', name: 'Indeterminate Bar', html: '<div class="ldr-indeterminate-bar"><span></span></div>' },
    { id: 'skeleton-shimmer', name: 'Skeleton Shimmer', html: '<div class="ldr-skeleton-shimmer"></div>' },
    { id: 'orbit', name: 'Orbit', html: '<div class="ldr-orbit"></div>' },
    { id: 'equalizer-bars', name: 'Equalizer Bars', html: '<div class="ldr-equalizer"><span></span><span></span><span></span><span></span></div>' },
    { id: 'square-morph', name: 'Square Morph', html: '<div class="ldr-square-morph"></div>' },
    { id: 'liquid-fill', name: 'Liquid Fill', html: '<div class="ldr-liquid-fill"></div>' },
    { id: 'dot-grid-wave', name: 'Dot Grid Wave', html: `<div class="ldr-dot-grid">${'<span></span>'.repeat(9)}</div>` },
    {
      id: 'infinity-trail',
      name: 'Infinity Trail',
      html: '<svg class="ldr-infinity-trail" viewBox="0 0 64 32" aria-hidden="true"><path d="M16,16 C16,7 26,7 32,16 C38,25 48,25 48,16 C48,7 38,7 32,16 C26,25 16,25 16,16 Z"/></svg>',
    },
    { id: 'flipping-square', name: 'Flipping Square', html: '<div class="ldr-flipping-square"></div>' },
    { id: 'gradient-ring', name: 'Gradient Ring', html: '<div class="ldr-gradient-ring"></div>' },
    { id: 'typing-dots', name: 'Typing Dots', html: '<div class="ldr-typing-dots"><span></span><span></span><span></span></div>' },
    { id: 'spoke-spinner', name: 'Spoke Spinner', html: `<div class="ldr-spoke-spinner">${'<span></span>'.repeat(8)}</div>` },
    {
      id: 'percent-bar',
      name: 'Percent Bar',
      html: '<div class="ldr-percent-bar"><div class="ldr-percent-track"><span></span></div><b class="pct-live">64%</b></div>',
    },
    { id: 'chasing-squares', name: 'Chasing Squares', html: '<div class="ldr-chasing-squares"><span></span><span></span></div>' },
    { id: 'text-shimmer', name: 'Text Shimmer', html: '<div class="ldr-text-shimmer">Yükleniyor…</div>' },
    { id: 'battery-charge', name: 'Battery Charge', html: '<div class="ldr-battery-charge"><span></span><span></span><span></span></div>' },
  ];

  const SEARCH_ITEMS = [
    'Liquid Glass Kart',
    'Liquid Glass Sidebar',
    'Liquid Glass Arama',
    'Smoked Optical Glass',
    'Ice Buzlu Cam',
    'Glassy Sidebar Morf',
    '3D Press Button',
    'Progress Morph Button',
    'Spotlight Button',
    'Battery Charge Loader',
    'Skeleton Shimmer',
    'Lunar Eclipse Switch',
  ];

  const CHART_DATA = {
    weekly: {
      labels: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
      theory: [28, 36, 44, 42, 62, 74, 80],
      practice: [18, 25, 31, 48, 56, 68, 72],
      lexicon: [12, 18, 26, 30, 44, 52, 60],
    },
    monthly: {
      labels: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'],
      theory: [35, 50, 58, 72, 81, 92],
      practice: [22, 34, 46, 60, 74, 84],
      lexicon: [16, 28, 35, 42, 58, 69],
    },
    yearly: {
      labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
      theory: [24, 30, 38, 46, 52, 60, 58, 67, 74, 82, 88, 95],
      practice: [18, 22, 29, 36, 44, 51, 56, 62, 68, 75, 81, 89],
      lexicon: [12, 16, 21, 28, 34, 40, 46, 52, 59, 66, 73, 80],
    },
  };

  function safeGet(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* depolama kısıtlıysa sessiz geç */
    }
  }

  function isReducedMotion() {
    return reducedMotionQuery.matches;
  }

  function loadFavs() {
    try {
      const parsed = JSON.parse(safeGet(STORAGE_KEYS.favs, '[]'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  let favLoaders = loadFavs();
  let activeTab = 'overview';
  let activeModalLoaderId = null;
  let currentChartRange = 'weekly';

  /* ---------- Toast & Partikül ---------- */
  const toastHost = document.getElementById('toastHost');
  function showToast(message) {
    if (!toastHost || !message) return;
    const toast = document.createElement('div');
    toast.className = 'toast glass-surface';
    toast.textContent = message;
    toastHost.appendChild(toast);

    while (toastHost.children.length > 3) {
      toastHost.removeChild(toastHost.firstElementChild);
    }

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px) scale(0.95)';
      window.setTimeout(() => toast.remove(), 220);
    }, 2200);
  }

  const particleLayer = document.getElementById('particleLayer');
  function spawnParticles(x, y, colors, count = 14) {
    if (!particleLayer || isReducedMotion()) return;
    const palette = colors || ['#6366f1', '#38bdf8', '#a855f7', '#fbbf24'];

    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'particle-dot';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 34 + Math.random() * 54;
      dot.style.left = `${x - 3}px`;
      dot.style.top = `${y - 3}px`;
      dot.style.background = palette[i % palette.length];
      dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      particleLayer.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove(), { once: true });
      window.setTimeout(() => dot.remove(), 750);
    }
  }

  function burstFromElement(el, colors, count = 14) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    spawnParticles(r.left + r.width / 2, r.top + r.height / 2, colors, count);
  }

  /* ---------- Tema, Palet ve Cam ---------- */
  const themeWipe = document.getElementById('themeWipe');
  const sidebarNightSwitch = document.getElementById('sidebarNightSwitch');
  const eclipseBtn = document.getElementById('ogEclipseBtn');
  const eclipseLabel = document.getElementById('ogEclipseLabel');
  const eclipseKnob = document.getElementById('ogEclipseKnob');

  const MOON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  function applyTheme(theme) {
    const valid = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = valid;
    safeSet(STORAGE_KEYS.theme, valid);
    const isDark = valid === 'dark';

    if (sidebarNightSwitch) sidebarNightSwitch.setAttribute('aria-checked', String(isDark));
    if (eclipseBtn) {
      eclipseBtn.setAttribute('aria-checked', String(isDark));
      eclipseBtn.classList.toggle('is-day', !isDark);
    }
    if (eclipseLabel) {
      eclipseLabel.textContent = isDark ? 'Lunar' : 'Solar';
      eclipseLabel.style.transition = isReducedMotion() ? 'none' : 'transform 320ms cubic-bezier(0.34,1.56,0.64,1)';
      eclipseLabel.style.transform = isDark ? 'translateX(0)' : 'translateX(44px)';
    }
    if (eclipseKnob) {
      eclipseKnob.innerHTML = isDark ? MOON_SVG : SUN_SVG;
      eclipseKnob.style.transform = isDark ? 'translateX(0)' : 'translateX(-98px)';
    }
  }

  function applyGlass(glass, notify = false) {
    const allowed = ['liquid', 'smoked', 'ice'];
    const valid = allowed.includes(glass) ? glass : 'liquid';
    root.dataset.glass = valid;
    safeSet(STORAGE_KEYS.glass, valid);
    document.querySelectorAll('[data-glass-opt]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.glassOpt === valid);
    });
    if (notify) {
      const names = { liquid: 'Liquid Glass', smoked: 'Smoked Optical Glass', ice: 'Ice (Buzlu Cam)' };
      showToast(`Cam stili: ${names[valid]}`);
    }
  }

  function applyPalette(palette, originEl = null, notify = false) {
    const valid = palette === 'ember' ? 'ember' : 'fluenta';
    root.dataset.palette = valid;
    safeSet(STORAGE_KEYS.palette, valid);
    document.querySelectorAll('[data-palette-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.paletteBtn === valid);
    });

    if (themeWipe && !isReducedMotion() && notify) {
      if (originEl) {
        const rect = originEl.getBoundingClientRect();
        themeWipe.style.setProperty('--wipe-x', `${rect.left + rect.width / 2}px`);
        themeWipe.style.setProperty('--wipe-y', `${rect.top + rect.height / 2}px`);
      } else {
        themeWipe.style.setProperty('--wipe-x', '50%');
        themeWipe.style.setProperty('--wipe-y', '50%');
      }
      themeWipe.classList.remove('is-animating');
      void themeWipe.offsetWidth;
      themeWipe.classList.add('is-animating');
    }

    if (notify) {
      showToast(`Palet: ${valid === 'ember' ? 'Ember (Sıcak)' : 'Fluenta (Soğuk)'}`);
    }
  }

  applyTheme(safeGet(STORAGE_KEYS.theme, 'dark'));
  applyGlass(safeGet(STORAGE_KEYS.glass, 'liquid'), false);
  applyPalette(safeGet(STORAGE_KEYS.palette, 'fluenta'), null, false);

  document.querySelectorAll('[data-glass-opt]').forEach((btn) => {
    btn.addEventListener('click', () => applyGlass(btn.dataset.glassOpt, true));
  });

  document.querySelectorAll('[data-palette-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (root.dataset.palette !== btn.dataset.paletteBtn) {
        applyPalette(btn.dataset.paletteBtn, btn, true);
      }
    });
  });

  if (sidebarNightSwitch) {
    sidebarNightSwitch.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Gece modu açık' : 'Gündüz modu açık');
    });
  }

  if (eclipseBtn) {
    eclipseBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Lunar Eclipse: Gece' : 'Lunar Eclipse: Gündüz');
    });
  }

  /* ---------- Sidebar (Morf + Kayan Işık + Drawer) ---------- */
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sidebarSearch = document.getElementById('sidebarSearch');
  const mobileQuery = window.matchMedia('(max-width: 860px)');
  let dock = null;
  let rail = null;
  let railToggle = null;

  function setDrawerOpen(open) {
    if (!sidebar || !sidebarBackdrop) return;
    sidebar.classList.toggle('is-drawer-open', open);
    sidebarBackdrop.classList.toggle('is-open', open);
  }

  /* Masaüstü/tablet yatay: dar ray (sabit 70px) + üstüne açılan ayrı 248px panel.
     Panel yalnızca transform/opacity ile açılır; main-area yeniden akmaz. */
  function setSidebarOpen(open) {
    if (!dock) return;
    if (open && mobileQuery.matches) { setDrawerOpen(true); return; }
    const next = Boolean(open);
    if (dock.classList.contains('is-open') === next) return;
    if (typeof window.__uiLabSnowHold === 'function') window.__uiLabSnowHold(380);
    const active = document.activeElement;
    const moveFocusTo = next
      ? (rail && rail.contains(active) ? sidebarToggle : null)
      : (sidebar && sidebar.contains(active) ? railToggle : null);
    dock.classList.toggle('is-open', next);
    if (moveFocusTo) window.requestAnimationFrame(() => moveFocusTo.focus({ preventScroll: true }));
  }

  function buildDock() {
    if (!sidebar || !sidebar.parentNode) return;
    rail = sidebar.cloneNode(true);
    rail.classList.add('sidebar-rail');
    rail.classList.remove('is-expanded', 'is-drawer-open');
    rail.removeAttribute('id');
    rail.querySelectorAll('[id]').forEach((el) => {
      const origId = el.id;
      el.removeAttribute('id');
      if (el.classList.contains('mini-switch')) {
        const orig = document.getElementById(origId);
        el.addEventListener('click', () => { if (orig) orig.click(); });
        if (orig) {
          const copyState = () => el.setAttribute('aria-checked', orig.getAttribute('aria-checked') || 'false');
          copyState();
          new MutationObserver(copyState).observe(orig, { attributes: true, attributeFilter: ['aria-checked'] });
        }
      }
    });
    sidebar.classList.add('sidebar-panel', 'is-expanded');

    dock = document.createElement('div');
    dock.className = 'sidebar-dock';
    sidebar.parentNode.insertBefore(dock, sidebar);
    dock.appendChild(rail);
    dock.appendChild(sidebar);

    railToggle = rail.querySelector('.sidebar-toggle');
    if (railToggle) {
      railToggle.setAttribute('aria-label', 'Menüyü genişlet');
      railToggle.setAttribute('aria-expanded', 'false');
      railToggle.addEventListener('click', () => setSidebarOpen(true));
    }
    if (sidebarToggle) {
      sidebarToggle.setAttribute('aria-label', 'Menüyü daralt');
      sidebarToggle.setAttribute('aria-expanded', 'true');
      const tip = sidebarToggle.querySelector('.tooltip');
      if (tip) tip.textContent = 'Daralt';
      sidebarToggle.addEventListener('click', () => setSidebarOpen(false));
    }
  }
  buildDock();

  function updateNavHighlight(navEl, targetItem) {
    if (!navEl) return;
    const hl = navEl.querySelector('.nav-highlight');
    if (!hl) return;
    const item = targetItem || navEl.querySelector('.nav-item.is-active');
    if (!item || item.style.display === 'none') {
      hl.style.opacity = '0';
      return;
    }
    hl.style.opacity = '1';
    hl.style.height = `${item.offsetHeight}px`;
    hl.style.transform = `translateY(${item.offsetTop}px)`;
  }

  function syncAllNavHighlights() {
    document.querySelectorAll('.nav-list').forEach((list) => updateNavHighlight(list));
  }

  document.querySelectorAll('.nav-list').forEach((navList) => {
    navList.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('pointerenter', () => {
        if (finePointerQuery.matches) updateNavHighlight(navList, item);
      });
      item.addEventListener('focus', () => updateNavHighlight(navList, item));
    });
    navList.addEventListener('pointerleave', () => updateNavHighlight(navList));
  });

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => setDrawerOpen(true));
  }
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', () => setDrawerOpen(false));
  }

  function focusSidebarSearch() {
    if (!sidebar || !sidebarSearch) return;
    if (mobileQuery.matches) setDrawerOpen(true);
    else setSidebarOpen(true);
    window.setTimeout(() => sidebarSearch.focus({ preventScroll: true }), 330);
  }

  document.getElementById('topSearchBtn')?.addEventListener('click', focusSidebarSearch);
  document.getElementById('topNotifBtn')?.addEventListener('click', () => {
    showToast('2 bildirim: Tasarım V1 hazır • Liquid Glass aktif');
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      focusSidebarSearch();
    } else if (e.key === 'Escape') {
      setDrawerOpen(false);
      setSidebarOpen(false);
      closeLoaderModal();
      if (splash && !splash.classList.contains('is-hidden')) hideSplash();
    }
  });

  if (sidebarSearch) {
    sidebarSearch.addEventListener('input', () => {
      const q = sidebarSearch.value.trim().toLowerCase();
      document.querySelectorAll('#sidebar .nav-item, #sidebar .tree-item').forEach((el) => {
        const match = !q || el.textContent.toLowerCase().includes(q);
        el.style.display = match ? '' : 'none';
      });
      syncAllNavHighlights();
    });
  }

  document.querySelectorAll('[data-action="toast"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(btn.dataset.msg || 'Hazır');
      if (window.innerWidth <= 860) setDrawerOpen(false);
    });
  });

  /* ---------- Üst Pill Sekmeler & Sekme Geçişi ---------- */
  const pillTabs = document.getElementById('pillTabs');
  const pillIndicator = document.getElementById('pillTabIndicator');

  function updatePillIndicator() {
    if (!pillTabs || !pillIndicator) return;
    const activeBtn = pillTabs.querySelector('.pill-tab.is-active');
    if (!activeBtn) return;
    pillIndicator.style.width = `${activeBtn.offsetWidth}px`;
    pillIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  }

  function switchTab(tabName) {
    const valid = ['overview', 'glass', 'buttons', 'loaders'].includes(tabName) ? tabName : 'overview';
    activeTab = valid;

    document.querySelectorAll('.pill-tab[data-tab]').forEach((btn) => {
      const active = btn.dataset.tab === valid;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.scrollIntoView({
          behavior: isReducedMotion() ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    });

    document.querySelectorAll('.sidebar .nav-item[data-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === valid);
    });

    document.querySelectorAll('.tab-panel[data-panel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.panel === valid);
    });

    updatePillIndicator();
    syncAllNavHighlights();
    if (window.innerWidth <= 860) setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });

    if (valid === 'overview') {
      renderChart(currentChartRange);
    }
  }

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-goto-tab]').forEach((card) => {
    card.addEventListener('click', () => switchTab(card.dataset.gotoTab));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchTab(card.dataset.gotoTab);
      }
    });
  });

  window.addEventListener('resize', () => {
    updatePillIndicator();
    syncAllNavHighlights();
    if (window.innerWidth > 860) setDrawerOpen(false);
    else setSidebarOpen(false);
  });

  /* ---------- Splash & Count-Up ---------- */
  const splash = document.getElementById('splash');
  let splashHidden = false;

  function formatCount(val, decimals, grouped, suffix) {
    let out = decimals > 0 ? val.toFixed(decimals).replace('.', ',') : String(Math.round(val));
    if (grouped && decimals === 0) {
      out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }
    return suffix ? `${out}${suffix}` : out;
  }

  function animateCounters() {
    const favEl = document.getElementById('favCountValue');
    if (favEl) favEl.dataset.countTarget = String(favLoaders.length);

    document.querySelectorAll('[data-count-target]').forEach((el) => {
      const target = Number(el.dataset.countTarget || 0);
      const decimals = Number(el.dataset.decimals || 0);
      const grouped = el.dataset.grouped === 'true';
      const suffix = el.dataset.suffix || '';

      if (isReducedMotion()) {
        el.textContent = formatCount(target, decimals, grouped, suffix);
        return;
      }

      const startTime = performance.now();
      const duration = 760;
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatCount(target * eased, decimals, grouped, suffix);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function hideSplash() {
    if (splashHidden) return;
    splashHidden = true;
    splash?.classList.add('is-hidden');
    animateCounters();
    updatePillIndicator();
    syncAllNavHighlights();
  }

  document.getElementById('splashSkip')?.addEventListener('click', hideSplash);
  splash?.addEventListener('click', (e) => {
    if (e.target === splash) hideSplash();
  });
  window.setTimeout(hideSplash, isReducedMotion() ? 120 : 950);

  document.getElementById('replayCountBtn')?.addEventListener('click', () => {
    animateCounters();
    renderChart(currentChartRange);
    showToast('Sayaçlar ve grafik yenilendi');
  });

  /* ---------- Modül Arama ---------- */
  const courseSearch = document.getElementById('courseSearch');
  const courseStack = document.getElementById('courseStack');
  if (courseSearch && courseStack) {
    const emptyNote = document.createElement('div');
    emptyNote.className = 'empty-state-box';
    emptyNote.textContent = 'Eşleşen modül bulunamadı.';
    emptyNote.style.display = 'none';
    courseStack.appendChild(emptyNote);

    courseSearch.addEventListener('input', () => {
      const q = courseSearch.value.trim().toLowerCase();
      let visible = 0;
      courseStack.querySelectorAll('.course-card').forEach((card) => {
        const hay = `${card.dataset.search || ''} ${card.textContent}`.toLowerCase();
        const show = !q || hay.includes(q);
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      emptyNote.style.display = visible === 0 ? 'block' : 'none';
    });
  }

  /* ---------- Performance Chart (SVG) ---------- */
  const chartWrap = document.getElementById('performanceChartWrap');
  const chartDropdown = document.getElementById('chartDropdown');
  const chartDropdownBtn = document.getElementById('chartDropdownBtn');
  const chartDropdownMenu = document.getElementById('chartDropdownMenu');
  const chartDropdownLabel = document.getElementById('chartDropdownLabel');

  function smoothPath(points) {
    if (!points.length) return '';
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const mx = (p0.x + p1.x) / 2;
      d += ` C ${mx.toFixed(1)} ${p0.y.toFixed(1)}, ${mx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  function renderChart(range = 'weekly') {
    if (!chartWrap) return;
    const data = CHART_DATA[range] || CHART_DATA.weekly;
    const w = 640;
    const h = 220;
    const padL = 36;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const toPts = (arr) =>
      arr.map((v, i) => ({
        x: padL + (plotW * i) / Math.max(1, arr.length - 1),
        y: padT + plotH * (1 - v / 100),
        v,
      }));

    const theoryPts = toPts(data.theory);
    const practicePts = toPts(data.practice);
    const lexiconPts = toPts(data.lexicon);

    const gridYs = [0, 40, 80, 100];
    const gridSvg = gridYs
      .map((val) => {
        const y = padT + plotH * (1 - val / 100);
        return `<line class="chart-grid-line" x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}"/><text class="chart-label" x="2" y="${y + 4}">${val}%</text>`;
      })
      .join('');

    const xLabelsSvg = data.labels
      .map((lbl, i) => {
        const x = padL + (plotW * i) / Math.max(1, data.labels.length - 1);
        return `<text class="chart-label" x="${x}" y="${h - 8}" text-anchor="middle">${lbl}</text>`;
      })
      .join('');

    const drawnClass = isReducedMotion() ? '' : ' is-drawn';
    const areaD = `${smoothPath(theoryPts)} L ${theoryPts[theoryPts.length - 1].x} ${padT + plotH} L ${theoryPts[0].x} ${padT + plotH} Z`;

    chartWrap.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Performans çizgi grafiği">
        <defs>
          <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6d63ff" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#6d63ff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridSvg}
        ${xLabelsSvg}
        <path d="${areaD}" fill="url(#chartAreaGrad)"/>
        <path class="chart-line${drawnClass}" pathLength="1000" stroke-dasharray="1000" stroke="#6d63ff" d="${smoothPath(theoryPts)}"/>
        <path class="chart-line${drawnClass}" pathLength="1000" stroke-dasharray="1000" stroke="#38bdf8" d="${smoothPath(practicePts)}"/>
        <path class="chart-line${drawnClass}" pathLength="1000" stroke-dasharray="1000" stroke="#f97316" d="${smoothPath(lexiconPts)}"/>
        ${theoryPts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#6d63ff"><title>Theory: ${p.v}%</title></circle>`).join('')}
      </svg>
    `;
  }

  function setChartDropdownOpen(open) {
    if (!chartDropdown || !chartDropdownBtn) return;
    chartDropdown.classList.toggle('is-open', open);
    chartDropdownBtn.setAttribute('aria-expanded', String(open));
    chartDropdown.closest('.panel-card')?.classList.toggle('is-dropdown-open', open);
  }
  function selectChartRange(val, labelText) {
    currentChartRange = val;
    if (chartDropdown) chartDropdown.dataset.value = val;
    if (chartDropdownLabel && labelText) chartDropdownLabel.textContent = labelText;
    chartDropdownMenu?.querySelectorAll('.gd-option').forEach((opt) => {
      const active = opt.dataset.value === val;
      opt.classList.toggle('is-active', active);
      opt.setAttribute('aria-selected', String(active));
    });
    setChartDropdownOpen(false);
    renderChart(val);
  }
  chartDropdownBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setChartDropdownOpen(!chartDropdown?.classList.contains('is-open'));
  });
  chartDropdownMenu?.querySelectorAll('.gd-option').forEach((opt) => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      selectChartRange(opt.dataset.value || 'weekly', opt.querySelector('span')?.textContent?.trim() || 'Haftalık');
      chartDropdownBtn?.focus();
    });
  });
  document.addEventListener('click', (e) => {
    if (chartDropdown?.classList.contains('is-open') && !chartDropdown.contains(e.target)) setChartDropdownOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (!chartDropdown?.classList.contains('is-open')) return;
    if (e.key === 'Escape') { setChartDropdownOpen(false); chartDropdownBtn?.focus(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const opts = Array.from(chartDropdownMenu?.querySelectorAll('.gd-option') || []);
      if (!opts.length) return;
      const idx = opts.indexOf(document.activeElement);
      opts[e.key === 'ArrowDown' ? (idx + 1) % opts.length : (idx - 1 + opts.length) % opts.length].focus();
    }
  });
  renderChart(currentChartRange);

  /* ---------- Sekme 2: 9 Smoked Optical Glass ---------- */
  const ogCopiedBtn = document.getElementById('ogCopiedBtn');
  let copyTimer = null;
  ogCopiedBtn?.addEventListener('click', () => {
    try {
      navigator.clipboard?.writeText('zerowing.in/v2').catch(() => {});
    } catch {
      /* HTTP ortamında sessiz geç */
    }
    ogCopiedBtn.classList.add('is-done');
    ogCopiedBtn.textContent = '✓ Copied';
    showToast('zerowing.in/v2 kopyalandı');
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      ogCopiedBtn.classList.remove('is-done');
      ogCopiedBtn.textContent = '✓ Kopyala';
    }, 1800);
  });

  document.getElementById('ogDeletedBtn')?.addEventListener('click', (e) => {
    burstFromElement(e.currentTarget, ['#ef4444', '#f87171', '#fca5a5', '#fbbf24'], 14);
    showToast('Öğe silindi (demo)');
  });

  const ogPaidBtn = document.getElementById('ogPaidBtn');
  const ogPaidLabel = ogPaidBtn?.querySelector('.og-paid-label');
  let paidTimer = null;
  let paidResetTimer = null;
  ogPaidBtn?.addEventListener('click', () => {
    if ((ogPaidBtn.dataset.state || 'idle') === 'loading') return;
    window.clearTimeout(paidTimer);
    window.clearTimeout(paidResetTimer);
    ogPaidBtn.dataset.state = 'loading';
    if (ogPaidLabel) ogPaidLabel.textContent = 'İşleniyor…';
    paidTimer = window.setTimeout(() => {
      ogPaidBtn.dataset.state = 'paid';
      if (ogPaidLabel) ogPaidLabel.textContent = '✓ Paid · $48';
      burstFromElement(ogPaidBtn, ['#10b981', '#34d399', '#a7f3d0', '#38bdf8'], 14);
      showToast('Ödeme onaylandı · $48');
      paidResetTimer = window.setTimeout(() => {
        ogPaidBtn.dataset.state = 'idle';
        if (ogPaidLabel) ogPaidLabel.textContent = 'Pay · $48';
      }, 2300);
    }, isReducedMotion() ? 100 : 520);
  });

  const listeningBtn = document.getElementById('ogListeningBtn');
  const listenLabel = document.getElementById('ogListenLabel');
  const listenTime = document.getElementById('ogListenTime');
  let listeningTimer = null;
  let listenSeconds = 0;

  listeningBtn?.addEventListener('click', () => {
    const active = listeningBtn.classList.toggle('is-active');
    listeningBtn.setAttribute('aria-pressed', String(active));
    if (listenLabel) listenLabel.textContent = active ? 'Listening' : 'Başlatmak için tıkla';

    window.clearInterval(listeningTimer);
    if (active) {
      listenSeconds = 0;
      if (listenTime) listenTime.textContent = '0:00';
      listeningTimer = window.setInterval(() => {
        listenSeconds += 1;
        const m = Math.floor(listenSeconds / 60);
        const s = String(listenSeconds % 60).padStart(2, '0');
        if (listenTime) listenTime.textContent = `${m}:${s}`;
      }, 1000);
    }
  });

  const volRange = document.getElementById('ogVolRange');
  const volFill = document.getElementById('ogVolFill');
  const volVal = document.getElementById('ogVolVal');
  const volBox = volRange?.closest('.og-volume');
  let lastVol = Number(volRange?.value || 90);
  let volDragging = false;
  let volSnapTimer = null;
  function renderVolFill(v, dir = 0) {
    if (volFill) {
      volFill.style.width = '100%';
      volFill.style.transform = `scaleX(${Math.max(0, Math.min(1, v / 100))})`;
    }
    if (volVal) volVal.textContent = `${v}%`;
    if (volBox && !isReducedMotion() && dir !== 0 && !volDragging) {
      volBox.style.transformOrigin = dir > 0 ? 'left center' : 'right center';
      volBox.style.transform = `translateX(${dir * 3}px) scaleX(1.032) scaleY(0.968)`;
      window.clearTimeout(volSnapTimer);
      volSnapTimer = window.setTimeout(() => { volBox.style.transform = 'translateX(0) scaleX(1) scaleY(1)'; }, 150);
    }
  }
  function applyVolRubber(clientX) {
    if (!volBox || isReducedMotion() || typeof clientX !== 'number') return;
    const rect = volBox.getBoundingClientRect();
    const ox = clientX < rect.left ? -Math.min(34, rect.left - clientX) : clientX > rect.right ? Math.min(34, clientX - rect.right) : 0;
    if (ox !== 0) {
      const m = Math.abs(ox);
      volBox.style.transformOrigin = ox > 0 ? 'left center' : 'right center';
      volBox.style.transform = `translateX(${ox * 0.26}px) scaleX(${1 + m * 0.0028}) scaleY(${1 - m * 0.0022})`;
    } else {
      volBox.style.transformOrigin = 'center center';
      volBox.style.transform = 'translateX(0) scaleX(1.015) scaleY(0.985)';
    }
  }
  function endVolDrag() {
    if (!volDragging) return;
    volDragging = false;
    volBox?.classList.remove('is-dragging');
    if (volBox) volBox.style.transform = 'translateX(0) scaleX(1) scaleY(1)';
  }
  if (volRange) {
    renderVolFill(lastVol, 0);
    volRange.addEventListener('pointerdown', (e) => { volDragging = true; volBox?.classList.add('is-dragging'); applyVolRubber(e.clientX); });
    window.addEventListener('pointermove', (e) => { if (volDragging) applyVolRubber(e.clientX); }, { passive: true });
    window.addEventListener('pointerup', endVolDrag);
    window.addEventListener('pointercancel', endVolDrag);
    volRange.addEventListener('input', () => {
      const v = Number(volRange.value);
      const dir = v > lastVol ? 1 : v < lastVol ? -1 : 0;
      lastVol = v;
      renderVolFill(v, dir);
      if (volVal && !isReducedMotion()) { volVal.classList.remove('is-bounce'); void volVal.offsetWidth; volVal.classList.add('is-bounce'); }
    });
  }

  document.getElementById('ogCloseBtn')?.addEventListener('click', () => {
    showToast('× Close tetiklendi');
  });

  const ogSearchInput = document.getElementById('ogSearchInput');
  const ogMatchesBadge = document.getElementById('ogMatchesBadge');
  function updateOgSearchMatches() {
    if (!ogSearchInput || !ogMatchesBadge) return;
    const q = ogSearchInput.value.trim().toLowerCase();
    const count = q ? SEARCH_ITEMS.filter((item) => item.toLowerCase().includes(q)).length : SEARCH_ITEMS.length;
    ogMatchesBadge.textContent = `• ${count} matches`;
  }
  ogSearchInput?.addEventListener('input', updateOgSearchMatches);
  document.getElementById('ogSearchClear')?.addEventListener('click', () => {
    if (!ogSearchInput) return;
    ogSearchInput.value = '';
    updateOgSearchMatches();
    ogSearchInput.focus();
  });
  updateOgSearchMatches();

  let counterQty = 3;
  const counterUnit = 24;
  const ogCounterVal = document.getElementById('ogCounterVal');
  const ogPopDelta = document.getElementById('ogPopDelta');
  function updateCounter(delta) {
    const next = Math.max(1, Math.min(99, counterQty + delta));
    if (next === counterQty) return;
    counterQty = next;
    if (ogCounterVal) ogCounterVal.textContent = `${counterQty} · $${counterQty * counterUnit}`;
    if (ogPopDelta) {
      ogPopDelta.textContent = delta > 0 ? '+1' : '−1';
      ogPopDelta.style.color = delta > 0 ? '#fbbf24' : '#fb7185';
      ogPopDelta.classList.remove('is-pop');
      void ogPopDelta.offsetWidth;
      ogPopDelta.classList.add('is-pop');
    }
  }
  document.getElementById('ogMinus')?.addEventListener('click', () => updateCounter(-1));
  document.getElementById('ogPlus')?.addEventListener('click', () => updateCounter(1));

  /* ---------- Sekme 3: 12 Faros Agency Buton ---------- */
  const fxMagnetic = document.getElementById('fxMagnetic');
  if (fxMagnetic) {
    fxMagnetic.addEventListener('pointermove', (e) => {
      if (!finePointerQuery.matches || isReducedMotion()) return;
      const r = fxMagnetic.getBoundingClientRect();
      const dx = Math.max(-10, Math.min(10, (e.clientX - (r.left + r.width / 2)) * 0.28));
      const dy = Math.max(-8, Math.min(8, (e.clientY - (r.top + r.height / 2)) * 0.28));
      fxMagnetic.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    fxMagnetic.addEventListener('pointerleave', () => {
      fxMagnetic.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  const fxMorphing = document.getElementById('fxMorphing');
  fxMorphing?.addEventListener('click', () => {
    fxMorphing.setAttribute('aria-pressed', String(fxMorphing.classList.toggle('is-morphed')));
  });

  const fxElastic = document.getElementById('fxElastic');
  fxElastic?.addEventListener('click', () => {
    const liked = fxElastic.dataset.liked !== 'true';
    fxElastic.dataset.liked = String(liked);
    fxElastic.textContent = liked ? 'Liked ♥' : 'Like ♡';
  });

  const fxRipple = document.getElementById('fxRipple');
  fxRipple?.addEventListener('pointerdown', (e) => {
    if (isReducedMotion()) return;
    const r = fxRipple.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const wave = document.createElement('span');
    wave.className = 'ripple-wave';
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - r.left - size / 2}px`;
    wave.style.top = `${e.clientY - r.top - size / 2}px`;
    fxRipple.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
    window.setTimeout(() => wave.remove(), 600);
  });

  const fxSpotlight = document.getElementById('fxSpotlight');
  fxSpotlight?.addEventListener('pointermove', (e) => {
    if (!finePointerQuery.matches) return;
    const r = fxSpotlight.getBoundingClientRect();
    fxSpotlight.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
    fxSpotlight.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
  });

  const fxProgressBtn = document.getElementById('fxProgressBtn');
  const pmFill = document.getElementById('pmFill');
  const pmLabel = document.getElementById('pmLabel');
  let pmRunning = false;
  let pmTimer = null;
  fxProgressBtn?.addEventListener('click', () => {
    if (pmRunning) return;
    pmRunning = true;
    let pct = 0;
    pmTimer = window.setInterval(() => {
      pct = Math.min(100, pct + 5);
      if (pmFill) pmFill.style.transform = `scaleX(${pct / 100})`;
      if (pmLabel) pmLabel.textContent = pct < 100 ? `Downloading ${pct}%` : '✓ Done';
      if (pct >= 100) {
        window.clearInterval(pmTimer);
        window.setTimeout(() => {
          if (pmFill) pmFill.style.transform = 'scaleX(0)';
          if (pmLabel) pmLabel.textContent = 'Download';
          pmRunning = false;
        }, 1200);
      }
    }, 65);
  });

  const fxSuccessBtn = document.getElementById('fxSuccessBtn');
  let successTimer = null;
  fxSuccessBtn?.addEventListener('click', () => {
    fxSuccessBtn.classList.add('is-complete');
    fxSuccessBtn.textContent = '✓ Complete';
    burstFromElement(fxSuccessBtn, ['#10b981', '#34d399', '#ffffff'], 10);
    window.clearTimeout(successTimer);
    successTimer = window.setTimeout(() => {
      fxSuccessBtn.classList.remove('is-complete');
      fxSuccessBtn.textContent = 'Complete';
    }, 1800);
  });

  /* ---------- Sekme 4: 20 Yükleme Animasyonu + Modal ---------- */
  const loadersGrid = document.getElementById('loadersGrid');
  const loaderModal = document.getElementById('loaderModal');
  const modalLoaderTitle = document.getElementById('modalLoaderTitle');
  const modalLoaderStage = document.getElementById('modalLoaderStage');
  const modalFavBtn = document.getElementById('modalFavBtn');

  function syncFavUI() {
    const favEl = document.getElementById('favCountValue');
    if (favEl) {
      favEl.dataset.countTarget = String(favLoaders.length);
      favEl.textContent = String(favLoaders.length);
    }
    document.querySelectorAll('.loader-card[data-loader-id]').forEach((card) => {
      const id = card.dataset.loaderId;
      const isFav = favLoaders.includes(id);
      card.classList.toggle('is-fav', isFav);
      const star = card.querySelector('.fav-btn');
      if (star) {
        star.textContent = isFav ? '★' : '☆';
        star.setAttribute('aria-pressed', String(isFav));
      }
    });
    if (modalFavBtn && activeModalLoaderId) {
      modalFavBtn.textContent = favLoaders.includes(activeModalLoaderId)
        ? '★ Favoriden Çıkar'
        : '☆ Favoriye Ekle';
    }
  }

  function toggleFav(id) {
    if (favLoaders.includes(id)) {
      favLoaders = favLoaders.filter((item) => item !== id);
      showToast('Favoriden çıkarıldı');
    } else {
      favLoaders.push(id);
      showToast('Favori yüklemeye eklendi');
    }
    safeSet(STORAGE_KEYS.favs, JSON.stringify(favLoaders));
    syncFavUI();
  }

  function openLoaderModal(loader) {
    if (!loaderModal || !modalLoaderTitle || !modalLoaderStage) return;
    activeModalLoaderId = loader.id;
    modalLoaderTitle.textContent = loader.name;
    modalLoaderStage.innerHTML = loader.html;
    loaderModal.classList.add('is-open');
    syncFavUI();
  }

  function closeLoaderModal() {
    loaderModal?.classList.remove('is-open');
    activeModalLoaderId = null;
  }

  if (loadersGrid) {
    LOADERS.forEach((loader, idx) => {
      const card = document.createElement('div');
      card.className = 'loader-card glass-surface glass-lift';
      card.dataset.loaderId = loader.id;
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.innerHTML = `
        <div class="loader-top-row">
          <span class="loader-num">${String(idx + 1).padStart(2, '0')}</span>
          <button class="fav-btn" type="button" aria-label="${loader.name} favori" aria-pressed="false">☆</button>
        </div>
        <div class="loader-stage">${loader.html}</div>
        <div class="loader-name">${loader.name}</div>
      `;

      const favBtn = card.querySelector('.fav-btn');
      favBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(loader.id);
      });

      card.addEventListener('click', () => openLoaderModal(loader));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLoaderModal(loader);
        }
      });

      loadersGrid.appendChild(card);
    });
    syncFavUI();
  }

  // Percent Bar canlı yüzde metni
  let pctLiveVal = 5;
  window.setInterval(() => {
    if (document.hidden || activeTab !== 'loaders' || isReducedMotion()) return;
    const targets = document.querySelectorAll('.loader-card.is-inview .pct-live, #loaderModal.is-open .pct-live');
    if (!targets.length) return;
    pctLiveVal = pctLiveVal >= 100 ? 5 : pctLiveVal + 5;
    targets.forEach((el) => { el.textContent = `${pctLiveVal}%`; });
  }, 280);

  modalFavBtn?.addEventListener('click', () => {
    if (activeModalLoaderId) toggleFav(activeModalLoaderId);
  });
  document.getElementById('modalCloseBtn')?.addEventListener('click', closeLoaderModal);
  document.getElementById('modalDoneBtn')?.addEventListener('click', closeLoaderModal);
  loaderModal?.addEventListener('click', (e) => {
    if (e.target === loaderModal) closeLoaderModal();
  });

  /* ---------- Sekme 4: 11 İleri Düzey Etkileşim ---------- */
  // 01 Theme switching
  document.getElementById('p2ThemeBtn')?.addEventListener('click', (e) => {
    const next = root.dataset.palette === 'fluenta' ? 'ember' : 'fluenta';
    applyPalette(next, e.currentTarget, true);
  });

  // 02 Progress indicators
  let p2Prog = 45;
  const p2ProgFill = document.getElementById('p2ProgFill');
  const p2ProgLabel = document.getElementById('p2ProgLabel');
  document.getElementById('p2ProgBtn')?.addEventListener('click', () => {
    p2Prog = p2Prog >= 100 ? 25 : Math.min(100, p2Prog + 20);
    if (p2ProgFill) p2ProgFill.style.transform = `scaleX(${p2Prog / 100})`;
    if (p2ProgLabel) p2ProgLabel.textContent = `${p2Prog}%`;
  });

  // 03 Skeleton transition
  const p2SkelCard = document.getElementById('p2SkelCard');
  let skelTimer = null;
  document.getElementById('p2SkelBtn')?.addEventListener('click', () => {
    if (!p2SkelCard) return;
    window.clearTimeout(skelTimer);
    if (p2SkelCard.classList.contains('is-skeleton')) {
      p2SkelCard.classList.remove('is-skeleton');
    } else {
      p2SkelCard.classList.add('is-skeleton');
      skelTimer = window.setTimeout(() => {
        p2SkelCard.classList.remove('is-skeleton');
      }, 950);
    }
  });

  // 04 Input feedback
  const p2Input = document.getElementById('p2Input');
  const p2InputMsg = document.getElementById('p2InputMsg');
  p2Input?.addEventListener('input', () => {
    const len = p2Input.value.trim().length;
    p2Input.classList.remove('is-valid', 'is-error');
    if (len === 0) {
      if (p2InputMsg) p2InputMsg.textContent = 'Odaklanıp yazmayı dene.';
    } else if (len < 4) {
      p2Input.classList.add('is-error');
      if (p2InputMsg) p2InputMsg.textContent = `En az 4 karakter (${len}/4)`;
    } else {
      p2Input.classList.add('is-valid');
      if (p2InputMsg) p2InputMsg.textContent = 'Harika, geçerli giriş ✓';
    }
  });

  // 05 Elastic overscroll
  const overBox = document.getElementById('p2Overscroll');
  const overInner = document.getElementById('p2OverscrollInner');
  if (overBox && overInner) {
    let stretchY = 0;
    let resetTimer = null;
    overBox.addEventListener(
      'wheel',
      (e) => {
        if (isReducedMotion()) return;
        const atTop = overBox.scrollTop <= 0 && e.deltaY < 0;
        const atBottom = overBox.scrollTop + overBox.clientHeight >= overBox.scrollHeight - 1 && e.deltaY > 0;
        if (atTop || atBottom) {
          stretchY = Math.max(-20, Math.min(20, stretchY - e.deltaY * 0.14));
          overInner.style.transform = `translateY(${stretchY}px)`;
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            stretchY = 0;
            overInner.style.transform = 'translateY(0)';
          }, 180);
        }
      },
      { passive: true },
    );

    let touchStartY = null;
    overBox.addEventListener(
      'touchstart',
      (e) => {
        touchStartY = e.touches[0]?.clientY ?? null;
      },
      { passive: true },
    );
    overBox.addEventListener(
      'touchmove',
      (e) => {
        if (touchStartY === null || isReducedMotion()) return;
        const dy = (e.touches[0]?.clientY ?? touchStartY) - touchStartY;
        const atTop = overBox.scrollTop <= 0 && dy > 0;
        const atBottom = overBox.scrollTop + overBox.clientHeight >= overBox.scrollHeight - 1 && dy < 0;
        if (atTop || atBottom) {
          const pull = Math.max(-22, Math.min(22, dy * 0.25));
          overInner.style.transform = `translateY(${pull}px)`;
        }
      },
      { passive: true },
    );
    overBox.addEventListener(
      'touchend',
      () => {
        touchStartY = null;
        overInner.style.transform = 'translateY(0)';
      },
      { passive: true },
    );
  }

  // 06 Swipe actions
  const swipeItem = document.getElementById('p2SwipeItem');
  const swipeFront = document.getElementById('p2SwipeFront');
  const swipeHint = document.getElementById('p2SwipeHint');
  if (swipeFront && swipeItem) {
    let startX = null;
    let deltaX = 0;
    let isPinned = false;
    let restoreTimer = null;
    const clearCls = () => swipeItem.classList.remove('is-reveal-pin', 'is-reveal-del', 'is-armed-pin', 'is-armed-del');
    const doPin = () => {
      isPinned = !isPinned;
      swipeFront.classList.toggle('is-pinned', isPinned);
      swipeFront.textContent = isPinned ? '📌 Sabitli — tekrar sağa kaydır' : '← Sağa veya sola kaydır →';
      if (swipeHint) swipeHint.textContent = isPinned ? 'Sabitlendi ✓' : 'Sabitleme kaldırıldı';
      showToast(isPinned ? 'Öğe sabitlendi' : 'Sabitleme kaldırıldı');
    };
    const doDel = () => {
      window.clearTimeout(restoreTimer);
      swipeFront.classList.add('is-deleted');
      if (swipeHint) swipeHint.textContent = 'Silindi — demo geri yükleniyor…';
      showToast('Öğe silindi (demo)');
      restoreTimer = window.setTimeout(() => {
        swipeFront.classList.remove('is-deleted');
        if (swipeHint) swipeHint.textContent = 'Sağa: Sabitle · Sola: Sil';
      }, 900);
    };
    swipeFront.addEventListener('pointerdown', (e) => {
      startX = e.clientX; deltaX = 0; swipeFront.style.transition = 'none';
      try { swipeFront.setPointerCapture(e.pointerId); } catch {}
    });
    swipeFront.addEventListener('pointermove', (e) => {
      if (startX === null) return;
      deltaX = Math.max(-116, Math.min(116, e.clientX - startX));
      swipeFront.style.transform = `translateX(${deltaX}px)`;
      swipeItem.classList.toggle('is-reveal-pin', deltaX > 8);
      swipeItem.classList.toggle('is-reveal-del', deltaX < -8);
      swipeItem.classList.toggle('is-armed-pin', deltaX > 62);
      swipeItem.classList.toggle('is-armed-del', deltaX < -62);
    });
    const endSwipe = () => {
      if (startX === null) return;
      const finalDelta = deltaX;
      startX = null; deltaX = 0; swipeFront.style.transition = '';
      swipeFront.style.transform = 'translateX(0)'; clearCls();
      if (finalDelta > 62) doPin();
      else if (finalDelta < -62) doDel();
    };
    swipeFront.addEventListener('pointerup', endSwipe);
    swipeFront.addEventListener('pointercancel', endSwipe);
    swipeFront.addEventListener('lostpointercapture', endSwipe);
    swipeFront.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); doPin(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); doDel(); }
    });
  }

  // 07 Hold to confirm
  const holdBtn = document.getElementById('p2HoldBtn');
  const holdCircle = document.getElementById('p2HoldCircle');
  const holdLabel = document.getElementById('p2HoldLabel');
  let holdRaf = null;
  let holdStart = 0;
  let holdDone = false;
  let holdResetTimer = null;

  function resetHold() {
    window.cancelAnimationFrame(holdRaf);
    if (!holdDone) {
      if (holdCircle) holdCircle.style.strokeDashoffset = '63';
      if (holdLabel) holdLabel.textContent = 'Basılı tut (onayla)';
    }
  }

  function startHold() {
    if (holdDone) return;
    holdStart = performance.now();
    const duration = isReducedMotion() ? 220 : 900;
    const step = (now) => {
      const p = Math.min(1, (now - holdStart) / duration);
      if (holdCircle) holdCircle.style.strokeDashoffset = String(63 * (1 - p));
      if (p < 1) {
        holdRaf = requestAnimationFrame(step);
      } else {
        holdDone = true;
        holdBtn?.classList.add('is-done');
        if (holdLabel) holdLabel.textContent = 'Onaylandı ✓';
        burstFromElement(holdBtn, ['#10b981', '#34d399', '#fbbf24'], 12);
        showToast('Kritik işlem onaylandı');
        window.clearTimeout(holdResetTimer);
        holdResetTimer = window.setTimeout(() => {
          holdDone = false;
          holdBtn?.classList.remove('is-done');
          if (holdCircle) holdCircle.style.strokeDashoffset = '63';
          if (holdLabel) holdLabel.textContent = 'Basılı tut (onayla)';
        }, 1600);
      }
    };
    holdRaf = requestAnimationFrame(step);
  }

  if (holdBtn) {
    holdBtn.addEventListener('pointerdown', startHold);
    holdBtn.addEventListener('pointerup', resetHold);
    holdBtn.addEventListener('pointerleave', resetHold);
    holdBtn.addEventListener('pointercancel', resetHold);
    holdBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold();
    });
    holdBtn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') resetHold();
    });
  }

  // 08 Floating toolbar
  const floatingToolbar = document.getElementById('floatingToolbar');
  const toolbarCount = document.getElementById('toolbarCount');
  document.getElementById('p2ToolbarBtn')?.addEventListener('click', () => {
    floatingToolbar?.classList.toggle('is-visible');
  });
  document.getElementById('toolbarCloseBtn')?.addEventListener('click', () => {
    floatingToolbar?.classList.remove('is-visible');
  });
  document.getElementById('toolbarApplyBtn')?.addEventListener('click', () => {
    showToast('Seçili öğeler uygulandı');
    floatingToolbar?.classList.remove('is-visible');
  });

  // 09 Particle feedback
  document.getElementById('p2ParticleBtn')?.addEventListener('click', (e) => {
    window.__nyBurst?.(e.clientX, e.clientY, e.currentTarget);
    showToast('Mutlu Yıllar! ✨');
  });

  // 10 Multi-selection stacking
  const stackDeck = document.getElementById('p2StackDeck');
  let selectedStacks = [];
  function renderStackDeck() {
    if (!stackDeck) return;
    stackDeck.innerHTML = '';
    if (!selectedStacks.length) {
      stackDeck.innerHTML = '<span class="panel-sub">Bir veya daha fazla kart seç.</span>';
      if (toolbarCount) toolbarCount.textContent = '1 seçili';
      return;
    }
    selectedStacks.forEach((label, i) => {
      const card = document.createElement('span');
      card.className = 'stack-card-mini';
      card.textContent = label;
      card.style.zIndex = String(i + 1);
      card.style.transform = `translate3d(${i * 38}px, ${-i * 2}px, 0) rotate(${(i - 1) * 2}deg)`;
      stackDeck.appendChild(card);
    });
    if (toolbarCount) toolbarCount.textContent = `${selectedStacks.length} seçili`;
    floatingToolbar?.classList.add('is-visible');
  }
  document.querySelectorAll('.stack-chip[data-stack]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const name = chip.dataset.stack;
      const active = chip.classList.toggle('is-selected');
      if (active) {
        if (!selectedStacks.includes(name)) selectedStacks.push(name);
      } else {
        selectedStacks = selectedStacks.filter((x) => x !== name);
      }
      renderStackDeck();
    });
  });
  renderStackDeck();

  // 11 Empty-state transition
  const emptyList = document.getElementById('p2EmptyList');
  const emptyToggle = document.getElementById('p2EmptyToggle');
  let listHasItems = true;
  function renderEmptyDemo() {
    if (!emptyList || !emptyToggle) return;
    if (listHasItems) {
      emptyList.innerHTML = `
        <div class="empty-row">Liquid bileşeni</div>
        <div class="empty-row">Glassy menü</div>
        <div class="empty-row">Battery loader</div>
      `;
      emptyToggle.textContent = 'Listeyi Temizle';
    } else {
      emptyList.innerHTML = '<div class="empty-state-box">Liste boş — geri yüklemek için tekrar tıkla.</div>';
      emptyToggle.textContent = 'Öğeleri Geri Yükle';
    }
  }
  emptyToggle?.addEventListener('click', () => {
    listHasItems = !listHasItems;
    renderEmptyDemo();
  });
  renderEmptyDemo();

  /* İlk konumlandırma */
  window.requestAnimationFrame(() => {
    updatePillIndicator();
    syncAllNavHighlights();
  });
})();

/* === V1.2B START === */
(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const loaderCards = document.querySelectorAll('.loader-card');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle('is-inview', en.isIntersecting));
    }, { rootMargin: '80px 0px' });
    loaderCards.forEach((c) => io.observe(c));
  } else {
    loaderCards.forEach((c) => c.classList.add('is-inview'));
  }

  const canvas = document.getElementById('snowCanvas');
  const ctx = canvas?.getContext('2d');
  const topBtn = document.getElementById('topSnowBtn');
  const sideBtn = document.getElementById('sidebarSnowSwitch');
  let snowOn = false, raf = 0, flakes = [], cw = 0, ch = 0, holdTimer = 0;
  /* Sidebar geçişi sırasında kar çizimini kısa süre duraklat */
  window.__uiLabSnowHold = (ms = 360) => {
    if (!snowOn) return;
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      holdTimer = 0;
      if (snowOn && !raf && !reduced.matches && !document.hidden) raf = requestAnimationFrame(drawSnow);
    }, ms);
  };

  function ensureCaps() {
    document.querySelectorAll('.topbar,.sidebar,.stat-card,.panel-card,.btn-group-card,.smoke-tile,.loader-card,.p2-card,.modal-card').forEach((el) => {
      if (!el.querySelector(':scope > .snow-cap')) {
        const s = document.createElement('span');
        s.className = 'snow-cap'; s.setAttribute('aria-hidden', 'true');
        el.prepend(s);
      }
    });
  }
  function resizeSnow() {
    if (!canvas || !ctx) return;
    const dpr = 1;
    cw = window.innerWidth; ch = window.innerHeight;
    canvas.width = Math.floor(cw * dpr); canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = cw <= 860 ? 20 : 30;
    flakes = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * cw, y: Math.random() * ch,
      r: 1.2 + Math.random() * 2.8, vy: 0.45 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.45, ph: Math.random() * Math.PI * 2,
      star: i % 11 === 0,
    }));
  }
  function drawSnow(t) {
    if (!snowOn || document.hidden || reduced.matches || !ctx) { raf = 0; return; }
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = root.dataset.theme === 'light' ? 'rgba(255,255,255,0.88)' : 'rgba(235,246,255,0.8)';
    ctx.beginPath();
    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.y += f.vy; f.x += f.drift + Math.sin(t * 0.001 + f.ph) * 0.35;
      if (f.y > ch + 6) { f.y = -6; f.x = Math.random() * cw; }
      if (f.x > cw + 6) f.x = -6; else if (f.x < -6) f.x = cw + 6;
      if (!f.star) { ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); }
    }
    ctx.fill();
    ctx.strokeStyle = root.dataset.theme === 'light' ? 'rgba(186,220,255,0.92)' : 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 1.1; ctx.beginPath();
    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i]; if (!f.star) continue;
      const s = f.r + 1.8;
      ctx.moveTo(f.x - s, f.y); ctx.lineTo(f.x + s, f.y);
      ctx.moveTo(f.x, f.y - s); ctx.lineTo(f.x, f.y + s);
      ctx.moveTo(f.x - s * 0.7, f.y - s * 0.7); ctx.lineTo(f.x + s * 0.7, f.y + s * 0.7);
      ctx.moveTo(f.x + s * 0.7, f.y - s * 0.7); ctx.lineTo(f.x - s * 0.7, f.y + s * 0.7);
    }
    ctx.stroke();
    raf = requestAnimationFrame(drawSnow);
  }
  function setSnow(on) {
    snowOn = Boolean(on);
    root.dataset.snow = snowOn ? 'on' : 'off';
    try { localStorage.setItem('tasarim-v1-snow', snowOn ? 'on' : 'off'); } catch {}
    topBtn?.classList.toggle('is-active', snowOn);
    topBtn?.setAttribute('aria-pressed', String(snowOn));
    sideBtn?.setAttribute('aria-checked', String(snowOn));
    if (snowOn) {
      resizeSnow();
      if (!raf && !holdTimer && !reduced.matches) raf = requestAnimationFrame(drawSnow);
    } else {
      cancelAnimationFrame(raf); raf = 0;
      if (ctx) ctx.clearRect(0, 0, cw, ch);
    }
  }
  topBtn?.addEventListener('click', () => setSnow(!snowOn));
  sideBtn?.addEventListener('click', () => setSnow(!snowOn));
  window.addEventListener('resize', () => { if (snowOn) resizeSnow(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && snowOn && !raf && !holdTimer && !reduced.matches) raf = requestAnimationFrame(drawSnow);
  });
  let saved = false;
  try { saved = localStorage.getItem('tasarim-v1-snow') === 'on'; } catch {}
  setSnow(saved);
  ensureCaps();
})();
/* === V1.2B END === */

/* === V1.2C START === */
(() => {
  const cv = document.getElementById('fxCanvas');
  const ctx = cv?.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#fbbf24', '#ef4444', '#10b981', '#f8fafc', '#7dd3fc', '#fde68a'];
  let items = [], rings = [], raf = 0, w = 0, h = 0;

  function size() {
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function addBurst(x, y, count, snowCount) {
    rings.push({ x, y, r: 8, a: 0.9 });
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 2.2 + Math.random() * 5.2;
      items.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2,
        g: 0.08 + Math.random() * 0.06, life: 1, dec: 0.013 + Math.random() * 0.01,
        size: 3 + Math.random() * 4.5, col: colors[i % colors.length],
        type: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'conf' : 'dot', rot: Math.random() * 6,
      });
    }
    for (let i = 0; i < snowCount; i += 1) {
      const ang = Math.random() * Math.PI * 2, spd = 1 + Math.random() * 3.4;
      items.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.4,
        g: 0.032, life: 1, dec: 0.0085 + Math.random() * 0.005,
        size: 3 + Math.random() * 3, col: '#f0f9ff', type: 'snow', rot: Math.random() * 6,
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    if (!ctx) { raf = 0; return; }
    ctx.clearRect(0, 0, w, h);
    rings = rings.filter((g) => {
      g.r += 3.8; g.a -= 0.04;
      if (g.a <= 0) return false;
      ctx.strokeStyle = `rgba(253,230,138,${g.a})`; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.stroke();
      return true;
    });
    items = items.filter((p) => {
      p.life -= p.dec; if (p.life <= 0) return false;
      p.vx *= 0.985; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += 0.1;
      if (p.type === 'snow') p.x += Math.sin(p.rot) * 0.45;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.col; ctx.strokeStyle = p.col;
      if (p.type === 'conf') { ctx.fillRect(-p.size, -p.size * 0.4, p.size * 2, p.size * 0.8); }
      else if (p.type === 'star') {
        const s = p.size; ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.35, -s * 0.35); ctx.lineTo(s, 0); ctx.lineTo(s * 0.35, s * 0.35);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.35, s * 0.35); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.35, -s * 0.35);
        ctx.closePath(); ctx.fill();
      } else if (p.type === 'snow') {
        const s = p.size; ctx.lineWidth = 1.2; ctx.beginPath();
        ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.moveTo(0, -s); ctx.lineTo(0, s);
        ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(s * 0.7, s * 0.7);
        ctx.moveTo(s * 0.7, -s * 0.7); ctx.lineTo(-s * 0.7, s * 0.7); ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); return true;
    });
    raf = (items.length || rings.length) ? requestAnimationFrame(tick) : 0;
  }
  window.__nyBurst = (x, y, btn) => {
    if (reduced.matches) return;
    size();
    const r = btn?.getBoundingClientRect();
    const cx = x || (r ? r.left + r.width / 2 : w / 2);
    const cy = y || (r ? r.top + r.height / 2 : h / 2);
    btn?.classList.remove('is-bursting'); void btn?.offsetWidth; btn?.classList.add('is-bursting');
    addBurst(cx, cy, 26, 16);
    window.setTimeout(() => addBurst(Math.max(40, cx - 72), Math.max(40, cy - 58), 14, 8), 220);
    window.setTimeout(() => addBurst(Math.min(w - 40, cx + 76), Math.max(40, cy - 72), 14, 8), 400);
  };
  window.addEventListener('resize', size);
})();
/* === V1.2C END === */
