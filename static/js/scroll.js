// Hero morph, guided scrolling, anchor navigation, and upper-edge elasticity.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const heroCopy = document.querySelector('.hero-copy');
  const heroH1 = heroCopy.querySelector('h1');
  const heroTitle = heroCopy.querySelector('.hero-title');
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
  const hyUppers = [...document.querySelectorAll('[data-hy-upper]')];
  const hyLowers = [...document.querySelectorAll('[data-hy-lower]')];
  const heroTheme = document.querySelector('.hero-theme-toggle');
  const topbar = document.querySelector('.topbar');
  const teaser = document.querySelector('#teaser');
  const teaserVideo = teaser.querySelector('.video-slot');
  const overview = document.querySelector('#overview');
  let teaserStop = 0;
  let overviewStop = 0;
  let copyDocCenterY = 0;
  let coreDocCenterY = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let morphFrame = 0;
  let heroHeight = 0;
  let currentScroll = scrollY;
  function documentTop(el) {
    let top = 0, node = el;
    while (node) { top += node.offsetTop; node = node.offsetParent; }
    return top;
  }
  function documentCenterY(el) {
    return documentTop(el) + el.offsetHeight / 2;
  }
  function drawMorph(time = 0) {
    morphFrame = 0;
    const mobile = innerWidth <= 600;
    const inset = mobile ? 12 : 24;
    const navHeight = mobile ? 56 : 64;
    const distance = Math.max(320, Math.min(720, heroHeight * .68));
    const target = Math.max(0, Math.min(distance, scrollY));
    // Scroll position is the single clock; no second delayed animation.
    currentScroll = target;
    const raw = Math.max(0, Math.min(1, currentScroll / distance));
    const progress = reducedMotion.matches ? (raw >= .5 ? 1 : 0) : raw * raw * raw * (raw * (raw * 6 - 15) + 10);
    const teaserProgress = Math.max(0, Math.min(1, scrollY / Math.max(1, teaserStop)));
    teaserVideo.style.setProperty('--teaser-scale', reducedMotion.matches ? 1 : .84 + .16 * (teaserProgress * teaserProgress * (3 - 2 * teaserProgress)));
    const vw = root.clientWidth || innerWidth;
    const finalWidth = Math.min(vw - 2 * inset, 1200);
    const smooth = t => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
    // Two-stage choreography:
    // Stage 1 (progress 0 -> 0.36): Right-hand Y-pocket sweeps LEFT & opens outward to fill 100% of the screen.
    // Stage 2 (progress 0.36 -> 1.00): Full-screen frame contracts into the floating navbar strip while light page exterior appears around it.
    const expand = reducedMotion.matches ? (progress >= .25 ? 1 : 0) : smooth(progress / .36);
    const collapse = reducedMotion.matches ? (progress >= .5 ? 1 : 0) : smooth((progress - .36) / .64);
    const lerp = (start, end, t) => start + (end - start) * t;
    const shellTopPx = lerp(0, mobile ? 12 : 16, collapse);
    const shellLeftPx = lerp(0, (vw - finalWidth) / 2, collapse);
    const shellWidthPx = lerp(vw, finalWidth, collapse);
    const shellHeightPx = lerp(heroHeight, navHeight, collapse);
    root.style.setProperty('--shell-top', shellTopPx + 'px');
    root.style.setProperty('--shell-left', shellLeftPx + 'px');
    root.style.setProperty('--shell-width', shellWidthPx + 'px');
    root.style.setProperty('--shell-height', shellHeightPx + 'px');
    root.style.setProperty('--shell-radius', lerp(0, mobile ? 16 : 18, collapse) + 'px');
    root.style.setProperty('--nav-height', navHeight + 'px');

    // 1:1 pixel-space Y-pocket geometry (adaptive horizontal landscape vs. vertical portrait Y)
    const W = Math.max(1, shellWidthPx);
    const H = Math.max(1, shellHeightPx);
    const midY = H / 2;
    const copyBaseHalfH = heroCopy.offsetHeight / 2;
    const portrait = W <= 900 || W < H * 0.92;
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
        hyPocket.setAttribute('d', `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${leftCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${leftX.toFixed(1)} ${by.toFixed(1)}, ${leftX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)} H ${rightX.toFixed(1)} V ${fy.toFixed(1)} C ${rightX.toFixed(1)} ${by.toFixed(1)}, ${rightCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${cx.toFixed(1)} ${ny.toFixed(1)} Z`);
      }
      const dLeft = `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${leftCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${leftX.toFixed(1)} ${by.toFixed(1)}, ${leftX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)}`;
      const dRight = `M ${cx.toFixed(1)} ${ny.toFixed(1)} C ${rightCtrlX.toFixed(1)} ${ny.toFixed(1)}, ${rightX.toFixed(1)} ${by.toFixed(1)}, ${rightX.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)}`;
      hyUppers.forEach(p => p.setAttribute('d', dLeft));
      hyLowers.forEach(p => p.setAttribute('d', dRight));
      if (hyArcTop) {
        const axL = Math.max(0, leftX - 14);
        hyArcTop.setAttribute('d', `M ${axL.toFixed(1)} ${fy.toFixed(1)} C ${axL.toFixed(1)} ${by.toFixed(1)}, ${leftCtrlX.toFixed(1)} ${(ny - 12).toFixed(1)}, ${(cx - 12).toFixed(1)} ${(ny - 12).toFixed(1)}`);
      }
      if (hyTpTop) hyTpTop.setAttribute('startOffset', '52%');
      if (hyArcBot) {
        const axR = Math.min(W, rightX + 14);
        hyArcBot.setAttribute('d', `M ${(cx + 12).toFixed(1)} ${(ny - 12).toFixed(1)} C ${rightCtrlX.toFixed(1)} ${(ny - 12).toFixed(1)}, ${axR.toFixed(1)} ${by.toFixed(1)}, ${axR.toFixed(1)} ${fy.toFixed(1)} V ${yBot.toFixed(1)}`);
      }
      if (hyLabelPrefix) {
        hyLabelPrefix.setAttribute('text-anchor', 'start');
        hyLabelPrefix.setAttribute('x', (cx + 18).toFixed(1));
        hyLabelPrefix.setAttribute('y', Math.max(24, ny - 14).toFixed(1));
      }
      if (hyNodeLabel) {
        hyNodeLabel.setAttribute('x', '-14');
        hyNodeLabel.setAttribute('y', '-12');
        hyNodeLabel.setAttribute('text-anchor', 'end');
      }
      if (hyNode) {
        hyNode.setAttribute('transform', `translate(${cx.toFixed(1)}, ${ny.toFixed(1)})`);
        hyNode.style.opacity = Math.max(0, 1 - smooth((expand - .25) / .55)).toFixed(3);
      }

      const maxCopyW = Math.min(620, Math.max(260, W - (padBase * 2 + 28)));
      root.style.setProperty('--hero-copy-max-w', maxCopyW.toFixed(0) + 'px');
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
      root.style.setProperty('--hero-copy-max-w', maxCopyW.toFixed(0) + 'px');

      const minClearHalf = copyBaseHalfH + Math.min(44, Math.max(20, heroHeight * .04));
      const maxHalf = Math.max(120, midY - 56);
      const openHalf = Math.min(maxHalf, Math.max(heroHeight * (298 / 860), minClearHalf));
      maxIdleHalf = openHalf;
      const halfGap = collapse <= 0 ? lerp(openHalf, midY, expand) : midY;

      const nx = lerp(nxBase, -56, expand);
      const bx = lerp(bxBase, -28, expand);
      const fx = lerp(fxBase, 0, expand);
      const yUp = midY - halfGap;
      const yLo = midY + halfGap;
      const cyUp = midY - halfGap * .705;
      const cyLo = midY + halfGap * .705;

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
        hyPocket.setAttribute('d', `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyUp.toFixed(1)}, ${bx.toFixed(1)} ${yUp.toFixed(1)}, ${fx.toFixed(1)} ${yUp.toFixed(1)} H ${W.toFixed(1)} V ${yLo.toFixed(1)} H ${fx.toFixed(1)} C ${bx.toFixed(1)} ${yLo.toFixed(1)}, ${nx.toFixed(1)} ${cyLo.toFixed(1)}, ${nx.toFixed(1)} ${midY.toFixed(1)} Z`);
      }
      if (hyArcTop) {
        hyArcTop.setAttribute('d', `M ${nx.toFixed(1)} ${(midY - 16).toFixed(1)} C ${nx.toFixed(1)} ${(cyUp - 16).toFixed(1)}, ${bx.toFixed(1)} ${(yUp - 16).toFixed(1)}, ${fx.toFixed(1)} ${(yUp - 16).toFixed(1)} H ${W.toFixed(1)}`);
      }
      if (hyTpTop) hyTpTop.setAttribute('startOffset', '22%');
      if (hyArcBot) {
        hyArcBot.setAttribute('d', `M ${nx.toFixed(1)} ${(midY + 22).toFixed(1)} C ${nx.toFixed(1)} ${(cyLo + 22).toFixed(1)}, ${bx.toFixed(1)} ${(yLo + 22).toFixed(1)}, ${fx.toFixed(1)} ${(yLo + 22).toFixed(1)} H ${W.toFixed(1)}`);
      }
      if (hyLabelPrefix) {
        const labelOffset = W < 1160 ? 36 : 40;
        const labelX = Math.max(14, nx - labelOffset);
        hyLabelPrefix.setAttribute('text-anchor', labelX <= 18 ? 'start' : 'end');
        hyLabelPrefix.setAttribute('x', (labelX <= 18 ? 14 : nx - labelOffset).toFixed(1));
        hyLabelPrefix.setAttribute('y', (midY - 14).toFixed(1));
      }
      if (hyNodeLabel) {
        hyNodeLabel.setAttribute('x', '-14');
        hyNodeLabel.setAttribute('y', '-14');
        hyNodeLabel.setAttribute('text-anchor', 'end');
      }
      if (hyNode) {
        hyNode.setAttribute('transform', `translate(${nx.toFixed(1)}, ${midY.toFixed(1)})`);
        hyNode.style.opacity = Math.max(0, 1 - smooth((expand - .25) / .55)).toFixed(3);
      }
      const dUp = `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyUp.toFixed(1)}, ${bx.toFixed(1)} ${yUp.toFixed(1)}, ${fx.toFixed(1)} ${yUp.toFixed(1)} H ${W.toFixed(1)}`;
      const dLo = `M ${nx.toFixed(1)} ${midY.toFixed(1)} C ${nx.toFixed(1)} ${cyLo.toFixed(1)}, ${bx.toFixed(1)} ${yLo.toFixed(1)}, ${fx.toFixed(1)} ${yLo.toFixed(1)} H ${W.toFixed(1)}`;
      hyUppers.forEach(p => p.setAttribute('d', dUp));
      hyLowers.forEach(p => p.setAttribute('d', dLo));

      const pocketCenter = (pocketInnerLeft + (W - rightPad)) / 2;
      copyOffsetX = Math.max(0, pocketCenter - (W / 2)) * (1 - expand);
    }

    // Hero-copy glides smoothly from pocket center -> true screen center during Stage 1,
    // then scales down & fades cleanly as the entire shell contracts into the light floating navbar in Stage 2!
    const fitMargin = Math.min(32, midY * .14);
    const collapseFit = Math.min(1, Math.max(0, (midY - fitMargin) / Math.max(1, copyBaseHalfH)));
    const idleFit = Math.min(1, Math.max(0.64, (maxIdleHalf - 14) / Math.max(1, copyBaseHalfH)));
    const unitScale = collapse <= 0 ? idleFit : Math.max(0.28, Math.min(collapseFit, idleFit * (1 - collapse * .42)));
    const copyFade = collapse <= 0 ? 1 : 1 - smooth((collapse - .08) / .48);

    root.style.setProperty('--copy-offset-x', copyOffsetX.toFixed(2) + 'px');
    root.style.setProperty('--copy-shift', '0px');
    root.style.setProperty('--copy-scale-x', unitScale.toFixed(4));
    root.style.setProperty('--copy-scale-y', unitScale.toFixed(4));
    root.style.setProperty('--copy-blur', (collapse <= 0 ? 0 : smooth(collapse / .65) * 2.4).toFixed(2) + 'px');
    root.style.setProperty('--copy-opacity', copyFade.toFixed(3));
    root.style.setProperty('--hy-label-opacity', Math.max(0, 1 - smooth((expand - .20) / .55)).toFixed(3));
    root.style.setProperty('--cue-opacity', Math.max(0, 1 - expand * 2.2).toFixed(3));
    root.style.setProperty('--y-opacity', Math.max(0, 1 - smooth((expand - .65) / .35)).toFixed(3));
    root.toggleAttribute('data-edge-ready',scrollY <= 1);
    root.style.setProperty('--media-opacity', Math.max(0, 1 - smooth((collapse - .38) / .42)).toFixed(3));
    root.style.setProperty('--nav-opacity', Math.max(0, Math.min(1, (collapse - .58) / .42)));
    const glass = Math.max(0, Math.min(1, (collapse - .66) / .34));
    root.style.setProperty('--shell-alpha', 1 - glass * .5);
    root.style.setProperty('--glass-blur', (glass * 8).toFixed(2) + 'px');
    topbar.inert = collapse < .72;
    topbar.setAttribute('aria-hidden', String(collapse < .72));
    heroCopy.inert = collapse > .45;
    if (heroTheme) heroTheme.inert = collapse > .45;
  }
  function queueMorph() {
    if (!morphFrame) morphFrame = requestAnimationFrame(drawMorph);
  }
  function measureMorph() {
    heroHeight = hero.offsetHeight;
    copyDocCenterY = documentCenterY(heroCopy);
    coreDocCenterY = (heroH1 && heroTitle)
      ? (documentTop(heroH1) + documentTop(heroTitle) + heroTitle.offsetHeight) / 2
      : copyDocCenterY;
    const navBottom = innerWidth <= 600 ? 68 : 80;
    const rect = teaserVideo.getBoundingClientRect();
    teaserStop = Math.max(0, scrollY + rect.top + rect.height / 2 - (innerHeight + navBottom) / 2);
    overviewStop = scrollY + overview.getBoundingClientRect().top;
    currentScroll = Math.max(0, Math.min(Math.max(320, Math.min(720, heroHeight * .68)), scrollY));
    queueMorph();
  }
  root.classList.add('has-morph');
  topbar.inert = true;
  measureMorph();
  addEventListener('scroll', queueMorph, {passive:true});
  addEventListener('resize', measureMorph);
  addEventListener('pageshow', measureMorph);
  reducedMotion.addEventListener('change', queueMorph);
  document.fonts.ready.then(measureMorph);


  // Native scrolling drives the visuals. Only the last part of each passage snaps.
  let passageFrame = 0;
  let passageBusy = false;
  let passageReleased = scrollY >= overviewStop - 4;
  let passageStage = scrollY < teaserStop - 64 ? 'hero' : 'teaser';
  let previousPassageY = scrollY;
  let previousPassageTime = performance.now();
  let passageCooldown = 0;
  function cancelPassage() {
    cancelAnimationFrame(passageFrame);
    passageFrame = 0;
    passageBusy = false;
  }
  function moveToStop(destination, releaseAfter = false, velocity = 0) {
    cancelPassage();
    const start = scrollY;
    const distance = destination - start;
    const began = performance.now();
    const duration = Math.min(620, Math.max(460, 460 + Math.abs(distance) * .13));
    // Carry the gesture's speed into a monotone curve with zero speed at arrival.
    const slope = velocity ? Math.min(1.8, Math.max(.5, velocity * duration / Math.max(1, Math.abs(distance)))) : 0;
    passageBusy = true;
    function finish() {
      passageFrame = 0;
      passageBusy = false;
      passageReleased = releaseAfter;
      passageStage = releaseAfter ? 'free' : 'teaser';
      passageCooldown = performance.now() + 180;
    }
    if (reducedMotion.matches) { scrollTo(0, destination); finish(); return; }
    function step(now) {
      const t = Math.min(1, (now - began) / duration);
      const eased = (3 * t * t - 2 * t * t * t) + slope * (t * t * t - 2 * t * t + t);
      scrollTo(0, start + distance * eased);
      if (t < 1) passageFrame = requestAnimationFrame(step);
      else finish();
    }
    passageFrame = requestAnimationFrame(step);
  }
  function passageInput(delta, event) {
    if (delta < 0) {
      cancelPassage();
      passageCooldown = performance.now() + 180;
      return;
    }
    if (passageReleased) return;
    const settlingAtTeaser = passageStage === 'teaser' && Math.abs(scrollY - teaserStop) < 32 && performance.now() < passageCooldown;
    if (passageBusy || settlingAtTeaser) event.preventDefault();
  }
  // A small elastic hinge only at the upper boundary of the hero.
  let edgePosition = 0;
  let edgeGoal = 0;
  let edgeVelocity = 0;
  let edgeFrame = 0;
  let edgeTime = 0;
  let edgeReleaseTimer;
  function paintEdge() {
    root.style.setProperty('--edge-angle',(-edgePosition*.018).toFixed(3)+'deg');
    root.style.setProperty('--edge-y',(edgePosition*.12).toFixed(3)+'px');
    root.style.setProperty('--edge-scale',(1+edgePosition*.000075).toFixed(5));
    root.style.setProperty('--edge-copy-y',(edgePosition*.05).toFixed(3)+'px');
  }
  function settleEdge(time) {
    const dt = edgeTime ? Math.min(.032,(time-edgeTime)/1000) : 1/60;
    edgeTime = time;
    edgeVelocity += ((edgeGoal-edgePosition)*240-edgeVelocity*27)*dt;
    edgePosition += edgeVelocity*dt;
    if (Math.abs(edgeGoal-edgePosition)<.03 && Math.abs(edgeVelocity)<.1) {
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
  function pullHeroEdge(delta,event) {
    if (reducedMotion.matches || passageBusy || scrollY > 1 || delta >= 0) return false;
    event.preventDefault();
    edgeGoal = Math.min(40,edgeGoal+Math.min(10,Math.abs(delta)*.15));
    if (!edgeFrame) edgeFrame = requestAnimationFrame(settleEdge);
    clearTimeout(edgeReleaseTimer);
    edgeReleaseTimer = setTimeout(releaseEdge,110);
    return true;
  }
  addEventListener('scroll',() => { if (scrollY>1) releaseEdge(); },{passive:true});
  reducedMotion.addEventListener('change',() => {
    if (!reducedMotion.matches) return;
    cancelAnimationFrame(edgeFrame);
    clearTimeout(edgeReleaseTimer);
    edgeFrame = 0;
    edgeTime = 0;
    edgePosition = edgeGoal = edgeVelocity = 0;
    paintEdge();
  });
  addEventListener('touchend',releaseEdge,{passive:true});
  addEventListener('touchcancel',releaseEdge,{passive:true});
  addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.target.closest('.table-wrap,video,input,textarea,select')) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    if (pullHeroEdge(event.deltaY*unit,event)) return;
    if (event.deltaY>0) releaseEdge();
    passageInput(event.deltaY,event);
  }, {passive:false});
  let touchY = 0;
  let touchX = 0;
  addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return;
    touchY = event.touches[0].clientY;
    touchX = event.touches[0].clientX;
  }, {passive:true});
  addEventListener('touchmove', event => {
    if (event.touches.length !== 1 || event.target.closest('.table-wrap,video,input,textarea,select')) return;
    const point = event.touches[0];
    const delta = touchY - point.clientY;
    const horizontal = touchX - point.clientX;
    touchY = point.clientY;
    touchX = point.clientX;
    if (Math.abs(delta) >= Math.abs(horizontal)) {
      if (pullHeroEdge(delta,event)) return;
      if (delta>0) releaseEdge();
      passageInput(delta,event);
    }
  }, {passive:false});
  addEventListener('keydown', event => {
    if (event.target.closest('input,textarea,select,[contenteditable]') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') { cancelPassage(); passageReleased = true; return; }
    if (['Home','End','ArrowUp','PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey)) {
      cancelPassage(); passageCooldown = performance.now() + 180; return;
    }
    if (event.target.closest('button,a')) return;
    if (['PageDown','ArrowDown',' '].includes(event.key)) passageInput(1, event);
  });
  addEventListener('scroll', () => {
    const now = performance.now();
    const delta = scrollY - previousPassageY;
    const velocity = delta / Math.max(16, now - previousPassageTime);
    previousPassageY = scrollY;
    previousPassageTime = now;
    if (passageBusy) return;
    if (scrollY < 8) { passageReleased = false; passageStage = 'hero'; passageCooldown = 0; }
    else if (scrollY >= overviewStop - 4) { passageReleased = true; passageStage = 'free'; }
    if (passageReleased || delta <= 0 || now < passageCooldown) return;
    const origin = passageStage === 'hero' ? 0 : teaserStop;
    const threshold = Math.min(180, Math.max(110, innerHeight * .18));
    if (scrollY >= origin + threshold) {
      const leavingHero = passageStage === 'hero';
      moveToStop(leavingHero ? teaserStop : overviewStop, !leavingHero, velocity);
    }
  }, {passive:true});
  addEventListener('resize', () => { cancelPassage(); passageCooldown = performance.now() + 180; });
  addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    cancelPassage();
    const href = link.getAttribute('href');
    if (link.closest('.topbar')) {
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      passageReleased = href !== '#top';
      passageStage = passageReleased ? 'free' : 'hero';
      passageCooldown = 0;
      const destination = href === '#top' ? 0 : Math.max(0, scrollY + target.getBoundingClientRect().top);
      scrollTo({top:destination,behavior:reducedMotion.matches ? 'instant' : 'smooth'});
      history.pushState(null,'',href);
      return;
    }
    if (href === '#teaser') {
      event.preventDefault();
      moveToStop(teaserStop);
    } else {
      passageReleased = href !== '#top' && href !== '#main';
      passageStage = passageReleased ? 'free' : 'hero';
      passageCooldown = passageReleased ? performance.now() + 180 : 0;
    }
  });
})();
