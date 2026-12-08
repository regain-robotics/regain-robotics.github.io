// Dark-Theater Y-Branch Workbench: Constellation | Matrix toggle, 7x7 luminance matrix, SVG Y-conduit dual-video player, scrubber, and summary strip.
(() => {
  const DATA = window.REGAIN_DATA;
  const root = document.getElementById('recovery');
  if (!root || !DATA) return;

  const CAPS = DATA.TRACK2_CAPABILITIES || [];
  const METHODS = DATA.TRACK2_METHODS || [];
  const FUNNEL = DATA.HANDOFF_FUNNEL || {};
  const REAL_META = (DATA.REAL_ROBOT_TASKS && DATA.REAL_ROBOT_TASKS.meta) || {};

  const chartMount = document.getElementById('rrw-chart-mount') || root.querySelector('.rrw-chart');
  const radar = document.getElementById('rrw-radar-svg') || root.querySelector('.rrw-svg');
  const radarBox = root.querySelector('.rrw-radar');
  const methodsBar = root.querySelector('.rrw-methods');
  const heatmapPanel = document.getElementById('rrw-heatmap-panel');
  const summaryStrip = document.getElementById('rrw-summary-strip');

  if (!chartMount || !radar) return;

  const svgDesc = document.getElementById('rrw-svg-desc');
  if (svgDesc) {
    svgDesc.textContent = 'A seven-axis constellation radar chart plotting case-level Stage SR from 0 to 40 percent across seven overlapping capability requirements on 750 common cases. Select an axis to inspect values.';
  }

  let sweepGroup = radar.querySelector('.rrw-sweep');
  let geometry = radar.querySelector('.rrw-geometry');
  if (!sweepGroup) {
    sweepGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    sweepGroup.setAttribute('class', 'rrw-sweep');
    sweepGroup.setAttribute('aria-hidden', 'true');
    radar.append(sweepGroup);
  }
  if (!geometry) {
    geometry = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    geometry.setAttribute('class', 'rrw-geometry');
    geometry.setAttribute('aria-hidden', 'true');
    radar.append(geometry);
  }

  const valuesEl = root.querySelector('.rrw-values');
  const axisButtons = [...root.querySelectorAll('[data-axis]')];
  const methodButtons = [...root.querySelectorAll('[data-method]')];
  const selectedAxisName = root.querySelector('[data-selected-axis]');
  const axisCountEl = root.querySelector('[data-axis-count]');
  const axisNoteEl = root.querySelector('[data-axis-note]');
  const rolloutHint = root.querySelector('.rrw-rollout-hint');

  const axisNames = CAPS.length
    ? CAPS.map(c => c.label)
    : axisButtons.map(b => [...b.childNodes].map(n => n.textContent).filter(Boolean).join(' '));
  const axisParentCounts = CAPS.length ? CAPS.map(c => c.n) : [457, 128, 207, 157, 118, 61, 21];
  const capKeys = CAPS.length ? CAPS.map(c => c.key) : ['reorient', 'precise', 'large', 'displaced', 'reasoning', 'bimanual', 'timely'];

  const angles = axisNames.map((_, axis) => (axis * 2 * Math.PI) / axisNames.length - Math.PI / 2);
  const MAX_VALUE = 40;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const styleMeta = {
    baseline: { style: 'rrw-baseline', marker: 'square' },
    astra: { style: 'rrw-method-astra', marker: 'circle' },
    failsafe: { style: 'rrw-method-failsafe', marker: 'diamond' },
    sft: { style: 'rrw-method-sft', marker: 'circle' },
    retract: { style: 'rrw-method-retract', marker: 'diamond' },
    agentchord: { style: 'rrw-method-agentchord', marker: 'circle' },
    phoenix: { style: 'rrw-method-phoenix', marker: 'diamond' }
  };

  const profiles = METHODS.map(m => ({
    id: m.id,
    name: m.displayName || m.name,
    shortName: m.name,
    overall: m.overall,
    ratio: m.ratio,
    style: (styleMeta[m.id] && styleMeta[m.id].style) || `rrw-method-${m.id}`,
    marker: (styleMeta[m.id] && styleMeta[m.id].marker) || 'circle',
    values: capKeys.map(k => Number(m[k] ?? 0)),
    readout: root.querySelector(`[data-value="${m.id}"]`)
  }));

  const visibleOverlays = new Set(
    methodButtons.filter(btn => btn.getAttribute('aria-pressed') === 'true').map(btn => btn.dataset.method)
  );
  const isVisible = profile => profile.id === 'baseline' || visibleOverlays.has(profile.id);
  let selectedAxis = 0;
  let activeView = 'radar';

  // Exact Track 2 paired rollouts (0 -> t* prefix, t* -> * recovery), distinguishing onsetTime vs branchTime on replay-linked Franka demos.
  const YBRANCH_META = {
    '0:maniskill': { task: 'LiftPegUpright', onsetTime: 1.5, branchTime: 1.5, cue: 'Peg lies flat at t* → regrasps and stands peg upright' },
    '0:robotwin':  { task: 'place shoe', onsetTime: 51.5, branchTime: 51.5, cue: 'Shoe lands sideways off mat → reorients flat onto blue pad' },
    '0:robolab':   { task: 'RedDishesInBin', onsetTime: 43.9, branchTime: 43.9, cue: 'Red dishes misaligned outside bin → reorients both into bin' },
    '0:real':      { task: 'Move plate with puff', onsetTime: 26.3, branchTime: 26.3, speed: '5× / 20×', isReal: true, cue: 'Plate tips off-axis → re-levels plate and moves it to white zone' },
    '1:maniskill': { task: 'PegInsertionSide', onsetTime: 16.0, branchTime: 16.0, cue: 'Peg misses box opening → fine-aligns and inserts peg into slot' },
    '1:robotwin':  { task: 'hanging mug', onsetTime: 75.6, branchTime: 75.6, cue: 'Mug misses rack hook → aligns handle precisely onto stand hook' },
    '1:robolab':   { task: 'FoodPacking1Cans', onsetTime: 22.8, branchTime: 22.8, cue: 'Can placement misses crate → aligns and places can inside crate' },
    '1:real':      { task: 'Press matching-color button', onsetTime: 16.8, branchTime: 16.8, speed: '3.5× / 20×', isReal: true, cue: 'Press falls short of trigger depth → adjusts stroke to click button' },
    '2:maniskill': { task: 'PushCube', onsetTime: 4.8, branchTime: 4.8, cue: 'Cube stalls short of target → sweeps across table onto bullseye' },
    '2:robotwin':  { task: 'open laptop', onsetTime: 85.8, branchTime: 85.8, cue: 'Gripper loses lid edge → swings through full arc to open laptop' },
    '2:robolab':   { task: 'ClampInRightBin', onsetTime: 15.3, branchTime: 15.3, cue: 'Arm stalls mid-reach → crosses table to drop clamp into bin' },
    '2:real':      { task: 'Stack red cup on blue cup', onsetTime: 16.7, branchTime: 16.7, speed: '3.5× / 20×', isReal: true, cue: 'Red cup drops short of stack → lifts and stacks onto blue cup' },
    '3:maniskill': { task: 'PokeCube', onsetTime: 1.6, branchTime: 1.6, cue: 'Block shifts off pose → adapts push trajectory to disturbed cube' },
    '3:robotwin':  { task: 'place bread basket', onsetTime: 66.1, branchTime: 66.1, cue: 'Loaf slips crooked on rim → recovers disturbed bread into basket' },
    '3:robolab':   { task: 'MustardInRightBin', onsetTime: 9.7, branchTime: 9.7, cue: 'Mustard bottle knocked aside → regrasps disturbed bottle into bin' },
    '3:real':      { task: 'Stack red cup on blue cup', onsetTime: 25.4, branchTime: 28.3, speed: '5× / 80×', isReal: true, cue: 'Red cup topples over → recovers toppled cup upright onto blue cup' },
    '4:maniskill': { task: 'PullCubeTool', onsetTime: 8.0, branchTime: 8.0, cue: 'Hook approaches wrong side → swings L-tool behind cube to pull it' },
    '4:robotwin':  { task: 'stack blocks three', onsetTime: 59.2, branchTime: 59.2, cue: 'Places blue block first → clears it and stacks red–green–blue' },
    '4:robolab':   { task: 'ClampInRightBin', onsetTime: 8.3, branchTime: 8.3, cue: 'Grabs wrong tool (red drill) → releases and places black spring clamp' },
    '4:real':      { task: 'Move plate with puff', onsetTime: 16.3, branchTime: 24.7, speed: '5× / 100×', isReal: true, cue: 'Puff falls off plate → places puff back on plate before moving to zone' },
    '5:robotwin':  { task: 'lift pot', onsetTime: 27.0, branchTime: 27.0, cue: 'Dual arms slip on pot handles → re-syncs both grippers to lift pot' },
    '5:robodojo':  {
      prefixSrc: 'static/videos/recovery/ax5_robodojo_prefix.mp4',
      corrSrc: 'static/videos/recovery/ax5_robodojo_corr.mp4',
      task: 'match_and_pick_from_conveyor',
      onsetTime: 13.6,
      branchTime: 13.6,
      speed: '2× / 1×',
      cue: 'Right arm misses moving target at t* → bimanual recovery intercepts and grasps item on conveyor'
    },
    '6:robotwin':  { task: 'handover block', onsetTime: 22.9, branchTime: 22.9, cue: 'Tall red block tips over → catches and hands over onto blue pad' }
  };

  const PLATFORM_LABELS = {
    maniskill: 'ManiSkill',
    robotwin: 'RoboTwin',
    robodojo: 'RoboDojo',
    robolab: 'RoboLab',
    real: 'Real Franka'
  };

  let selectedPlatform = 'maniskill';
  let autoAdvance = !reducedMotion.matches;
  let userPaused = false;
  let isInView = true;

  const viewer = document.getElementById('rrw-rollout-preview') || root.querySelector('.rrw-yviewer');
  if (!viewer) return;

  const platformBar = viewer.querySelector('.rrw-platforms');
  const platIndicator = viewer.querySelector('.rrw-plat-indicator');
  if (platformBar && !platformBar.querySelector('[data-platform="robodojo"]')) {
    const rdBtn = document.createElement('button');
    rdBtn.type = 'button';
    rdBtn.className = 'rrw-plat-btn';
    rdBtn.dataset.platform = 'robodojo';
    rdBtn.setAttribute('aria-pressed', 'false');
    rdBtn.hidden = true;
    rdBtn.textContent = PLATFORM_LABELS.robodojo;
    const rtBtn = platformBar.querySelector('[data-platform="robotwin"]');
    if (rtBtn && rtBtn.nextSibling) {
      platformBar.insertBefore(rdBtn, rtBtn.nextSibling);
    } else {
      platformBar.append(rdBtn);
    }
  }
  const platformButtons = [...viewer.querySelectorAll('[data-platform]')];
  platformButtons.forEach(btn => btn.classList.add('rrw-plat-btn'));
  const autoplayToggle = viewer.querySelector('[data-autoplay-toggle]');
  const demoCapLabel = viewer.querySelector('[data-demo-cap]');
  const demoTaskLabel = viewer.querySelector('[data-demo-task]');
  const demoCueEl = viewer.querySelector('[data-demo-cue]');
  const bridgeEl = viewer.querySelector('.rrw-t2-bridge');
  const carouselStatusEl = viewer.querySelector('[data-carousel-status]');
  const realNoteEl = viewer.querySelector('[data-real-note]');
  const slots = {
    prefix: viewer.querySelector('[data-y-slot="prefix"] video'),
    corrective: viewer.querySelector('[data-y-slot="corrective"] video')
  };
  const progressBars = {
    prefix: viewer.querySelector('[data-progress="prefix"]'),
    corrective: viewer.querySelector('[data-progress="corrective"]')
  };
  const allVideos = Object.values(slots).filter(Boolean);
  allVideos.forEach(video => { video.muted = true; video.loop = false; });

  // Upgrade header controls with a Play/Pause button alongside Auto
  let playToggle = viewer.querySelector('[data-play-toggle]');
  if (!playToggle && autoplayToggle) {
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'rrw-head-actions';
    playToggle = document.createElement('button');
    playToggle.type = 'button';
    playToggle.className = 'rrw-play-btn';
    playToggle.setAttribute('data-play-toggle', '');
    playToggle.setAttribute('aria-pressed', 'false');
    playToggle.textContent = 'Pause';
    autoplayToggle.parentNode.insertBefore(actionsWrap, autoplayToggle);
    actionsWrap.append(playToggle, autoplayToggle);
  }

  // Upgrade bridge separator to animated SVG Y-conduit
  if (bridgeEl) {
    bridgeEl.innerHTML = `
      <svg class="rrw-conduit-svg is-horizontal" viewBox="0 0 54 74" aria-hidden="true">
        <path class="rrw-conduit-rail" d="M 0 37 H 54"/>
        <path class="rrw-conduit-ghost" d="M 27 37 C 37 37, 42 15, 52 15"/>
        <path class="rrw-conduit-flow-pre" d="M 0 37 H 27"/>
        <path class="rrw-conduit-flow-rec" d="M 27 37 H 54"/>
        <circle class="rrw-conduit-pulse-pre" cx="25" cy="37" r="3"/>
        <circle class="rrw-conduit-pulse-rec" cx="29" cy="37" r="3"/>
        <circle class="rrw-conduit-shock" cx="27" cy="37" r="10"/>
        <circle class="rrw-conduit-core" cx="27" cy="37" r="10.5"/>
        <text class="rrw-conduit-label" x="27" y="37">s*</text>
      </svg>
      <svg class="rrw-conduit-svg is-vertical" viewBox="0 0 74 34" aria-hidden="true">
        <path class="rrw-conduit-rail" d="M 37 0 V 34"/>
        <path class="rrw-conduit-flow-pre" d="M 37 0 V 17"/>
        <path class="rrw-conduit-flow-rec" d="M 37 17 V 34"/>
        <circle class="rrw-conduit-shock" cx="37" cy="17" r="9"/>
        <circle class="rrw-conduit-core" cx="37" cy="17" r="10"/>
        <text class="rrw-conduit-label" x="37" y="17">s*</text>
      </svg>
    `;
  }

  // Inject unified timeline scrubber & readout below .rrw-t2-stage
  let scrubPreFill = null;
  let scrubRecFill = null;
  let scrubThumb = null;
  let scrubTimeEl = null;
  let scrubTrack = null;
  const stageEl = viewer.querySelector('.rrw-t2-stage');
  if (stageEl && !viewer.querySelector('.rrw-scrubber-bar')) {
    const scrubBar = document.createElement('div');
    scrubBar.className = 'rrw-scrubber-bar';
    scrubBar.innerHTML = `
      <div class="rrw-scrubber-track" role="slider" tabindex="0" aria-label="Paired Y-branch timeline scrubber" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="rrw-scrubber-rail">
          <span class="rrw-scrub-fill-pre" data-scrub-pre></span>
          <span class="rrw-scrub-fill-rec" data-scrub-rec></span>
        </div>
        <span class="rrw-scrub-anchor" title="Branch anchor s* (t*)"></span>
        <span class="rrw-scrub-thumb" data-scrub-thumb></span>
      </div>
      <span class="rrw-scrub-time" data-scrub-time>0→t* · 0.0 s</span>
    `;
    stageEl.after(scrubBar);
    scrubTrack = scrubBar.querySelector('.rrw-scrubber-track');
    scrubPreFill = scrubBar.querySelector('[data-scrub-pre]');
    scrubRecFill = scrubBar.querySelector('[data-scrub-rec]');
    scrubThumb = scrubBar.querySelector('[data-scrub-thumb]');
    scrubTimeEl = scrubBar.querySelector('[data-scrub-time]');
  }

  let yPhase = 'prefix';
  let cycleToken = 0;
  let restartTimer = 0;
  let handoffTimer = 0;
  let prefixHoldTimer = 0;
  let errorTimer = 0;
  let exitTimer = 0;
  let enterAnimTimer = 0;
  let valuesAnimTimer = 0;
  let progressFrame = 0;
  let corrDone = false;
  let sweepDeg = 0;
  let sweepArm = null;
  let lastSweepRadius = 0;
  const expectedSrc = { prefix: '', corrective: '' };

  function clearTimers() {
    clearTimeout(restartTimer);
    clearTimeout(handoffTimer);
    clearTimeout(prefixHoldTimer);
    clearTimeout(errorTimer);
    clearTimeout(exitTimer);
    restartTimer = 0;
    handoffTimer = 0;
    prefixHoldTimer = 0;
    errorTimer = 0;
    exitTimer = 0;
    if (carouselStatusEl) carouselStatusEl.classList.remove('is-advancing');
  }

  function stopProgressLoop() {
    cancelAnimationFrame(progressFrame);
    progressFrame = 0;
  }

  function setBarProgress(role, fraction) {
    const bar = progressBars[role];
    const clamped = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
    if (bar) {
      bar.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }
    updateScrubberUI(role, clamped);
  }

  function updateScrubberUI(activeRole, fraction) {
    const preFrac = activeRole === 'prefix' ? fraction : 1;
    const recFrac = activeRole === 'corrective' ? fraction : 0;
    if (scrubPreFill) scrubPreFill.style.transform = `scaleX(${preFrac.toFixed(4)})`;
    if (scrubRecFill) scrubRecFill.style.transform = `scaleX(${recFrac.toFixed(4)})`;

    const unified = activeRole === 'prefix' ? fraction * 0.5 : 0.5 + fraction * 0.5;
    if (scrubThumb) scrubThumb.style.left = `${(unified * 100).toFixed(2)}%`;
    if (scrubTrack) scrubTrack.setAttribute('aria-valuenow', String(Math.round(unified * 100)));

    if (scrubTimeEl) {
      const vPre = slots.prefix;
      const vCor = slots.corrective;
      const dPre = vPre && Number.isFinite(vPre.duration) && vPre.duration > 0 ? vPre.duration : 0;
      const dCor = vCor && Number.isFinite(vCor.duration) && vCor.duration > 0 ? vCor.duration : 0;
      const curV = activeRole === 'prefix' ? vPre : vCor;
      const curT = curV && Number.isFinite(curV.currentTime) ? curV.currentTime : 0;
      const curD = activeRole === 'prefix' ? dPre : dCor;
      const phaseTag = activeRole === 'prefix' ? '0→t*' : 't*→*';
      const durText = curD > 0 ? ` / ${curD.toFixed(1)} s` : '';
      scrubTimeEl.textContent = `${phaseTag} · ${curT.toFixed(1)}${durText}`;
    }
  }

  function tickProgress() {
    progressFrame = 0;
    if (document.hidden || !isInView || userPaused) return;
    const activeVideo = yPhase === 'prefix' ? slots.prefix : slots.corrective;
    const activeRole = yPhase === 'prefix' ? 'prefix' : 'corrective';
    if (activeVideo && Number.isFinite(activeVideo.duration) && activeVideo.duration > 0) {
      setBarProgress(activeRole, activeVideo.currentTime / activeVideo.duration);
    }
    if (activeVideo && !activeVideo.paused && !activeVideo.ended) {
      progressFrame = requestAnimationFrame(tickProgress);
    }
  }

  function startProgressLoop() {
    stopProgressLoop();
    if (!document.hidden && isInView && !userPaused) {
      progressFrame = requestAnimationFrame(tickProgress);
    }
  }

  function setPhase(phase) {
    yPhase = phase;
    viewer.dataset.phase = phase;
  }

  function updatePlayToggleUI() {
    viewer.classList.toggle('is-paused', userPaused);
    if (!playToggle) return;
    playToggle.setAttribute('aria-pressed', String(userPaused));
    playToggle.setAttribute('aria-label', userPaused ? 'Play rollout' : 'Pause rollout');
    playToggle.textContent = userPaused ? 'Play' : 'Pause';
  }

  function availablePlatformsForAxis(axisIdx) {
    return platformButtons
      .map(btn => btn.dataset.platform)
      .filter(p => Boolean(YBRANCH_META[`${axisIdx}:${p}`]));
  }

  function positionPlatformIndicator(animate = true) {
    if (!platIndicator || !platformBar) return;
    const activeBtn = platformButtons.find(
      btn => !btn.hidden && btn.dataset.platform === selectedPlatform
    );
    if (!activeBtn) {
      platIndicator.style.opacity = '0';
      return;
    }
    if (!animate || reducedMotion.matches) {
      platIndicator.style.transition = 'none';
    } else {
      platIndicator.style.transition = '';
    }
    platIndicator.style.opacity = '1';
    platIndicator.style.top = `${activeBtn.offsetTop}px`;
    platIndicator.style.bottom = 'auto';
    platIndicator.style.height = `${activeBtn.offsetHeight}px`;
    platIndicator.style.width = `${activeBtn.offsetWidth}px`;
    platIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
    if (!animate || reducedMotion.matches) {
      void platIndicator.offsetWidth;
      platIndicator.style.transition = '';
    }
  }

  function rotateRadarSweep(targetAxis, forceClockwise = false) {
    const targetMod = (targetAxis * 360) / axisNames.length;
    const currentMod = ((sweepDeg % 360) + 360) % 360;
    let delta = 0;
    if (forceClockwise) {
      delta = (targetMod - currentMod + 360) % 360;
      if (delta < 0.01) delta = 360 / axisNames.length;
    } else {
      delta = ((targetMod - currentMod + 540) % 360) - 180;
    }
    sweepDeg += delta;
    if (sweepArm) {
      sweepArm.style.transform = `rotate(${sweepDeg}deg)`;
    }
  }

  function markVideoReady(video, role, src) {
    if (!video) return;
    clearTimeout(video._readyTimer);
    const reveal = () => {
      if (expectedSrc[role] !== src) return;
      clearTimeout(video._readyTimer);
      video.classList.add('is-ready');
    };
    if (video.getAttribute('src') !== src) {
      video.classList.remove('is-ready');
      video.setAttribute('src', src);
      video.load();
      video.addEventListener('loadeddata', reveal, { once: true });
      video.addEventListener('canplay', reveal, { once: true });
      video._readyTimer = setTimeout(reveal, 500);
    } else {
      try { video.currentTime = 0; } catch {}
      if (video.readyState >= 2) {
        video.classList.add('is-ready');
      } else {
        video.addEventListener('loadeddata', reveal, { once: true });
        video.addEventListener('canplay', reveal, { once: true });
        video._readyTimer = setTimeout(reveal, 500);
      }
    }
  }

  function formatTaskTiming(info) {
    if (!info || !info.task) return '';
    if (!info.isReal) {
      const speedSuffix = info.speed ? ` · ${info.speed}` : '';
      return `${info.task} · t* = ${info.onsetTime.toFixed(1)} s${speedSuffix}`;
    }
    const diff = Math.abs(info.branchTime - info.onsetTime);
    if (diff >= 0.2) {
      return `${info.task} · onset t* = ${info.onsetTime.toFixed(1)} s · branch t = ${info.branchTime.toFixed(1)} s · ${info.speed}`;
    }
    return `${info.task} · onset/branch t* = ${info.onsetTime.toFixed(1)} s · ${info.speed}`;
  }

  function updateCarouselMeta() {
    const available = availablePlatformsForAxis(selectedAxis);
    const idx = Math.max(0, available.indexOf(selectedPlatform));
    const key = `${selectedAxis}:${selectedPlatform}`;
    const info = YBRANCH_META[key] || {};

    if (realNoteEl) {
      realNoteEl.hidden = !info.isReal;
      if (info.isReal) {
        realNoteEl.textContent = 'Replay-linked physical reset (hand-aligned state)';
      }
    }
    if (carouselStatusEl) {
      let nextText = '';
      if (idx + 1 < available.length) {
        const nextPlat = available[idx + 1];
        nextText = `Next: ${PLATFORM_LABELS[nextPlat] || nextPlat}`;
      } else {
        const nextAxis = (selectedAxis + 1) % axisNames.length;
        nextText = `Next: ${axisNames[nextAxis]}`;
      }
      carouselStatusEl.textContent = autoAdvance
        ? `${idx + 1} / ${available.length} · ${nextText}`
        : `${idx + 1} / ${available.length} · Auto paused`;
    }
    if (autoplayToggle) {
      autoplayToggle.setAttribute('aria-pressed', String(autoAdvance));
      autoplayToggle.setAttribute('aria-label', autoAdvance ? 'Disable auto-advance' : 'Enable auto-advance');
      autoplayToggle.textContent = autoAdvance ? 'Auto' : 'Manual';
    }
    updatePlayToggleUI();
  }

  function advanceCarousel(token) {
    if (token !== cycleToken || document.hidden || !isInView || !autoAdvance || userPaused || reducedMotion.matches) {
      return;
    }
    const available = availablePlatformsForAxis(selectedAxis);
    const idx = available.indexOf(selectedPlatform);
    if (idx >= 0 && idx + 1 < available.length) {
      selectedPlatform = available[idx + 1];
      updateYBranch('platform', 1);
    } else {
      const nextAxis = (selectedAxis + 1) % axisNames.length;
      const nextAvailable = availablePlatformsForAxis(nextAxis);
      selectedPlatform = nextAvailable[0] || 'maniskill';
      selectAxis(nextAxis, 'axis', 1, true);
    }
  }

  function playWhenReady(video, token, expectedPhase, resetToZero = true) {
    if (!video || token !== cycleToken || yPhase !== expectedPhase || document.hidden || !isInView || userPaused) return;
    const start = () => {
      if (token !== cycleToken || yPhase !== expectedPhase || document.hidden || !isInView || userPaused) return;
      if (resetToZero) {
        try { video.currentTime = 0; } catch {}
      }
      video.play().then(() => startProgressLoop()).catch(() => {});
    };
    if (video.readyState >= 2) {
      start();
    } else {
      const onReady = () => {
        video.removeEventListener('canplay', onReady);
        start();
      };
      video.addEventListener('canplay', onReady, { once: true });
    }
  }

  function playPrefixPhase(token, resetToZero = true) {
    if (token !== cycleToken || document.hidden || !isInView) return;
    clearTimers();
    setPhase('prefix');
    corrDone = false;
    if (resetToZero) {
      setBarProgress('corrective', 0);
      setBarProgress('prefix', 0);
    }
    if (bridgeEl) bridgeEl.classList.remove('is-handoff');
    if (slots.corrective) {
      slots.corrective.pause();
      if (resetToZero) {
        try { slots.corrective.currentTime = 0; } catch {}
      }
    }
    if (!userPaused) {
      playWhenReady(slots.prefix, token, 'prefix', resetToZero);
    }
  }

  function playRecoveryPhase(token, resetToZero = true) {
    if (token !== cycleToken || document.hidden || !isInView) return;
    clearTimers();
    setPhase('recovery');
    corrDone = false;
    if (resetToZero) {
      setBarProgress('prefix', 1);
      setBarProgress('corrective', 0);
    }
    if (slots.prefix) slots.prefix.pause();
    if (bridgeEl && resetToZero) {
      bridgeEl.classList.remove('is-handoff');
      void bridgeEl.offsetWidth;
      bridgeEl.classList.add('is-handoff');
      handoffTimer = setTimeout(() => bridgeEl.classList.remove('is-handoff'), 650);
    }
    if (slots.corrective) {
      if (!userPaused) {
        playWhenReady(slots.corrective, token, 'recovery', resetToZero);
      }
    } else {
      corrDone = true;
      onCycleComplete(token);
    }
  }

  function onCycleComplete(token) {
    if (token !== cycleToken || !corrDone || document.hidden || !isInView || userPaused) return;
    clearTimers();
    stopProgressLoop();
    setBarProgress('corrective', 1);
    if (autoAdvance && !reducedMotion.matches) {
      if (carouselStatusEl) {
        carouselStatusEl.classList.remove('is-advancing');
        void carouselStatusEl.offsetWidth;
        carouselStatusEl.classList.add('is-advancing');
      }
      restartTimer = setTimeout(() => advanceCarousel(token), 1200);
    } else {
      restartTimer = setTimeout(() => playPrefixPhase(token, true), 1200);
    }
  }

  function syncPlayback() {
    if (document.hidden || !isInView || userPaused) {
      clearTimers();
      stopProgressLoop();
      allVideos.forEach(v => v.pause());
      return;
    }
    if (yPhase === 'prefix') {
      if (slots.prefix?.ended) {
        playRecoveryPhase(cycleToken, true);
      } else if (slots.prefix && slots.prefix.readyState >= 2) {
        slots.prefix.play().then(() => startProgressLoop()).catch(() => {});
      } else {
        playWhenReady(slots.prefix, cycleToken, 'prefix', false);
      }
    } else if (!corrDone) {
      if (slots.corrective && slots.corrective.readyState >= 2) {
        slots.corrective.play().then(() => startProgressLoop()).catch(() => {});
      } else {
        playWhenReady(slots.corrective, cycleToken, 'recovery', false);
      }
    } else {
      onCycleComplete(cycleToken);
    }
  }

  function seekUnified(unifiedFraction) {
    const clamped = Math.max(0, Math.min(1, unifiedFraction));
    clearTimers();
    corrDone = false;
    if (clamped < 0.5) {
      const localFrac = clamped / 0.5;
      setPhase('prefix');
      if (slots.corrective) {
        slots.corrective.pause();
        try { slots.corrective.currentTime = 0; } catch {}
      }
      if (slots.prefix && Number.isFinite(slots.prefix.duration) && slots.prefix.duration > 0) {
        try { slots.prefix.currentTime = localFrac * slots.prefix.duration; } catch {}
      }
      setBarProgress('prefix', localFrac);
      if (!userPaused && !document.hidden && isInView && slots.prefix) {
        slots.prefix.play().then(() => startProgressLoop()).catch(() => {});
      }
    } else {
      const localFrac = (clamped - 0.5) / 0.5;
      setPhase('recovery');
      if (slots.prefix) slots.prefix.pause();
      if (slots.corrective && Number.isFinite(slots.corrective.duration) && slots.corrective.duration > 0) {
        try { slots.corrective.currentTime = localFrac * slots.corrective.duration; } catch {}
      }
      setBarProgress('corrective', localFrac);
      if (!userPaused && !document.hidden && isInView && slots.corrective) {
        slots.corrective.play().then(() => startProgressLoop()).catch(() => {});
      }
    }
  }

  if (scrubTrack) {
    const scrubFromPointer = e => {
      const rect = scrubTrack.getBoundingClientRect();
      if (!rect.width) return;
      seekUnified((e.clientX - rect.left) / rect.width);
    };
    let dragging = false;
    scrubTrack.addEventListener('pointerdown', e => {
      dragging = true;
      if (scrubTrack.setPointerCapture) {
        try { scrubTrack.setPointerCapture(e.pointerId); } catch {}
      }
      scrubFromPointer(e);
    });
    scrubTrack.addEventListener('pointermove', e => {
      if (dragging) scrubFromPointer(e);
    });
    scrubTrack.addEventListener('pointerup', e => {
      dragging = false;
      if (scrubTrack.releasePointerCapture) {
        try { scrubTrack.releasePointerCapture(e.pointerId); } catch {}
      }
    });
    scrubTrack.addEventListener('pointercancel', () => { dragging = false; });
    scrubTrack.addEventListener('keydown', e => {
      const cur = Number(scrubTrack.getAttribute('aria-valuenow') || 0) / 100;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        seekUnified(cur + 0.05);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        seekUnified(cur - 0.05);
      }
    });
  }

  function updateYBranch(transitionKind = null, direction = 1) {
    cycleToken += 1;
    const token = cycleToken;
    clearTimers();
    clearTimeout(enterAnimTimer);
    enterAnimTimer = 0;
    stopProgressLoop();
    setPhase('prefix');
    corrDone = false;
    setBarProgress('corrective', 0);
    setBarProgress('prefix', 0);
    if (bridgeEl) bridgeEl.classList.remove('is-handoff');

    const availablePlatforms = availablePlatformsForAxis(selectedAxis);
    if (!availablePlatforms.includes(selectedPlatform) && availablePlatforms.length) {
      selectedPlatform = availablePlatforms[0];
    }

    const key = `${selectedAxis}:${selectedPlatform}`;
    const info = YBRANCH_META[key] || { task: '', onsetTime: 0, branchTime: 0 };
    const capName = axisNames[selectedAxis];
    const platLabel = PLATFORM_LABELS[selectedPlatform] || selectedPlatform;

    platformButtons.forEach(btn => {
      const hasCase = availablePlatforms.includes(btn.dataset.platform);
      const isSelected = hasCase && btn.dataset.platform === selectedPlatform;
      btn.hidden = !hasCase;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('is-active', isSelected);
    });
    positionPlatformIndicator(Boolean(transitionKind));

    const commitSwap = () => {
      if (token !== cycleToken) return;
      if (demoCapLabel) demoCapLabel.textContent = capName;
      if (demoTaskLabel) demoTaskLabel.textContent = formatTaskTiming(info);
      if (demoCueEl) demoCueEl.textContent = info.cue || '';
      viewer.setAttribute('aria-label', `${capName} ${platLabel} Track 2 paired rollout`);
      updateCarouselMeta();

      const v = info.isReal ? '1' : '5';
      const urls = {
        prefix: info.prefixSrc || `static/videos/recovery/ax${selectedAxis}_${selectedPlatform}_prefix.mp4?v=${v}`,
        corrective: info.corrSrc || `static/videos/recovery/ax${selectedAxis}_${selectedPlatform}_corr.mp4?v=${v}`
      };
      Object.entries(urls).forEach(([role, src]) => {
        const video = slots[role];
        if (!video) return;
        expectedSrc[role] = src;
        video.pause();
        markVideoReady(video, role, src);
      });
      if (slots.prefix && slots.prefix.readyState >= 2) {
        playPrefixPhase(token, true);
      }
    };

    if (!transitionKind || reducedMotion.matches) {
      viewer.classList.remove('is-exiting', 'is-entering');
      commitSwap();
      return;
    }

    const dirSign = direction >= 0 ? 1 : -1;
    viewer.style.setProperty('--rrw-tx', transitionKind === 'platform' ? `${dirSign * 18}px` : '0px');
    viewer.style.setProperty('--rrw-ty', transitionKind === 'axis' ? `${dirSign * 14}px` : '0px');
    expectedSrc.prefix = '';
    expectedSrc.corrective = '';
    allVideos.forEach(v => v.pause());
    viewer.classList.remove('is-entering');
    viewer.classList.add('is-exiting');

    exitTimer = setTimeout(() => {
      if (token !== cycleToken) return;
      commitSwap();
      viewer.classList.remove('is-exiting');
      void viewer.offsetWidth;
      viewer.classList.add('is-entering');
      enterAnimTimer = setTimeout(() => {
        viewer.classList.remove('is-entering');
      }, 520);
    }, 145);
  }

  function selectAxis(axisIndex, transitionKind = null, direction = 1, forceClockwise = false) {
    selectedAxis = axisIndex;
    updateComparison(Boolean(transitionKind));
    rotateRadarSweep(axisIndex, forceClockwise);
    updateYBranch(transitionKind, direction);
  }

  // ---- Dual-Mode [Constellation | Matrix] Toggle & 7x7 Dark Cobalt Heatmap ----
  function renderHeatmap() {
    if (!heatmapPanel) return;
    const shortLabels = {
      reorient: 'Reor.',
      precise: 'Prec.',
      large: 'Range',
      displaced: 'Disp.',
      reasoning: 'Reas.',
      bimanual: 'Bim.',
      timely: 'Time.'
    };
    const cols = [
      { key: 'overall', label: 'All', fullLabel: 'All common cases (n=750)', n: 750, axisIndex: null },
      ...CAPS.map((c, idx) => ({
        key: c.key,
        label: shortLabels[c.key] || c.shortLabel,
        fullLabel: `${c.label} (n=${c.n})`,
        n: c.n,
        axisIndex: idx
      }))
    ];
    const colMax = Object.fromEntries(
      cols.map(c => [c.key, Math.max(...METHODS.map(m => Number(m[c.key] ?? 0)))])
    );

    const wrap = document.createElement('div');
    wrap.className = 'rrw-heatmap-wrap';

    const table = document.createElement('table');
    table.className = 'rrw-heatmap-table';
    table.setAttribute('aria-label', '7 by 7 method versus capability Stage SR heatmap across 750 common cases');

    const colgroup = document.createElement('colgroup');
    const cMethod = document.createElement('col');
    cMethod.className = 'hm-col-method';
    colgroup.append(cMethod);
    cols.forEach(() => {
      const cVal = document.createElement('col');
      cVal.className = 'hm-col-val';
      colgroup.append(cVal);
    });

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const thMethod = document.createElement('th');
    thMethod.scope = 'col';
    thMethod.textContent = 'Method';
    headRow.append(thMethod);

    cols.forEach(col => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.title = col.fullLabel;
      if (col.axisIndex === selectedAxis) th.classList.add('is-active-col');
      if (col.axisIndex !== null) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hm-col-btn';
        btn.dataset.hmAxis = String(col.axisIndex);
        btn.title = col.fullLabel;
        btn.innerHTML = `${col.label}<span>(${col.n})</span>`;
        btn.addEventListener('click', () => {
          const n = axisNames.length;
          const diff = (col.axisIndex - selectedAxis + n) % n;
          selectAxis(col.axisIndex, 'axis', diff <= n / 2 ? 1 : -1, false);
        });
        th.append(btn);
      } else {
        th.innerHTML = `All<span>(750)</span>`;
      }
      headRow.append(th);
    });
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    METHODS.forEach(m => {
      const tr = document.createElement('tr');
      if (m.id === 'baseline') tr.classList.add('is-baseline-row');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = m.name;
      tr.append(th);

      cols.forEach(col => {
        const val = Number(m[col.key] ?? 0);
        const td = document.createElement('td');
        const intensity = Math.min(1, val / 36.5);
        const alpha = (0.12 + intensity * 0.72).toFixed(3);
        td.style.backgroundColor = val === 0 ? 'rgba(255, 255, 255, 0.03)' : `rgba(45, 110, 255, ${alpha})`;
        if (val === 0) td.classList.add('is-zero-cell');
        if (val === colMax[col.key] && val > 0) td.classList.add('is-col-best');
        if (col.axisIndex === selectedAxis) td.classList.add('is-active-col');
        td.textContent = val.toFixed(1);
        if (m.id === 'astra' && col.key === 'timely') {
          td.title = 'Astra Timely: 0.0% physical clock (8/21 = 38.1% paused physics)';
          td.classList.add('is-timely-zero');
        } else if (m.id === 'failsafe' && col.key === 'timely') {
          td.title = 'FailSafe Timely: 4.8% (denominator includes 8 technical holds)';
        }
        if (col.axisIndex !== null) {
          td.style.cursor = 'pointer';
          td.addEventListener('click', () => {
            const n = axisNames.length;
            const diff = (col.axisIndex - selectedAxis + n) % n;
            selectAxis(col.axisIndex, 'axis', diff <= n / 2 ? 1 : -1, false);
          });
        }
        tr.append(td);
      });
      tbody.append(tr);
    });

    table.append(colgroup, thead, tbody);
    wrap.append(table);

    const note = document.createElement('p');
    note.className = 'rrw-heatmap-note';
    note.textContent = 'Astra timely intervention: 0/21 (0.0%) under physical clock vs. 8/21 (38.1%) when physics pauses during reasoning. FailSafe timely denominator includes 8 technical holds. Click any capability column to sync the rollout stage.';

    heatmapPanel.replaceChildren(wrap, note);
  }

  function setupViewToggle() {
    let toggleBtns = [...chartMount.querySelectorAll('[data-rrw-view]')];
    if (!toggleBtns.length) {
      const heading = chartMount.querySelector('.rrw-panel-heading');
      const bar = document.createElement('div');
      bar.className = 'rrw-view-toggle';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'Capability chart view mode');
      bar.innerHTML = `
        <button type="button" data-rrw-view="radar" aria-pressed="true">Constellation</button>
        <button type="button" data-rrw-view="heatmap" aria-pressed="false">Matrix</button>
      `;
      if (heading) heading.append(bar);
      else chartMount.prepend(bar);
      toggleBtns = [...bar.querySelectorAll('[data-rrw-view]')];
    } else {
      toggleBtns.forEach(btn => {
        const v = btn.dataset.rrwView;
        if (v === 'radar') btn.textContent = 'Constellation';
        else if (v === 'heatmap' || v === 'matrix') btn.textContent = 'Matrix';
      });
    }

    const applyView = view => {
      const normalized = view === 'matrix' || view === 'heatmap' ? 'heatmap' : 'radar';
      activeView = normalized;
      toggleBtns.forEach(b => {
        const target = b.dataset.rrwView === 'matrix' ? 'heatmap' : b.dataset.rrwView;
        const isCurrent = target === normalized;
        b.setAttribute('aria-pressed', String(isCurrent));
        b.classList.toggle('is-active', isCurrent);
      });
      if (methodsBar) methodsBar.hidden = normalized !== 'radar';
      if (radarBox) radarBox.hidden = normalized !== 'radar';
      if (heatmapPanel) {
        heatmapPanel.hidden = normalized !== 'heatmap';
        if (normalized === 'heatmap') renderHeatmap();
      }
      if (normalized === 'radar') drawRadar();
    };

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => applyView(btn.dataset.rrwView));
    });

    applyView('radar');
  }

  function renderSummaryStrip() {
    if (!summaryStrip) return;
    summaryStrip.innerHTML = `
      <div class="rrw-summary-inner" data-rrw-summary-ready>
        <div class="rrw-summary-metrics">
          <span class="rrw-sum-item"><strong>${FUNNEL.repaired || 248} / ${FUNNEL.totalCases || 750}</strong> stage repairs <span class="rrw-metric-num">(${FUNNEL.repairedPct || 33.1}%)</span></span>
          <span class="rrw-summary-sep" aria-hidden="true">·</span>
          <span class="rrw-sum-item"><strong>${FUNNEL.totalCompletions || 128} / ${FUNNEL.totalCases || 750}</strong> full task completions <span class="rrw-metric-num">(${FUNNEL.totalCompletionsPctOfTotal || 17.1}%)</span></span>
          <span class="rrw-summary-sep" aria-hidden="true">·</span>
          <span class="rrw-sum-item">Sim-to-real capability alignment <strong>ρ = ${REAL_META.capabilityRho || 0.775}</strong></span>
        </div>
        <div class="rrw-summary-links">
          <a class="rrw-sum-link" href="#leaderboard">Full leaderboard ↓</a>
          <a class="rrw-sum-link" href="#real-robot">Real-robot validation ↓</a>
        </div>
      </div>
    `;
  }

  if (slots.prefix) {
    slots.prefix.addEventListener('loadeddata', () => {
      if (slots.prefix.getAttribute('src') !== expectedSrc.prefix) return;
      if (!slots.prefix.paused && slots.prefix.currentTime > 0.05) return;
      if (yPhase === 'prefix' && !document.hidden && isInView && !userPaused) {
        playPrefixPhase(cycleToken, true);
      }
    });
    slots.prefix.addEventListener('ended', () => {
      if (slots.prefix.getAttribute('src') !== expectedSrc.prefix || yPhase !== 'prefix') return;
      const token = cycleToken;
      stopProgressLoop();
      setBarProgress('prefix', 1);
      clearTimeout(prefixHoldTimer);
      prefixHoldTimer = setTimeout(() => playRecoveryPhase(token, true), 350);
    });
    slots.prefix.addEventListener('error', () => {
      if (slots.prefix.getAttribute('src') !== expectedSrc.prefix) return;
      if (!slots.prefix.error || slots.prefix.error.code === 1) return;
      if (yPhase !== 'prefix') return;
      const token = cycleToken;
      clearTimeout(errorTimer);
      errorTimer = setTimeout(() => playRecoveryPhase(token, true), 1000);
    });
  }

  if (slots.corrective) {
    slots.corrective.addEventListener('ended', () => {
      if (slots.corrective.getAttribute('src') !== expectedSrc.corrective || yPhase !== 'recovery') return;
      corrDone = true;
      onCycleComplete(cycleToken);
    });
    slots.corrective.addEventListener('error', () => {
      if (slots.corrective.getAttribute('src') !== expectedSrc.corrective) return;
      if (!slots.corrective.error || slots.corrective.error.code === 1) return;
      if (yPhase !== 'recovery') return;
      const token = cycleToken;
      clearTimeout(errorTimer);
      errorTimer = setTimeout(() => {
        if (token !== cycleToken) return;
        corrDone = true;
        onCycleComplete(token);
      }, 1000);
    });
  }

  platformButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (selectedPlatform === btn.dataset.platform) return;
      const visible = availablePlatformsForAxis(selectedAxis);
      const prevIdx = visible.indexOf(selectedPlatform);
      const nextIdx = visible.indexOf(btn.dataset.platform);
      const dir = prevIdx < 0 || nextIdx >= prevIdx ? 1 : -1;
      selectedPlatform = btn.dataset.platform;
      updateYBranch('platform', dir);
    });
  });

  if (autoplayToggle) {
    autoplayToggle.addEventListener('click', () => {
      autoAdvance = !autoAdvance;
      updateCarouselMeta();
      if (autoAdvance && corrDone && isInView && !document.hidden && !userPaused) {
        onCycleComplete(cycleToken);
      }
    });
  }

  if (playToggle) {
    playToggle.addEventListener('click', () => {
      userPaused = !userPaused;
      updatePlayToggleUI();
      if (userPaused) {
        clearTimers();
        stopProgressLoop();
        allVideos.forEach(v => v.pause());
      } else {
        if (corrDone) {
          playPrefixPhase(cycleToken, true);
        } else {
          syncPlayback();
        }
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      const nextVisible = entries.some(entry => entry.isIntersecting);
      if (nextVisible === isInView) return;
      isInView = nextVisible;
      syncPlayback();
    }, { threshold: 0.15 });
    obs.observe(root);
  }

  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) autoAdvance = false;
    updateCarouselMeta();
    positionPlatformIndicator(false);
  });
  addEventListener('resize', () => {
    drawRadar();
    positionPlatformIndicator(false);
  });

  if (rolloutHint) {
    rolloutHint.textContent = 'Auto-cycling paired Track 2 rollouts across platforms and capabilities · click any axis, platform, or scrubber position to inspect';
  }

  function drawRadar() {
    if (activeView !== 'radar') return;
    const { width, height } = radar.getBoundingClientRect();
    if (!width || !height) return;
    radar.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const centerX = width / 2;
    const centerY = height / 2 + 4;
    const radius = Math.min(132, width * 0.26, height * 0.33);
    const point = (axis, fraction) => [
      centerX + Math.cos(angles[axis]) * radius * fraction,
      centerY + Math.sin(angles[axis]) * radius * fraction
    ];
    const rings = [10, 20, 30, 40].map(value => {
      const corners = angles.map((_, axis) => point(axis, value / MAX_VALUE).join(',')).join(' ');
      const outerClass = value === 40 ? ' is-outer' : '';
      return `<polygon class="rrw-gridline${outerClass}" points="${corners}"></polygon>`;
    });
    const spokes = angles.map((_, axis) => {
      const [x, y] = point(axis, 1);
      const activeClass = axis === selectedAxis ? ' rrw-spoke-active' : '';
      return `<line class="rrw-spoke${activeClass}" x1="${centerX}" y1="${centerY}" x2="${x}" y2="${y}"></line>`;
    });
    const series = profiles.filter(isVisible).map(profile => {
      const points = profile.values.map((value, axis) => point(axis, Math.min(1, value / MAX_VALUE)));
      const ptsAttr = points.map(pair => pair.join(',')).join(' ');
      const markers = points.map(([x, y], axis) => {
        const isSel = axis === selectedAxis;
        const size = isSel ? 4.4 : 2.9;
        const halo = isSel ? `<circle class="rrw-point-halo" cx="${x}" cy="${y}" r="${size + 3.6}"></circle>` : '';
        if (profile.marker === 'square') {
          return isSel
            ? `${halo}<rect class="rrw-point" x="${x - 3.2}" y="${y - 3.2}" width="6.4" height="6.4"></rect>`
            : '';
        }
        return profile.marker === 'circle'
          ? `${halo}<circle class="rrw-point" cx="${x}" cy="${y}" r="${size}"></circle>`
          : `${halo}<path class="rrw-point" d="M${x},${y - size - 0.5} L${x + size + 0.5},${y} ${x},${y + size + 0.5} ${x - size - 0.5},${y} Z"></path>`;
      });
      const glow = profile.id === 'baseline'
        ? ''
        : `<polygon class="rrw-profile-glow" points="${ptsAttr}"></polygon>`;
      return `<g class="${profile.style}">${glow}<polygon class="rrw-profile" points="${ptsAttr}"></polygon>${markers.join('')}</g>`;
    });
    const ticks = [10, 20, 30, 40].map(value => {
      const [x, y] = point(0, value / MAX_VALUE);
      return `<text class="rrw-tick" x="${x + 7}" y="${y + 4}">${value}%</text>`;
    });
    if (sweepGroup) {
      sweepGroup.setAttribute('transform', `translate(${centerX} ${centerY})`);
      if (!sweepArm || Math.abs(radius - lastSweepRadius) > 0.5) {
        lastSweepRadius = radius;
        const halfRad = (14 * Math.PI) / 180;
        const x1 = (Math.sin(-halfRad) * radius).toFixed(2);
        const y1 = (-Math.cos(-halfRad) * radius).toFixed(2);
        const x2 = (Math.sin(halfRad) * radius).toFixed(2);
        const y2 = (-Math.cos(halfRad) * radius).toFixed(2);
        const rStr = radius.toFixed(2);
        sweepGroup.innerHTML =
          `<g class="rrw-sweep-arm">` +
            `<path class="rrw-sweep-sector" d="M0,0 L${x1},${y1} A${rStr},${rStr} 0 0,1 ${x2},${y2} Z"></path>` +
            `<line class="rrw-sweep-spoke" x1="0" y1="0" x2="0" y2="-${rStr}"></line>` +
            `<circle class="rrw-sweep-tip" cx="0" cy="-${rStr}" r="3.4"></circle>` +
          `</g>`;
        sweepArm = sweepGroup.querySelector('.rrw-sweep-arm');
        if (sweepArm) sweepArm.style.transform = `rotate(${sweepDeg}deg)`;
      }
    }
    geometry.innerHTML = [...rings, ...spokes, ...series, ...ticks].join('');

    const horizontal = [0.5, 0.86, 0.89, 0.73, 0.27, 0.11, 0.14];
    const vertical = [
      centerY - radius - 26, point(1, 1)[1] - 12, point(2, 1)[1] + 10,
      centerY + radius + 20, centerY + radius + 20, point(5, 1)[1] + 10, point(6, 1)[1] - 12
    ];
    axisButtons.forEach((button, axis) => {
      const bounds = button.getBoundingClientRect();
      const halfWidth = bounds.width / 2 + 2;
      const halfHeight = bounds.height / 2;
      button.style.left = `${Math.max(halfWidth, Math.min(width - halfWidth, width * horizontal[axis]))}px`;
      button.style.top = `${Math.max(halfHeight, Math.min(height - halfHeight, vertical[axis]))}px`;
    });
  }

  function updateComparison(animateValues = false) {
    if (selectedAxisName) selectedAxisName.textContent = axisNames[selectedAxis];
    if (axisCountEl) axisCountEl.textContent = `(n = ${axisParentCounts[selectedAxis]} cases)`;
    if (axisNoteEl) {
      axisNoteEl.hidden = selectedAxis !== 6;
      if (selectedAxis === 6) {
        axisNoteEl.textContent = 'Timely intervention — Astra: 0.0% under physical clock (8/21 = 38.1% when physics pauses during reasoning) vs. Recovery-SFT 14.3%. FailSafe denominator includes 8 technical holds.';
      }
    }
    if (animateValues && valuesEl && !reducedMotion.matches) {
      clearTimeout(valuesAnimTimer);
      valuesEl.classList.remove('is-axis-tick');
      void valuesEl.offsetWidth;
      valuesEl.classList.add('is-axis-tick');
      valuesAnimTimer = setTimeout(() => valuesEl.classList.remove('is-axis-tick'), 280);
    }
    methodButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(visibleOverlays.has(button.dataset.method)));
    });
    profiles.forEach(profile => {
      if (!profile.readout) return;
      profile.readout.hidden = !isVisible(profile);
      const b = profile.readout.querySelector('b');
      if (b) b.textContent = `${profile.values[selectedAxis].toFixed(1)}%`;
    });
    axisButtons.forEach((button, axis) => button.setAttribute('aria-pressed', String(axis === selectedAxis)));
    drawRadar();
    if (activeView === 'heatmap') renderHeatmap();
  }

  axisButtons.forEach(button => {
    button.addEventListener('click', () => {
      const nextIdx = Number(button.dataset.axis);
      if (nextIdx === selectedAxis) return;
      const n = axisNames.length;
      const diff = (nextIdx - selectedAxis + n) % n;
      const dir = diff <= n / 2 ? 1 : -1;
      selectAxis(nextIdx, 'axis', dir, false);
    });
  });

  methodButtons.forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.method;
    if (visibleOverlays.has(id)) visibleOverlays.delete(id);
    else visibleOverlays.add(id);
    updateComparison();
  }));

  setupViewToggle();
  renderSummaryStrip();
  selectAxis(0);

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      drawRadar();
      positionPlatformIndicator(false);
    }).observe(radar);
  }
  document.fonts.ready.then(() => {
    drawRadar();
    positionPlatformIndicator(false);
  });
})();
