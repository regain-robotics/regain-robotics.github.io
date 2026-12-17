// Section tracking, leaderboard navigation and the overview figure viewer.
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function moveFluidIndicator(container, indicator, target, animation, animate) {
    if (!container || !indicator || !target) return animation;
    const old = indicator.getBoundingClientRect();
    const bounds = container.getBoundingClientRect();
    const fromX = old.left - bounds.left - container.clientLeft + container.scrollLeft;
    const toX = target.offsetLeft;
    const width = target.offsetWidth;
    animation?.cancel();
    indicator.style.transform = `translateX(${toX}px)`;
    indicator.style.width = `${width}px`;
    if (!animate || reducedMotion.matches) return;
    const bridgeLeft = Math.min(fromX, toX);
    const bridgeWidth = Math.max(fromX + old.width, toX + width) - bridgeLeft;
    return indicator.animate(
      [
        { transform: `translateX(${fromX}px)`, width: `${old.width}px` },
        { transform: `translateX(${bridgeLeft}px)`, width: `${bridgeWidth}px`, offset: 0.38 },
        { transform: `translateX(${toX}px)`, width: `${width}px` }
      ],
      { duration: 440, easing: 'cubic-bezier(.25,.8,.25,1)' }
    );
  }

  // Without JavaScript, all three result tables remain in document order.
  const tabbar = document.querySelector('#leaderboard .tabs');
  if (tabbar) {
    const tabs = [...tabbar.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    const boardHeading = tabbar.closest('.section-header');
    const stage = panels[0].parentElement;

    // A tab change may not involve any scrolling. In that case the browser can
    // restore the panel's fragment instead of a saved position. Include the
    // track controls in that fragment's scroll area even when the heading wraps.
    function sizeTrackAnchors() {
      const offset = stage.getBoundingClientRect().top - boardHeading.getBoundingClientRect().top;
      for (const panel of panels) panel.style.scrollMarginTop = offset + 'px';
    }

    function selectTrack(index, updateUrl = false) {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
      const hash = '#' + panels[index].id;
      if (updateUrl && location.hash !== hash) history.pushState({ regain: true }, '', hash);
    }

    function indexFor(hash) {
      if (hash === '#leaderboard') return 0;
      return panels.findIndex(panel => '#' + panel.id === hash);
    }

    tabs.forEach((tab, index) => {
      panels[index].setAttribute('role', 'tabpanel');
      panels[index].setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', () => selectTrack(index, true));
      tab.addEventListener('keydown', event => {
        const dest = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[event.key];
        if (dest === undefined) return;
        event.preventDefault();
        selectTrack(dest, true);
        tabs[dest].focus({ preventScroll: true });
      });
    });
    selectTrack(Math.max(0, indexFor(location.hash)));
    tabbar.hidden = false;
    sizeTrackAnchors();
    if ('ResizeObserver' in window) new ResizeObserver(sizeTrackAnchors).observe(boardHeading);

    // Select the panel before measuring the destination in the window click handler.
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const index = indexFor(link.hash);
      if (index < 0) return;
      selectTrack(index);
    });
    addEventListener('popstate', () => {
      const index = indexFor(location.hash);
      if (index >= 0 || !location.hash) selectTrack(Math.max(0, index));
    });
    // Only a newly entered fragment needs positioning. Back and Forward already
    // have a native scroll position, often in the middle of the result table.
    function markTrackEntry() {
      history.replaceState({ ...history.state, regain: true }, '');
    }
    if (indexFor(location.hash) >= 0 && !history.state?.regain) markTrackEntry();
    addEventListener('hashchange', () => {
      const index = indexFor(location.hash);
      if (index < 0 || history.state?.regain) return;
      markTrackEntry();
      selectTrack(index);
      boardHeading.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  // Topbar section-spy pill
  const sectionNav = document.querySelector('.topbar nav');
  const navIndicator = document.querySelector('.nav-indicator');
  const sectionToggle = document.querySelector('.section-toggle');
  const sectionLabel = sectionToggle?.querySelector('span');
  const sectionLinks = sectionNav ? [...sectionNav.querySelectorAll('a[href^="#"]')] : [];
  let navAnimation;
  let currentSectionLink;
  let navFrame = 0;

  function closeSections() {
    if (sectionToggle?.getAttribute('aria-expanded') === 'true') {
      sectionToggle.setAttribute('aria-expanded', 'false');
    }
  }

  if (sectionToggle && sectionNav) {
    const header = sectionToggle.closest('.topbar');
    sectionToggle.addEventListener('click', () => {
      const open = sectionToggle.getAttribute('aria-expanded') !== 'true';
      sectionToggle.setAttribute('aria-expanded', String(open));
    });
    header.addEventListener('click', event => {
      if (event.target.closest('a')) closeSections();
    });
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target)) closeSections();
    });
    header.addEventListener('focusout', event => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) closeSections();
    });
    header.addEventListener('keydown', event => {
      if (event.key === 'Escape' && sectionToggle.getAttribute('aria-expanded') === 'true') {
        closeSections();
        sectionToggle.focus();
      }
    });
  }

  function syncSectionNav(animate = true) {
    navFrame = 0;
    if (!sectionNav || !navIndicator || !sectionLinks.length) return;
    const compact = document.documentElement.classList.contains('compact-layout');
    const marker = (compact ? 82 : 96) + 64;
    let active;
    sectionLinks.forEach(link => {
      const target = document.querySelector(link.getAttribute('href'));
      if (link.offsetWidth && target && target.getBoundingClientRect().top <= marker) {
        active = link;
      }
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sectionLinks[sectionLinks.length - 1];
    }
    sectionLinks.forEach(link => {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (compact && sectionLabel) {
      if (sectionToggle.closest('.topbar').inert) closeSections();
      const label = active?.textContent || 'Sections';
      if (sectionLabel.textContent !== label) {
        sectionLabel.textContent = label;
        sectionToggle.setAttribute('aria-label', `Page sections, currently ${label}`);
      }
    }
    navIndicator.style.opacity = active && !compact ? '1' : '0';
    if (active && !compact && (active !== currentSectionLink || !animate)) {
      navAnimation = moveFluidIndicator(sectionNav, navIndicator, active, navAnimation, animate && !!currentSectionLink);
      const left = Math.max(
        0,
        Math.min(
          sectionNav.scrollWidth - sectionNav.clientWidth,
          active.offsetLeft - (sectionNav.clientWidth - active.offsetWidth) / 2
        )
      );
      sectionNav.scrollTo({ left, behavior: reducedMotion.matches || !animate ? 'instant' : 'smooth' });
    }
    currentSectionLink = active;
  }

  function queueSectionNav() {
    if (!navFrame) navFrame = requestAnimationFrame(() => syncSectionNav());
  }

  if (sectionNav) {
    addEventListener('scroll', queueSectionNav, { passive: true });
    addEventListener('resize', () => {
      if (!document.documentElement.classList.contains('compact-layout')) closeSections();
      syncSectionNav(false);
    });
    document.fonts.ready.then(() => syncSectionNav(false));
    syncSectionNav(false);
  }

  // Inspect the original figure without losing the reading position.
  const figureLink = document.querySelector('.overview-figure a');
  const openFigure = document.querySelector('.figure-open');
  const viewer = document.getElementById('figure-viewer');
  if (viewer?.showModal && figureLink && openFigure) {
    const pane = viewer.querySelector('.figure-pan');
    const fit = viewer.querySelector('[data-figure-fit]');
    const setFit = fitted => {
      pane.classList.toggle('is-fitted', fitted);
      fit.textContent = fitted ? 'Zoom in' : 'Fit to screen';
      pane.scrollTo(0, 0);
    };
    openFigure.hidden = false;
    openFigure.addEventListener('click', () => {
      if (!pane.firstChild) pane.append(figureLink.querySelector('img').cloneNode());
      viewer.showModal();
      setFit(false);
    });
    fit.addEventListener('click', () => setFit(!pane.classList.contains('is-fitted')));
    figureLink.addEventListener('click', event => {
      if (!openFigure.offsetWidth || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openFigure.click();
    });
  }

  // The leaderboard is rebuilt on filter changes. Observe the table as well as
  // its viewport so the scroll hint is only present when columns are offscreen.
  if ('ResizeObserver' in window) {
    const pendingTables = new Set();
    function updateTableHints() {
      for (const wrap of pendingTables) {
        if (!wrap.clientWidth) continue;
        const scrollable = wrap.scrollWidth > wrap.clientWidth + 1;
        if (wrap.classList.contains('has-overflow') === scrollable) continue;
        wrap.classList.toggle('has-overflow', scrollable);
        if (scrollable) wrap.tabIndex = 0;
        else wrap.removeAttribute('tabindex');
      }
      pendingTables.clear();
    }
    const tableSizes = new ResizeObserver(entries => {
      // The hint itself changes the wrapper height. Write after this resize pass.
      if (!pendingTables.size) requestAnimationFrame(updateTableHints);
      for (const { target } of entries) pendingTables.add(target.closest('.table-wrap'));
    });
    document.querySelectorAll('.table-wrap table').forEach(table => {
      const wrap = table.closest('.table-wrap');
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', table.caption?.textContent || 'Results table');
      tableSizes.observe(wrap);
      tableSizes.observe(table);
    });
  }

  // --- Magnetic Hero Pill CTAs ---
  const magneticEls = [...document.querySelectorAll('[data-magnetic]')];
  if (magneticEls.length && matchMedia('(pointer: fine)').matches) {
    magneticEls.forEach(el => {
      el.addEventListener('pointermove', e => {
        if (reducedMotion.matches) return;
        const rect = el.getBoundingClientRect();
        const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4.5;
        const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.5;
        el.style.setProperty('--mag-x', `${dx.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${dy.toFixed(2)}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });
    });
  }

  // --- Editorial Metric Monuments Count-Up (#overview) ---
  const countEls = [...document.querySelectorAll('[data-count-to]')];
  if (countEls.length) {
    function formatCount(val, el) {
      const decimals = Number(el.dataset.countDecimals || 0);
      const suffix = el.dataset.countSuffix || '';
      const useComma = el.dataset.countComma === 'true';
      let formatted = val.toFixed(decimals);
      if (useComma && decimals === 0) {
        formatted = Math.round(val).toLocaleString('en-US');
      }
      return `${formatted}${suffix}`;
    }

    function animateCounter(el) {
      if (el.dataset.countDone === 'true') return;
      el.dataset.countDone = 'true';
      const target = Number(el.dataset.countTo);
      if (!Number.isFinite(target)) return;
      if (reducedMotion.matches) {
        el.textContent = formatCount(target, el);
        return;
      }
      const startVal = target * 0.45;
      const duration = 680;
      const t0 = performance.now();
      function step(now) {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = startVal + (target - startVal) * eased;
        el.textContent = formatCount(p >= 1 ? target : cur, el);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    const monumentContainer = document.querySelector('.editorial-monuments');
    if (monumentContainer && typeof IntersectionObserver === 'function') {
      const obs = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          countEls.forEach(animateCounter);
          obs.disconnect();
        }
      }, { threshold: 0.25 });
      obs.observe(monumentContainer);
    }
  }

  // --- Interactive Variant Split-Wipe Comparator (#variant-wipe-mount) ---
  const wipeMount = document.getElementById('variant-wipe-mount');
  if (wipeMount) {
    const VARIANTS = {
      background: {
        src: 'static/images/variants/background.webp',
        alt: 'Background-randomized StackCube-v1 scene with pink table and green backdrop',
        badge: 'Background · 6,000',
        title: 'Original vs. Background (6,000)',
        desc: 'Franka Panda clean frame compared against randomized table texture and green studio backdrop.'
      },
      embodiment: {
        src: 'static/images/variants/embodiment.webp',
        alt: 'Embodiment variant of StackCube-v1 with UR10e and Robotiq-85 gripper',
        badge: 'Embodiment · 1,000',
        title: 'Original vs. Embodiment (1,000)',
        desc: 'Franka Panda clean frame compared against UR10e arm with Robotiq-85 gripper at the same onset state.'
      },
      combined: {
        src: 'static/images/variants/combined.webp',
        alt: 'Combined variant of StackCube-v1 with xArm6, Robotiq gripper, and background shift',
        badge: 'Combined · 2,000',
        title: 'Original vs. Combined (2,000)',
        desc: 'Franka Panda clean frame compared against xArm6 + Robotiq embodiment and simultaneous background randomization.'
      }
    };

    const stage = wipeMount.querySelector('[data-wipe-stage]');
    const handle = wipeMount.querySelector('[data-wipe-handle]');
    const afterImg = wipeMount.querySelector('[data-wipe-after-img]');
    const afterBadge = wipeMount.querySelector('[data-wipe-after-badge]');
    const metaTitle = wipeMount.querySelector('[data-wipe-title]');
    const metaDesc = wipeMount.querySelector('[data-wipe-desc]');
    const pills = [...wipeMount.querySelectorAll('.variant-pill')];
    const thumbs = [...wipeMount.querySelectorAll('.variant-thumb')];
    let wipePct = 36;

    function setWipe(pct) {
      wipePct = Math.max(0, Math.min(100, pct));
      if (stage) stage.style.setProperty('--wipe', `${wipePct.toFixed(1)}%`);
      if (handle) handle.setAttribute('aria-valuenow', String(Math.round(wipePct)));
    }

    function selectVariant(key) {
      if (key === 'original') {
        thumbs.forEach(t => t.classList.toggle('is-active', t.dataset.thumbVariant === 'original'));
        return;
      }
      const cfg = VARIANTS[key];
      if (!cfg) return;
      if (afterImg) {
        afterImg.src = cfg.src;
        afterImg.alt = cfg.alt;
      }
      if (afterBadge) afterBadge.textContent = cfg.badge;
      if (metaTitle) metaTitle.textContent = cfg.title;
      if (metaDesc) metaDesc.textContent = cfg.desc;
      pills.forEach(p => {
        const active = p.dataset.variant === key;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', String(active));
      });
      thumbs.forEach(t => t.classList.toggle('is-active', t.dataset.thumbVariant === key));
    }

    pills.forEach(p => {
      p.addEventListener('click', () => selectVariant(p.dataset.variant));
    });
    thumbs.forEach(t => {
      t.addEventListener('click', () => selectVariant(t.dataset.thumbVariant));
    });

    if (stage && handle) {
      let dragging = false;
      function updateFromPointer(clientX) {
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        setWipe(((clientX - rect.left) / rect.width) * 100);
      }

      stage.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        stage.setPointerCapture?.(e.pointerId);
        updateFromPointer(e.clientX);
      });
      stage.addEventListener('pointermove', e => {
        if (!dragging) return;
        updateFromPointer(e.clientX);
      });
      const stopDrag = e => {
        if (!dragging) return;
        dragging = false;
        if (e.pointerId !== undefined) stage.releasePointerCapture?.(e.pointerId);
      };
      stage.addEventListener('pointerup', stopDrag);
      stage.addEventListener('pointercancel', stopDrag);

      handle.addEventListener('keydown', e => {
        const step = e.shiftKey ? 15 : 5;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setWipe(wipePct - step);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setWipe(wipePct + step);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setWipe(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          setWipe(100);
        }
      });
    }
  }

  // --- Simulation Platform Videos (#data .sim-video) Lifecycle & Click Toggle ---
  const simVideos = [...document.querySelectorAll('.sim-video')];
  if (simVideos.length) {
    const visibleSims = new Set();
    simVideos.forEach(vid => {
      vid.addEventListener('click', () => {
        if (vid.paused) {
          vid.dataset.userPaused = '0';
          vid.play().catch(() => {});
        } else {
          vid.dataset.userPaused = '1';
          vid.pause();
        }
      });
    });

    if (typeof IntersectionObserver === 'function') {
      const simObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const vid = entry.target;
          if (entry.isIntersecting) visibleSims.add(vid);
          else visibleSims.delete(vid);
          if (!entry.isIntersecting || document.hidden || reducedMotion.matches) {
            vid.pause();
          } else if (vid.dataset.userPaused !== '1') {
            vid.play().catch(() => {});
          }
        });
      }, { threshold: 0.12 });
      simVideos.forEach(vid => simObs.observe(vid));
    }

    document.addEventListener('visibilitychange', () => {
      simVideos.forEach(vid => {
        if (document.hidden) {
          vid.pause();
        } else if (visibleSims.has(vid) && vid.dataset.userPaused !== '1' && !reducedMotion.matches) {
          vid.play().catch(() => {});
        }
      });
    });

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        simVideos.forEach(vid => vid.pause());
      }
    });
  }
})();
