// Hero-to-Liquid-Glass navbar morph, optical refraction lens, offset-aware anchor navigation, video toggle, and BibTeX copy.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const heroCopy = document.querySelector('.hero-copy');
  const hyCanvas = document.querySelector('.hero-y-canvas');
  const hyPocket = document.querySelector('[data-hy-pocket]');
  const hyArcTop = document.querySelector('[data-hy-arc-top]');
  const hyArcBot = document.querySelector('[data-hy-arc-bot]');
  const hyLabelPrefix = document.querySelector('[data-hy-label-prefix]');
  const hyPrefixGrad = document.querySelector('#hy-prefix');
  const hyBranchGrad = document.querySelector('#hy-branch');
  const hyPrefix = document.querySelector('[data-hy-prefix]');
  const hyNode = document.querySelector('[data-hy-node]');
  const hyNodeLabel = document.querySelector('[data-hy-node-label]');
  const hyTpTop = document.querySelector('[data-hy-tp-top]');
  const hyTpBottom = document.querySelector('textPath[href="#hy-arc-bot"]');
  const hyUppers = [...document.querySelectorAll('[data-hy-upper]')];
  const hyLowers = [...document.querySelectorAll('[data-hy-lower]')];
  const topbar = document.querySelector('.topbar');
  if (!hero || !heroCopy || !topbar) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactView = matchMedia('(max-width: 700px), (max-width: 960px) and (max-height: 520px)');
  let morphFrame = 0;
  let heroHeight = 0;
  const darkBands = [...document.querySelectorAll('.takeaway-section, .teaser-player')];
  const altBands = [...document.querySelectorAll('.section.is-alt, .section.leaderboard-band')];
  let lastNavTone = '';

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

  function drawMorph() {
    morphFrame = 0;
    const mobile = compactView.matches;
    const inset = 24;
    const navHeight = 64;
    const distance = Math.max(320, Math.min(720, heroHeight * 0.68));
    const target = mobile ? 0 : Math.max(0, Math.min(distance, scrollY));
    const raw = target / distance;
    const progress = reducedMotion.matches
      ? (raw >= 0.5 ? 1 : 0)
      : raw * raw * raw * (raw * (raw * 6 - 15) + 10);

    const vw = root.clientWidth || innerWidth;
    const finalWidth = Math.min(vw - 2 * inset, 1220);
    const smooth = (t) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    };

    const expand = reducedMotion.matches ? (progress >= 0.25 ? 1 : 0) : smooth(progress / 0.36);
    const collapse = reducedMotion.matches ? (progress >= 0.5 ? 1 : 0) : smooth((progress - 0.36) / 0.64);
    const lerp = (start, end, t) => start + (end - start) * t;
    const shellTopPx = lerp(0, 16, collapse);
    const shellLeftPx = lerp(0, (vw - finalWidth) / 2, collapse);
    const shellWidthPx = lerp(vw, finalWidth, collapse);
    const shellHeightPx = lerp(heroHeight, navHeight, collapse);

    root.style.setProperty('--shell-top', `${shellTopPx}px`);
    root.style.setProperty('--shell-left', `${shellLeftPx}px`);
    root.style.setProperty('--shell-width', `${shellWidthPx}px`);
    root.style.setProperty('--shell-height', `${shellHeightPx}px`);
    root.style.setProperty('--shell-radius', `${lerp(0, 18, collapse)}px`);
    root.style.setProperty('--nav-height', `${navHeight}px`);

    const W = Math.max(1, shellWidthPx);
    const H = Math.max(1, shellHeightPx);
    const midY = H / 2;
    const copyBaseHalfH = heroCopy.offsetHeight / 2;
    const portrait = mobile || W <= 900 || W < H * 0.92;
    root.classList.toggle('hero-portrait', portrait);
    root.classList.toggle('hero-compact', !portrait && W < 1160);

    let copyOffsetX = 0;
    let maxIdleHalf = midY;

    if (hyCanvas) hyCanvas.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);

    if (portrait) {
      const nyBase = Math.max(54, Math.min(98, H * 0.095));
      const padBase = W <= 480 ? 14 : 28;
      const byBase = nyBase + Math.min(72, H * 0.072);
      const fyBase = nyBase + Math.min(138, H * 0.138);
      const yBotBase = H - Math.max(56, Math.min(78, H * 0.08));

      const ny = lerp(nyBase, -44, expand);
      const padX = lerp(padBase, 0, expand);
      const by = lerp(byBase, 0, expand);
      const fy = lerp(fyBase, 0, expand);
      const yBot = collapse <= 0 ? lerp(yBotBase, H, expand) : H;
      const cx = W / 2;
      const leftCtrlX = lerp(cx - (cx - padBase) * 0.705, 0, expand);
      const rightCtrlX = lerp(cx + (cx - padBase) * 0.705, W, expand);
      const leftX = padX;
      const rightX = W - padX;

      if (hyPrefixGrad) {
        hyPrefixGrad.setAttribute('x1', cx.toFixed(1));
        hyPrefixGrad.setAttribute('y1', '0');
        hyPrefixGrad.setAttribute('x2', cx.toFixed(1));
        hyPrefixGrad.setAttribute('y2', Math.max(1, ny).toFixed(1));
      }
      if (hyBranchGrad) {
        hyBranchGrad.setAttribute('x1', '0');
        hyBranchGrad.setAttribute('y1', Math.max(0, ny).toFixed(1));
        hyBranchGrad.setAttribute('x2', '0');
        hyBranchGrad.setAttribute('y2', yBot.toFixed(1));
      }
      if (hyPrefix) {
        hyPrefix.setAttribute('d', ny > 0 ? `M ${cx.toFixed(1)} 0 V ${ny.toFixed(1)}` : `M ${cx.toFixed(1)} 0 V 0`);
      }
      if (hyPocket) {
        hyPocket.setAttribute(
          'd',
          `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${leftCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${leftX.toFixed(1)} ${by.toFixed(1)}, ${leftX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)} H ${rightX.toFixed(1)} V ${fy.toFixed(1)} C ${rightX.toFixed(1)} ${by.toFixed(1)}, ${rightCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${cx.toFixed(1)} ${ny.toFixed(1)} Z`
        );
      }
      const dLeft = `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${leftCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${leftX.toFixed(1)} ${by.toFixed(1)}, ${leftX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)}`;
      const dRight = `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${rightCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${rightX.toFixed(1)} ${by.toFixed(1)}, ${rightX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)}`;
      hyUppers.forEach((p) => p.setAttribute('d', dLeft));
      hyLowers.forEach((p) => p.setAttribute('d', dRight));
      if (hyArcTop) {
        const axL = Math.max(0, leftX - 14);
        hyArcTop.setAttribute('d', `M ${axL.toFixed(1)} ${fy.toFixed(1)} C ${axL.toFixed(1)} ${by.toFixed(1)}, ${leftCtrlX.toFixed(1)} ${(ny - 12).toFixed(1)}, ${(cx - 12).toFixed(1)} ${(ny - 12).toFixed(1)}`);
      }
      if (hyTpTop) hyTpTop.setAttribute('startOffset', '52%');
      if (hyArcBot) {
        const axR = Math.min(W, rightX + 14);
        hyArcBot.setAttribute('d', `M ${(cx + 12).toFixed(1)} ${(ny - 12).toFixed(1)} C ${rightCtrlX.toFixed(1)} ${(ny - 12).toFixed(1)}, ${axR.toFixed(1)} ${by.toFixed(1)}, ${axR.toFixed(1)} ${fy.toFixed(1)}`);
      }
      if (hyTpBottom) hyTpBottom.setAttribute('startOffset', '48%');
      if (hyLabelPrefix) {
        hyLabelPrefix.setAttribute('text-anchor', 'start');
        hyLabelPrefix.setAttribute('x', (cx + 18).toFixed(1));
        hyLabelPrefix.setAttribute('y', Math.max(20, ny - 32).toFixed(1));
      }
      if (hyNodeLabel) {
        hyNodeLabel.setAttribute('x', '-14');
        hyNodeLabel.setAttribute('y', '-32');
        hyNodeLabel.setAttribute('text-anchor', 'end');
      }
      if (hyNode) {
        hyNode.setAttribute('transform', `translate(${cx.toFixed(1)}, ${ny.toFixed(1)})`);
        hyNode.style.opacity = Math.max(0, 1 - smooth((expand - 0.25) / 0.55)).toFixed(3);
      }

      const maxCopyW = Math.min(620, Math.max(260, W - (padBase * 2 + 28)));
      root.style.setProperty('--hero-copy-max-w', `${maxCopyW.toFixed(0)}px`);
      copyOffsetX = 0;
      const topClear = nyBase + 38;
      const botClear = H - yBotBase + 18;
      maxIdleHalf = Math.max(120, Math.min(midY - topClear, midY - botClear));
    } else {
      const nxBase = Math.max(206, Math.min(340, W * (300 / 1440)));
      const fxBase = Math.min(W * 0.43, nxBase + Math.max(165, Math.min(300, W * 0.205)));
      const bxBase = nxBase + (fxBase - nxBase) * 0.37;

      const pocketInnerLeft = nxBase + (fxBase - nxBase) * 0.36;
      const rightPad = Math.max(28, Math.min(64, W * 0.035));
      const maxCopyW = Math.min(760, Math.max(320, W - pocketInnerLeft - rightPad));
      root.style.setProperty('--hero-copy-max-w', `${maxCopyW.toFixed(0)}px`);

      const minClearHalf = copyBaseHalfH + Math.min(44, Math.max(20, heroHeight * 0.04));
      const maxHalf = Math.max(120, midY - 56);
      const openHalf = Math.min(maxHalf, Math.max(heroHeight * (298 / 860), minClearHalf));
      maxIdleHalf = openHalf;
      const halfGap = collapse <= 0 ? lerp(openHalf, midY, expand) : midY;

      const nx = lerp(nxBase, -56, expand);
      const bx = lerp(bxBase, -28, expand);
      const fx = lerp(fxBase, 0, expand);
      const yUp = midY - halfGap;
      const yLo = midY + halfGap;
      const cyUp = midY - halfGap * 0.705;
      const cyLo = midY + halfGap * 0.705;

      if (hyPrefixGrad) {
        hyPrefixGrad.setAttribute('x1', '0');
        hyPrefixGrad.setAttribute('y1', '0');
        hyPrefixGrad.setAttribute('x2', Math.max(1, nx).toFixed(1));
        hyPrefixGrad.setAttribute('y2', '0');
      }
      if (hyBranchGrad) {
        hyBranchGrad.setAttribute('x1', Math.max(0, nx).toFixed(1));
        hyBranchGrad.setAttribute('y1', '0');
        hyBranchGrad.setAttribute('x2', W.toFixed(1));
        hyBranchGrad.setAttribute('y2', '0');
      }
      if (hyPrefix) hyPrefix.setAttribute('d', nx > 0 ? `M 0 ${midY.toFixed(1)} H ${nx.toFixed(1)}` : `M 0 ${midY.toFixed(1)} H 0`);
      if (hyPocket) {
        hyPocket.setAttribute(
          'd',
          `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyUp.toFixed(1)}, ${bx.toFixed(1)} ${yUp.toFixed(1)}, ${fx.toFixed(1)} ${yUp.toFixed(1)} H ${W.toFixed(1)} V ${yLo.toFixed(1)} H ${fx.toFixed(1)} C ${bx.toFixed(1)} ${yLo.toFixed(1)}, ${nx.toFixed(1)} ${cyLo.toFixed(1)}, ${nx.toFixed(1)} ${midY.toFixed(1)} Z`
        );
      }
      if (hyArcTop) {
        hyArcTop.setAttribute('d', `M ${nx.toFixed(1)} ${(midY - 16).toFixed(1)} C ${nx.toFixed(1)} ${(cyUp - 16).toFixed(1)}, ${bx.toFixed(1)} ${(yUp - 16).toFixed(1)}, ${fx.toFixed(1)} ${(yUp - 16).toFixed(1)} H ${W.toFixed(1)}`);
      }
      if (hyTpTop) hyTpTop.setAttribute('startOffset', '22%');
      if (hyTpBottom) hyTpBottom.setAttribute('startOffset', '22%');
      if (hyArcBot) {
        hyArcBot.setAttribute('d', `M ${nx.toFixed(1)} ${(midY + 22).toFixed(1)} C ${nx.toFixed(1)} ${(cyLo + 22).toFixed(1)}, ${bx.toFixed(1)} ${(yLo + 22).toFixed(1)}, ${fx.toFixed(1)} ${(yLo + 22).toFixed(1)} H ${W.toFixed(1)}`);
      }
      if (hyLabelPrefix) {
        const labelOffset = W < 1160 ? 28 : 34;
        const labelX = Math.max(14, nx - labelOffset);
        hyLabelPrefix.setAttribute('text-anchor', labelX <= 18 ? 'start' : 'end');
        hyLabelPrefix.setAttribute('x', (labelX <= 18 ? 14 : nx - labelOffset).toFixed(1));
        hyLabelPrefix.setAttribute('y', (midY - 14).toFixed(1));
      }
      if (hyNodeLabel) {
        hyNodeLabel.setAttribute('x', '-14');
        hyNodeLabel.setAttribute('y', '26');
        hyNodeLabel.setAttribute('text-anchor', 'end');
      }
      if (hyNode) {
        hyNode.setAttribute('transform', `translate(${nx.toFixed(1)}, ${midY.toFixed(1)})`);
        hyNode.style.opacity = Math.max(0, 1 - smooth((expand - 0.25) / 0.55)).toFixed(3);
      }
      const dUp = `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyUp.toFixed(1)}, ${bx.toFixed(1)} ${yUp.toFixed(1)}, ${fx.toFixed(1)} ${yUp.toFixed(1)} H ${W.toFixed(1)}`;
      const dLo = `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyLo.toFixed(1)}, ${bx.toFixed(1)} ${yLo.toFixed(1)}, ${fx.toFixed(1)} ${yLo.toFixed(1)} H ${W.toFixed(1)}`;
      hyUppers.forEach((p) => p.setAttribute('d', dUp));
      hyLowers.forEach((p) => p.setAttribute('d', dLo));

      const pocketCenter = (pocketInnerLeft + (W - rightPad)) / 2;
      copyOffsetX = Math.max(0, pocketCenter - W / 2) * (1 - expand);
    }

    if (mobile) {
      heroCopy.inert = false;
      lastNavTone = root.dataset.navTone = 'light';
      drawCompactNav();
      return;
    }

    const fitMargin = Math.min(32, midY * 0.14);
    const collapseFit = Math.min(1, Math.max(0, (midY - fitMargin) / Math.max(1, copyBaseHalfH)));
    const idleFit = Math.min(1, Math.max(0.64, (maxIdleHalf - 14) / Math.max(1, copyBaseHalfH)));
    const unitScale = collapse <= 0 ? idleFit : Math.max(0.28, Math.min(collapseFit, idleFit * (1 - collapse * 0.42)));
    const copyFade = collapse <= 0 ? 1 : 1 - smooth((collapse - 0.08) / 0.48);

    root.style.setProperty('--copy-offset-x', `${copyOffsetX.toFixed(2)}px`);
    root.style.setProperty('--copy-shift', '0px');
    root.style.setProperty('--copy-scale-x', unitScale.toFixed(4));
    root.style.setProperty('--copy-scale-y', unitScale.toFixed(4));
    root.style.setProperty('--copy-blur', `${(collapse <= 0 ? 0 : smooth(collapse / 0.65) * 2.4).toFixed(2)}px`);
    root.style.setProperty('--copy-opacity', copyFade.toFixed(3));
    root.style.setProperty('--hy-label-opacity', Math.max(0, 1 - smooth((expand - 0.2) / 0.55)).toFixed(3));
    root.style.setProperty('--cue-opacity', Math.max(0, 1 - expand * 2.2).toFixed(3));
    root.style.setProperty('--y-opacity', Math.max(0, 1 - smooth((expand - 0.65) / 0.35)).toFixed(3));
    root.toggleAttribute('data-edge-ready', scrollY <= 1);
    root.style.setProperty('--media-opacity', Math.max(0, 1 - smooth((collapse - 0.38) / 0.42)).toFixed(3));
    root.style.setProperty('--nav-opacity', Math.max(0, Math.min(1, (collapse - 0.58) / 0.42)));
    const glass = Math.max(0, Math.min(1, (collapse - 0.60) / 0.40));
    root.style.setProperty('--shell-alpha', (1 - glass * 0.78).toFixed(3));
    root.style.setProperty('--glass-blur', `${(glass * 2.5).toFixed(2)}px`);
    root.style.setProperty('--glass-strength', glass.toFixed(3));
    updateProgress();
    topbar.inert = collapse < 0.72;
    topbar.setAttribute('aria-hidden', String(collapse < 0.72));
    heroCopy.inert = collapse > 0.45;
    root.classList.toggle('nav-settled', collapse >= 0.96);
    const navTone = resolveNavTone(shellTopPx + navHeight * 0.5, collapse);
    if (navTone !== lastNavTone) {
      lastNavTone = navTone;
      root.dataset.navTone = navTone;
    }
  }

  function queueMorph() {
    if (!morphFrame) morphFrame = requestAnimationFrame(compactView.matches ? drawCompactNav : drawMorph);
  }

  function measureMorph() {
    root.classList.toggle('compact-layout', compactView.matches);
    heroHeight = hero.offsetHeight;
    cancelAnimationFrame(morphFrame);
    morphFrame = requestAnimationFrame(drawMorph);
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
      if (compactView.matches && hero.offsetHeight !== heroHeight) measureMorph();
    }).observe(hero);
    // Filters and questions can change the page length without a scroll event.
    new ResizeObserver(updateProgress).observe(document.body);
  }

  // Elastic hinge at the upper boundary of the hero
  let edgePosition = 0;
  let edgeGoal = 0;
  let edgeVelocity = 0;
  let edgeFrame = 0;
  let edgeTime = 0;
  let edgeReleaseTimer;

  function paintEdge() {
    root.style.setProperty('--edge-angle', `${(-edgePosition * 0.018).toFixed(3)}deg`);
    root.style.setProperty('--edge-y', `${(edgePosition * 0.12).toFixed(3)}px`);
    root.style.setProperty('--edge-scale', (1 + edgePosition * 0.000075).toFixed(5));
    root.style.setProperty('--edge-copy-y', `${(edgePosition * 0.05).toFixed(3)}px`);
  }

  function settleEdge(time) {
    const dt = edgeTime ? Math.min(0.032, (time - edgeTime) / 1000) : 1 / 60;
    edgeTime = time;
    edgeVelocity += ((edgeGoal - edgePosition) * 240 - edgeVelocity * 27) * dt;
    edgePosition += edgeVelocity * dt;
    if (Math.abs(edgeGoal - edgePosition) < 0.03 && Math.abs(edgeVelocity) < 0.1) {
      edgePosition = edgeGoal;
      edgeVelocity = 0;
      edgeFrame = 0;
      edgeTime = 0;
      paintEdge();
      return;
    }
    paintEdge();
    edgeFrame = requestAnimationFrame(settleEdge);
  }

  function releaseEdge() {
    clearTimeout(edgeReleaseTimer);
    edgeGoal = 0;
    if (!edgeFrame && edgePosition) edgeFrame = requestAnimationFrame(settleEdge);
  }

  function pullHeroEdge(delta, event) {
    if (compactView.matches || reducedMotion.matches || scrollY > 1 || delta >= 0) return false;
    event.preventDefault();
    edgeGoal = Math.min(40, edgeGoal + Math.min(10, Math.abs(delta) * 0.15));
    if (!edgeFrame) edgeFrame = requestAnimationFrame(settleEdge);
    clearTimeout(edgeReleaseTimer);
    edgeReleaseTimer = setTimeout(releaseEdge, 110);
    return true;
  }

  addEventListener('scroll', () => { if (scrollY > 1) releaseEdge(); }, { passive: true });

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    cancelAnimationFrame(edgeFrame);
    clearTimeout(edgeReleaseTimer);
    edgeFrame = 0;
    edgeTime = 0;
    edgePosition = 0;
    edgeGoal = 0;
    edgeVelocity = 0;
    paintEdge();
  });

  addEventListener('wheel', (event) => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.target.closest('.table-wrap,video,input,textarea,select')) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    if (pullHeroEdge(event.deltaY * unit, event)) return;
    if (event.deltaY > 0) releaseEdge();
  }, { passive: false });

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
