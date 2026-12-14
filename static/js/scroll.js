// Hero-to-Liquid-Glass navbar morph, optical refraction lens, offset-aware anchor navigation, video toggle, and BibTeX copy.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const heroCopy = document.querySelector('.hero-copy');
  if (!hero || !heroCopy) return;
  const hyPocket = document.querySelector('[data-hy-pocket]');
  const hyLabelPrefix = document.querySelector('[data-hy-label-prefix]');
  const hyPrefixGrad = document.querySelector('#hy-prefix');
  const hyBranchGrad = document.querySelector('#hy-branch');
  const hyPrefix = document.querySelector('[data-hy-prefix]');
  const hyNode = document.querySelector('[data-hy-node]');
  const hyNodeLabel = document.querySelector('[data-hy-node-label]');
  const upper = hero.querySelector('[data-hy-upper]');
  const lower = hero.querySelector('[data-hy-lower]');
  const recoveryArc = hero.querySelector('#hy-recovery-arc');
  const rescueArc = hero.querySelector('#hy-rescue-arc');
  const labels = [...hero.querySelectorAll('.hy-arc-label')];
  const textPaths = labels.map(label => label.querySelector('textPath'));
  const cue = hero.querySelector('.hero-scroll-cue');
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactView = matchMedia('(max-width: 700px), (max-width: 900px) and (max-height: 780px), (max-height: 590px)');
  const darkBands = [...document.querySelectorAll('.takeaway-section, .teaser-player')];
  const altBands = [...document.querySelectorAll('.section.is-alt, .section.leaderboard-band')];
  let morphFrame = 0;
  let heroHeight = 0;
  let viewportWidth = 0;
  let fork;
  let lastNavTone = '';

  const draw = (el, key, value) => el.style.setProperty(key, value);
  const clamp = t => Math.max(0, Math.min(1, t));
  function smooth(start, end, value) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function placeLabel(label, x, y, anchor) {
    label.setAttribute('x', x);
    label.setAttribute('y', y);
    label.setAttribute('text-anchor', anchor);
  }

  // Measure the fork and the byline once per layout, never during a scroll.
  function layoutFork(w, h, compact) {
    const portrait = compact || w <= 900 || w < .92 * h;
    root.classList.toggle('hero-portrait', portrait);
    root.classList.toggle('hero-compact', !portrait && w < 1160);
    const cx = w / 2, cy = h / 2;
    let x, y, tip, rx, ry, stem, width, offset, available;

    if (portrait) {
      x = cx;
      y = Math.max(54, Math.min(98, h * .095));
      const margin = w <= 480 ? 14 : 28;
      // A shallower arch keeps the title clear on short and wide screens.
      rx = cx - margin;
      ry = Math.min(rx, h * .19, 210);
      const end = h - Math.max(56, Math.min(78, h * .08));
      stem = [cx, 0];
      tip = [cx, end];
      placeLabel(hyLabelPrefix, cx + 14, y - 28, 'start');
      placeLabel(hyNodeLabel, -14, -28, 'end');
      width = Math.min(620, w - 2 * margin - 28);
      offset = 0;
      available = Math.min(cy - y - 48, end - cy - 18);
    } else {
      x = Math.max(188, Math.min(318, w * .175));
      y = cy;
      const left = x + Math.min(204, w * .125);
      const right = w - Math.min(64, w * .035);
      width = Math.min(760, right - left);
      offset = (left + right) / 2 - cx;
      hero.style.setProperty('--hero-copy-max-w', width + 'px');
      // Both quarter circles share a center and meet the straight edges tangentially.
      rx = ry = Math.min(cy - 58, Math.max(h * .37, heroCopy.offsetHeight / 2 + 34));
      available = ry - 14;
      stem = [0, cy];
      tip = [w, cy];
      placeLabel(hyLabelPrefix, x - 26, cy - 13, 'end');
      placeLabel(hyNodeLabel, -26, 22, 'end');
    }

    const origin = [x, y];
    for (const [gradient, from, to] of [[hyPrefixGrad, stem, origin], [hyBranchGrad, origin, tip]]) {
      gradient.setAttribute('x1', from[0]);
      gradient.setAttribute('y1', from[1]);
      gradient.setAttribute('x2', to[0]);
      gradient.setAttribute('y2', to[1]);
    }
    hero.style.setProperty('--hero-copy-max-w', width + 'px');
    const copyHeight = heroCopy.offsetHeight;
    const scale = compact ? 1 : Math.min(1, available * 2 / copyHeight);

    // Use the same elliptical arcs for the outline, film mask and label guides.
    let previous;
    function reveal(open) {
      if (open === previous) return;
      previous = open;
      const lerp = (from, to) => from + (to - from) * open;
      const node = portrait ? [cx, lerp(y, -1)] : [lerp(x, -1), cy];
      const dx = portrait ? lerp(rx, cx + 1) : rx * (1 - open);
      const dy = portrait ? ry * (1 - open) : lerp(ry, cy + 1);
      const a = portrait ? [cx - dx, node[1] + dy] : [node[0] + dx, cy - dy];
      const b = portrait ? [cx + dx, a[1]] : [a[0], cy + dy];
      const sweep = portrait ? 0 : 1;
      const arc = (direction, pad = 0) => ` A ${dx + pad} ${dy + pad} 0 0 ${direction} `;
      const far = portrait ? ' V ' + lerp(tip[1], h + 1) : ' H ' + w;
      const cross = portrait ? ' H ' + b[0] : ' V ' + b[1];
      const start = 'M ' + node;
      const edge = start + arc(sweep) + a + far;
      hyNode.setAttribute('transform', 'translate(' + node + ')');
      hyPrefix.setAttribute('d', 'M ' + stem + ' L ' + node);
      upper.setAttribute('d', edge);
      lower.setAttribute('d', start + arc(1 - sweep) + b + far);
      hyPocket.setAttribute('d', edge + cross + ' L ' + b + arc(sweep) + node + ' Z');

      if (!portrait && open < .15) {
        recoveryArc.setAttribute('d', 'M ' + [node[0] - 12, cy] + arc(1, 12) + [a[0], a[1] - 12]);
        rescueArc.setAttribute('d', 'M ' + [node[0] - 20, cy] + arc(0, 20) + [b[0], b[1] + 20]);
      }
      hero.style.setProperty('--video-left', (portrait ? 0 : Math.max(0, node[0])) + 'px');
      if (portrait) hero.style.setProperty('--cue-space', (h - tip[1]) * (1 - open) + 'px');
    }
    reveal(0);
    // Use the tangent on each short shoulder to keep the phone labels legible
    // and avoid stale textPath metrics when the viewport changes orientation.
    labels.forEach((label, i) => {
      if (portrait) {
        const side = i ? 1 : -1;
        const angle = .57;
        const px = x + side * rx * Math.sin(angle);
        const py = y + ry * (1 - Math.cos(angle));
        const slope = Math.atan(ry / rx * Math.tan(angle)) * 180 / Math.PI;
        if (label.firstElementChild) label.textContent = textPaths[i].textContent;
        label.setAttribute('transform', `translate(${px} ${py}) rotate(${side * slope}) translate(0 -12)`);
      } else {
        label.removeAttribute('transform');
        if (!label.firstElementChild) label.replaceChildren(textPaths[i]);
      }
    });
    return { offset, copyHeight, scale, reveal };
  }

  function resolveNavTone(probeY, collapse) {
    if (collapse < 0.55) return 'light';
    for (const el of darkBands) {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.top <= probeY && r.bottom >= probeY) return 'dark';
    }
    for (const el of altBands) {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.top <= probeY && r.bottom >= probeY) return 'alt';
    }
    return 'light';
  }

  function updateProgress() {
    const maxDocScroll = Math.max(1, root.scrollHeight - innerHeight);
    root.style.setProperty('--page-progress', Math.max(0, Math.min(1, scrollY / maxDocScroll)).toFixed(4));
  }

  // The phone hero scrolls with the document. Its SVG only needs rebuilding on resize.
  function drawCompactNav() {
    morphFrame = 0;
    const hidden = hero.getBoundingClientRect().bottom > 64;
    if (topbar.inert !== hidden) {
      topbar.inert = hidden;
      topbar.setAttribute('aria-hidden', String(hidden));
    }
    root.classList.toggle('nav-settled', !hidden);
    updateProgress();
  }

  // Reveal the film through the fork first, then bring the whole frame up to
  // the navigation. Both directions use the same scroll position, with no timer.
  function drawMorph() {
    morphFrame = 0;
    const y = Math.max(0, scrollY);
    const reduced = reducedMotion.matches;
    const distance = heroHeight - 80;
    const t = clamp(y / distance);
    const open = reduced ? 0 : smooth(.015, .34, t);
    const dock = reduced ? Number(t === 1) : smooth(.26, 1, t);
    const glass = reduced ? dock : smooth(.79, .97, dock);
    const nav = reduced ? dock : smooth(.865, .978, dock);
    const top = 16 * dock;
    const inset = Math.max(24, (viewportWidth - 1220) / 2) * smooth(.06, .96, dock);
    const height = reduced
      ? Math.max(64, heroHeight - y - top)
      : heroHeight - (heroHeight - 64) * dock;
    const ink = 1 - smooth(.33, .94, open);
    const text = reduced ? 1 - dock : 1 - smooth(.27, .67, dock);
    const scale = Math.min(fork.scale * (1 - dock * .47), Math.max(.3, (height - 26) / fork.copyHeight));
    const hint = 1 - smooth(0, .16, t);

    draw(root, '--shell-top', top + 'px');
    draw(root, '--shell-left', inset + 'px');
    draw(root, '--shell-width', (viewportWidth - 2 * inset) + 'px');
    draw(root, '--shell-height', height + 'px');
    draw(root, '--shell-radius', (18 * smooth(0, .4, dock)) + 'px');
    draw(root, '--media-opacity', 1 - glass);
    draw(root, '--nav-opacity', nav);
    draw(root, '--shell-alpha', 1 - glass * .78);
    draw(root, '--glass-blur', (glass * 2.5) + 'px');
    draw(root, '--glass-strength', glass);
    draw(hero, '--film-opacity', 1 - smooth(.63, .94, dock));
    draw(hero, '--ink-opacity', ink);
    draw(hero, '--label-opacity', 1 - smooth(0, .15, open));
    draw(hero, '--cue-opacity', hint);
    draw(hero, '--copy-offset-x', (fork.offset * (1 - open)) + 'px');
    draw(hero, '--copy-scale', reduced ? fork.scale : scale);
    draw(hero, '--copy-opacity', text);
    draw(hero, '--copy-blur', (text > 0 && text < 1 ? 3 * (1 - text) : 0) + 'px');
    // In reduced motion, scroll the artwork normally instead of zooming it.
    draw(hero, '--stage-y', reduced ? -Math.min(y, distance) / 2 + 'px' : '0px');
    fork.reveal(open);
    heroCopy.inert = text < .5;
    cue.inert = hint < .5;
    topbar.inert = nav < .5;
    topbar.setAttribute('aria-hidden', String(topbar.inert));
    root.classList.toggle('nav-settled', dock === 1);
    const navTone = resolveNavTone(top + 32, dock);
    if (navTone !== lastNavTone) {
      lastNavTone = root.dataset.navTone = navTone;
    }
    updateProgress();
  }

  function queueMorph() {
    if (!morphFrame) morphFrame = requestAnimationFrame(compactView.matches ? drawCompactNav : drawMorph);
  }

  function measureMorph() {
    const compact = compactView.matches;
    root.classList.toggle('compact-layout', compact);
    viewportWidth = root.clientWidth;
    heroHeight = hero.offsetHeight;
    hero.style.setProperty('--stage-width', viewportWidth + 'px');
    hero.style.setProperty('--stage-height', heroHeight + 'px');
    fork = layoutFork(viewportWidth, heroHeight, compact);
    if (compact) {
      heroCopy.inert = cue.inert = false;
      lastNavTone = root.dataset.navTone = 'light';
    }
    cancelAnimationFrame(morphFrame);
    morphFrame = 0;
    queueMorph();
  }

  root.classList.add('has-morph');
  topbar.inert = true;

  // Generate physically symmetric convex pill bezel normal map for true Liquid Glass refraction
  (function initLiquidGlassLens() {
    const feImg = document.getElementById('lg-disp-img');
    if (!feImg) return;
    const pillW = Math.min(1220, Math.max(320, innerWidth - 48));
    const H = 64;
    const W = Math.max(256, Math.round((pillW / 64) * H));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(W, H);
    const data = img.data;
    const r = 18; // matches settled --shell-radius (18px) in 1:1 pill coordinates
    const bezel = 12; // uniform physical bezel thickness around all 4 edges

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x + 0.5 - W * 0.5;
        const dy = y + 0.5 - H * 0.5;
        const px = Math.abs(dx) - (W * 0.5 - r);
        const py = Math.abs(dy) - (H * 0.5 - r);
        const qx = Math.max(px, 0);
        const qy = Math.max(py, 0);
        const distOut = Math.hypot(qx, qy) + Math.min(Math.max(px, py), 0) - r;
        const depth = Math.max(0, -distOut);

        let nx = 0, ny = 0;
        if (depth < bezel) {
          const t = 1 - depth / bezel;
          const mag = t * t * (3 - 2 * t);
          let gx = 0, gy = 0;
          if (px > 0 && py > 0) {
            const d = Math.hypot(px, py) || 1;
            gx = (px / d) * Math.sign(dx);
            gy = (py / d) * Math.sign(dy);
          } else if (px > py) {
            gx = Math.sign(dx);
          } else {
            gy = Math.sign(dy);
          }
          // Convex lens bends rim light INWARD toward the pill interior (symmetric on all 4 sides)
          nx = -gx * mag;
          ny = -gy * mag;
        }
        const idx = (y * W + x) * 4;
        data[idx] = Math.round(127.5 + nx * 126);
        data[idx + 1] = Math.round(127.5 + ny * 126);
        data[idx + 2] = 128;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const uri = c.toDataURL('image/png');
    feImg.setAttribute('href', uri);
    feImg.setAttributeNS('http://www.w3.org/1999/xlink', 'href', uri);
  })();

  // Interactive liquid specular highlight tracking cursor across navbar
  topbar.addEventListener('pointermove', (e) => {
    const r = topbar.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const mx = ((e.clientX - r.left) / r.width) * 100;
    const my = ((e.clientY - r.top) / r.height) * 100;
    root.style.setProperty('--lg-mx', `${mx.toFixed(1)}%`);
    root.style.setProperty('--lg-my', `${my.toFixed(1)}%`);
    root.style.setProperty('--lg-hover', '1');
  });
  topbar.addEventListener('pointerleave', () => {
    root.style.setProperty('--lg-hover', '0');
  });

  measureMorph();
  addEventListener('scroll', queueMorph, { passive: true });
  addEventListener('resize', measureMorph);
  addEventListener('pageshow', measureMorph);
  reducedMotion.addEventListener('change', queueMorph);
  document.fonts.ready.then(measureMorph);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (hero.offsetHeight !== heroHeight) measureMorph();
    }).observe(hero);
    // Filters and questions can change the page length without a scroll event.
    new ResizeObserver(updateProgress).observe(document.body);
  }

  // Offset-aware smooth anchor scrolling so fixed .topbar never overlaps section <h2>
  function scrollToSectionTarget(target, fromKeyboard, behavior = reducedMotion.matches ? 'instant' : 'smooth') {
    const section = target.closest('#leaderboard') || target;
    if (fromKeyboard) {
      const focusTarget = section.querySelector('.tabs [aria-selected="true"]') ||
        section.querySelector('h2, h3') || section;
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });
    }
    if (target.id === 'top' || target.id === 'main') {
      scrollTo({ top: 0, behavior });
      return;
    }
    const heading = section.querySelector('.section-header, h2:not(.sr-only)') || section;
    const clearance = compactView.matches ? 82 : 96;
    const destination = Math.max(0, scrollY + heading.getBoundingClientRect().top - clearance);
    scrollTo({ top: destination, behavior });
  }

  // A fresh fragment URL initially aligns the outer section, before the fonts and
  // generated charts have settled. Match the menu destination unless the reader
  // has already moved on. Leave reload and history restoration to the browser.
  const entryHash = location.hash;
  const entry = entryHash ? document.getElementById(entryHash.slice(1)) : null;
  if (entry?.matches('main > section, .board-card, .insight-card') &&
      performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
    const pending = new AbortController();
    for (const type of ['pointerdown', 'wheel', 'keydown']) {
      addEventListener(type, () => pending.abort(), { passive: true, signal: pending.signal });
    }
    addEventListener('pageshow', async () => {
      await document.fonts.ready;
      requestAnimationFrame(() => {
        if (!pending.signal.aborted && location.hash === entryHash) {
          scrollToSectionTarget(entry, false, 'instant');
        }
        pending.abort();
      });
    }, { once: true });
  }

  addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    const target = href.length > 1 ? document.getElementById(href.slice(1)) : null;
    if (!target) return;
    event.preventDefault();
    // Create the entry before scrolling so Back remembers the previous row
    // even when reduced motion makes the jump instantaneous.
    if (location.hash !== href) history.pushState({ regain: true }, '', href);
    scrollToSectionTarget(target, event.detail === 0);
  });

  // One-click BibTeX copy
  const copyBtn = document.querySelector('[data-copy-bibtex]');
  const bibEl = document.getElementById('bibtex-code');
  if (copyBtn && bibEl) {
    copyBtn.addEventListener('click', async () => {
      const text = bibEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = orig; }, 1600);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(bibEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = 'Selected';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
      }
    });
  }
})();
