// Recovery capability comparison (Fig. 5a/5b) and Track 2 two-stream rollout carousel.
(() => {
    const root = document.getElementById('recovery');
    if (!root) return;
    const radar = root.querySelector('.rrw-svg');
    const sweepGroup = root.querySelector('.rrw-sweep');
    const geometry = root.querySelector('.rrw-geometry');
    const valuesEl = root.querySelector('.rrw-values');
    const axisButtons = [...root.querySelectorAll('[data-axis]')];
    const methodButtons = [...root.querySelectorAll('[data-method]')];
    const selectedAxisName = root.querySelector('[data-selected-axis]');
    const axisCountEl = root.querySelector('[data-axis-count]');
    const axisNoteEl = root.querySelector('[data-axis-note]');
    const axisNames = axisButtons.map(button =>
      [...button.childNodes].map(node => node.textContent).filter(Boolean).join(' ')
    );
    const axisParentCounts = [457, 128, 207, 157, 118, 61, 21];
    const angles = axisNames.map((_, axis) => axis * 2 * Math.PI / axisNames.length - Math.PI / 2);
    const MAX_VALUE = 40;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

    // Stage SR (%) across 750 common cases (500 clean + 250 background-randomized).
    const profiles = [
      { id: 'baseline',   style: 'rrw-baseline',          marker: 'square',  values: [15.3, 9.4, 8.2, 19.7, 7.6, 8.2, 0.0] },
      { id: 'astra',      style: 'rrw-method-astra',      marker: 'circle',  values: [36.5, 25.8, 24.6, 25.5, 28.0, 14.8, 0.0] },
      { id: 'failsafe',   style: 'rrw-method-failsafe',   marker: 'diamond', values: [17.9, 11.7, 9.7, 19.1, 8.5, 9.8, 4.8] },
      { id: 'sft',        style: 'rrw-method-sft',        marker: 'circle',  values: [16.8, 11.7, 15.9, 12.1, 9.3, 8.2, 14.3] },
      { id: 'retract',    style: 'rrw-method-retract',    marker: 'diamond', values: [13.6, 7.0, 10.1, 16.6, 13.6, 1.6, 0.0] },
      { id: 'agentchord', style: 'rrw-method-agentchord', marker: 'circle',  values: [10.5, 3.1, 14.0, 3.2, 6.8, 3.3, 0.0] },
      { id: 'phoenix',    style: 'rrw-method-phoenix',    marker: 'diamond', values: [3.1, 2.3, 3.9, 1.9, 3.4, 4.9, 0.0] }
    ].map(profile => ({ ...profile, readout: root.querySelector(`[data-value="${profile.id}"]`) }));

    const visibleOverlays = new Set(
      methodButtons.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.dataset.method)
    );
    const isVisible = profile => profile.id === 'baseline' || visibleOverlays.has(profile.id);
    let selectedAxis = 0;

    // Exact failure_frame-sliced Track 2 two-stream rollouts (0 -> t*, t* -> *).
    const YBRANCH_META = {
      '0:maniskill': { task: 'LiftPegUpright', tStar: 1.5, cue: 'Peg lies flat at t* → regrasps and stands peg upright' },
      '0:robotwin':  { task: 'place shoe', tStar: 51.5, cue: 'Shoe lands sideways off mat → reorients flat onto blue pad' },
      '0:robolab':   { task: 'RedDishesInBin', tStar: 43.9, cue: 'Red dishes misaligned outside bin → reorients both into bin' },
      '0:real':      { task: 'Move plate with puff', tStar: 26.3, speed: '5× / 20×', isReal: true, cue: 'Plate tips off-axis → re-levels plate and moves it to white zone' },
      '1:maniskill': { task: 'PegInsertionSide', tStar: 16.0, cue: 'Peg misses box opening → fine-aligns and inserts peg into slot' },
      '1:robotwin':  { task: 'hanging mug', tStar: 75.6, cue: 'Mug misses rack hook → aligns handle precisely onto stand hook' },
      '1:robolab':   { task: 'FoodPacking1Cans', tStar: 22.8, cue: 'Can placement misses crate → aligns and places can inside crate' },
      '1:real':      { task: 'Press matching-color button', tStar: 16.8, speed: '3.5× / 20×', isReal: true, cue: 'Press falls short of trigger depth → adjusts stroke to click button' },
      '2:maniskill': { task: 'PushCube', tStar: 4.8, cue: 'Cube stalls short of target → sweeps across table onto bullseye' },
      '2:robotwin':  { task: 'open laptop', tStar: 85.8, cue: 'Gripper loses lid edge → swings through full arc to open laptop' },
      '2:robolab':   { task: 'ClampInRightBin', tStar: 15.3, cue: 'Arm stalls mid-reach → crosses table to drop clamp into bin' },
      '2:real':      { task: 'Stack red cup on blue cup', tStar: 16.7, speed: '3.5× / 20×', isReal: true, cue: 'Red cup drops short of stack → lifts and stacks onto blue cup' },
      '3:maniskill': { task: 'PokeCube', tStar: 1.6, cue: 'Block shifts off pose → adapts push trajectory to disturbed cube' },
      '3:robotwin':  { task: 'place bread basket', tStar: 66.1, cue: 'Loaf slips crooked on rim → recovers disturbed bread into basket' },
      '3:robolab':   { task: 'MustardInRightBin', tStar: 9.7, cue: 'Mustard bottle knocked aside → regrasps disturbed bottle into bin' },
      '3:real':      { task: 'Stack red cup on blue cup', tStar: 28.3, speed: '5× / 80×', isReal: true, cue: 'Red cup topples over → recovers toppled cup upright onto blue cup' },
      '4:maniskill': { task: 'PullCubeTool', tStar: 8.0, cue: 'Hook approaches wrong side → swings L-tool behind cube to pull it' },
      '4:robotwin':  { task: 'stack blocks three', tStar: 59.2, cue: 'Places blue block first → clears it and stacks red–green–blue' },
      '4:robolab':   { task: 'ClampInRightBin', tStar: 8.3, cue: 'Grabs wrong tool (red drill) → releases and places black spring clamp' },
      '4:real':      { task: 'Move plate with puff', tStar: 24.7, speed: '5× / 100×', isReal: true, cue: 'Puff falls off plate → places puff back on plate before moving to zone' },
      '5:robotwin':  { task: 'lift pot', tStar: 27.0, cue: 'Dual arms slip on pot handles → re-syncs both grippers to lift pot' },
      '6:robotwin':  { task: 'handover block', tStar: 22.9, cue: 'Tall red block tips over → catches and hands over onto blue pad' }
    };

    const PLATFORM_LABELS = {
      maniskill: 'ManiSkill',
      robotwin: 'RoboTwin',
      robolab: 'RoboLab',
      real: 'Real Franka'
    };

    let selectedPlatform = 'maniskill';
    let autoAdvance = !reducedMotion.matches;
    let isInView = true;

    const viewer = root.querySelector('#rrw-rollout-preview');
    const platformBar = viewer.querySelector('.rrw-platforms');
    const platIndicator = viewer.querySelector('.rrw-plat-indicator');
    const platformButtons = [...viewer.querySelectorAll('[data-platform]')];
    const autoplayToggle = viewer.querySelector('[data-autoplay-toggle]');
    const demoCapLabel = viewer.querySelector('[data-demo-cap]');
    const demoTaskLabel = viewer.querySelector('[data-demo-task]');
    const demoCueEl = viewer.querySelector('[data-demo-cue]');
    const bridgeEl = viewer.querySelector('.rrw-t2-bridge');
    const carouselStatusEl = viewer.querySelector('[data-carousel-status]');
    const realNoteEl = viewer.querySelector('[data-real-note]');
    const rolloutHint = root.querySelector('.rrw-rollout-hint');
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
      if (!bar) return;
      const clamped = Math.max(0, Math.min(1, fraction));
      bar.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }

    function tickProgress() {
      progressFrame = 0;
      if (document.hidden || !isInView) return;
      const activeVideo = yPhase === 'prefix' ? slots.prefix : slots.corrective;
      const activeRole = yPhase === 'prefix' ? 'prefix' : 'corrective';
      if (activeVideo && activeVideo.duration > 0) {
        setBarProgress(activeRole, activeVideo.currentTime / activeVideo.duration);
      }
      if (activeVideo && !activeVideo.paused && !activeVideo.ended) {
        progressFrame = requestAnimationFrame(tickProgress);
      }
    }

    function startProgressLoop() {
      stopProgressLoop();
      if (!document.hidden && isInView) {
        progressFrame = requestAnimationFrame(tickProgress);
      }
    }

    function setPhase(phase) {
      yPhase = phase;
      viewer.dataset.phase = phase;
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

    function updateCarouselMeta() {
      const available = availablePlatformsForAxis(selectedAxis);
      const idx = Math.max(0, available.indexOf(selectedPlatform));
      const key = `${selectedAxis}:${selectedPlatform}`;
      const info = YBRANCH_META[key] || {};

      if (realNoteEl) {
        realNoteEl.hidden = !info.isReal;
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
        autoplayToggle.setAttribute('aria-label', autoAdvance ? 'Pause auto-advance' : 'Resume auto-advance');
        autoplayToggle.textContent = autoAdvance ? 'Auto' : 'Paused';
      }
    }

    function advanceCarousel(token) {
      if (token !== cycleToken || document.hidden || !isInView || !autoAdvance || reducedMotion.matches) {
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

    function playWhenReady(video, token, expectedPhase) {
      if (!video || token !== cycleToken || yPhase !== expectedPhase || document.hidden || !isInView) return;
      const start = () => {
        if (token !== cycleToken || yPhase !== expectedPhase || document.hidden || !isInView) return;
        try { video.currentTime = 0; } catch {}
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

    function playPrefixPhase(token) {
      if (token !== cycleToken || document.hidden || !isInView) return;
      clearTimers();
      setPhase('prefix');
      corrDone = false;
      setBarProgress('prefix', 0);
      setBarProgress('corrective', 0);
      if (bridgeEl) bridgeEl.classList.remove('is-handoff');
      if (slots.corrective) {
        slots.corrective.pause();
        try { slots.corrective.currentTime = 0; } catch {}
      }
      playWhenReady(slots.prefix, token, 'prefix');
    }

    function playRecoveryPhase(token) {
      if (token !== cycleToken || document.hidden || !isInView) return;
      clearTimers();
      setPhase('recovery');
      corrDone = false;
      setBarProgress('prefix', 1);
      setBarProgress('corrective', 0);
      if (slots.prefix) slots.prefix.pause();
      if (bridgeEl) {
        bridgeEl.classList.remove('is-handoff');
        void bridgeEl.offsetWidth;
        bridgeEl.classList.add('is-handoff');
        handoffTimer = setTimeout(() => bridgeEl.classList.remove('is-handoff'), 650);
      }
      if (slots.corrective) {
        playWhenReady(slots.corrective, token, 'recovery');
      } else {
        corrDone = true;
        onCycleComplete(token);
      }
    }

    function onCycleComplete(token) {
      if (token !== cycleToken || !corrDone || document.hidden || !isInView) return;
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
        restartTimer = setTimeout(() => playPrefixPhase(token), 1200);
      }
    }

    function syncPlayback() {
      if (document.hidden || !isInView) {
        clearTimers();
        stopProgressLoop();
        allVideos.forEach(v => v.pause());
        return;
      }
      if (yPhase === 'prefix') {
        if (slots.prefix?.ended) {
          playRecoveryPhase(cycleToken);
        } else if (slots.prefix && slots.prefix.readyState >= 2) {
          slots.prefix.play().then(() => startProgressLoop()).catch(() => {});
        } else {
          playWhenReady(slots.prefix, cycleToken, 'prefix');
        }
      } else if (!corrDone) {
        if (slots.corrective && slots.corrective.readyState >= 2) {
          slots.corrective.play().then(() => startProgressLoop()).catch(() => {});
        } else {
          playWhenReady(slots.corrective, cycleToken, 'recovery');
        }
      } else {
        onCycleComplete(cycleToken);
      }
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
      setBarProgress('prefix', 0);
      setBarProgress('corrective', 0);
      if (bridgeEl) bridgeEl.classList.remove('is-handoff');

      const availablePlatforms = availablePlatformsForAxis(selectedAxis);
      if (!availablePlatforms.includes(selectedPlatform) && availablePlatforms.length) {
        selectedPlatform = availablePlatforms[0];
      }

      const key = `${selectedAxis}:${selectedPlatform}`;
      const info = YBRANCH_META[key] || { task: '', tStar: 0 };
      const capName = axisNames[selectedAxis];
      const platLabel = PLATFORM_LABELS[selectedPlatform] || selectedPlatform;

      platformButtons.forEach(btn => {
        const hasCase = availablePlatforms.includes(btn.dataset.platform);
        btn.hidden = !hasCase;
        btn.setAttribute('aria-pressed', String(hasCase && btn.dataset.platform === selectedPlatform));
      });
      positionPlatformIndicator(Boolean(transitionKind));

      const commitSwap = () => {
        if (token !== cycleToken) return;
        if (demoCapLabel) demoCapLabel.textContent = capName;
        if (demoTaskLabel) {
          demoTaskLabel.textContent = info.speed
            ? `${info.task} · t* = ${info.tStar.toFixed(1)} s · ${info.speed}`
            : `${info.task} · t* = ${info.tStar.toFixed(1)} s`;
        }
        if (demoCueEl) demoCueEl.textContent = info.cue || '';
        viewer.setAttribute('aria-label', `${capName} ${platLabel} Track 2 paired rollout`);
        updateCarouselMeta();

        const v = info.isReal ? '1' : '5';
        const urls = {
          prefix: `static/videos/recovery/ax${selectedAxis}_${selectedPlatform}_prefix.mp4?v=${v}`,
          corrective: `static/videos/recovery/ax${selectedAxis}_${selectedPlatform}_corr.mp4?v=${v}`
        };
        Object.entries(urls).forEach(([role, src]) => {
          const video = slots[role];
          if (!video) return;
          expectedSrc[role] = src;
          video.pause();
          markVideoReady(video, role, src);
        });
        if (slots.prefix && slots.prefix.readyState >= 2) {
          playPrefixPhase(token);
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

    if (slots.prefix) {
      slots.prefix.addEventListener('loadeddata', () => {
        if (slots.prefix.getAttribute('src') !== expectedSrc.prefix) return;
        if (!slots.prefix.paused && slots.prefix.currentTime > 0.05) return;
        if (yPhase === 'prefix' && !document.hidden && isInView) {
          playPrefixPhase(cycleToken);
        }
      });
      slots.prefix.addEventListener('ended', () => {
        if (slots.prefix.getAttribute('src') !== expectedSrc.prefix || yPhase !== 'prefix') return;
        const token = cycleToken;
        stopProgressLoop();
        setBarProgress('prefix', 1);
        clearTimeout(prefixHoldTimer);
        prefixHoldTimer = setTimeout(() => playRecoveryPhase(token), 350);
      });
      slots.prefix.addEventListener('error', () => {
        if (slots.prefix.getAttribute('src') !== expectedSrc.prefix) return;
        if (!slots.prefix.error || slots.prefix.error.code === 1) return;
        if (yPhase !== 'prefix') return;
        const token = cycleToken;
        clearTimeout(errorTimer);
        errorTimer = setTimeout(() => playRecoveryPhase(token), 1000);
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
        if (autoAdvance && corrDone && isInView && !document.hidden) {
          onCycleComplete(cycleToken);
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
      rolloutHint.textContent = 'Auto-cycling paired Track 2 rollouts across platforms and capabilities · click any axis or platform to inspect';
    }

    function drawRadar() {
      const { width, height } = radar.getBoundingClientRect();
      if (!width || !height) return;
      radar.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const centerX = width / 2;
      const centerY = height / 2 + 4;
      const radius = Math.min(132, width * .26, height * .33);
      const point = (axis, fraction) => [
        centerX + Math.cos(angles[axis]) * radius * fraction,
        centerY + Math.sin(angles[axis]) * radius * fraction
      ];
      const rings = [10, 20, 30, 40].map(value => {
        const corners = angles.map((_, axis) => point(axis, value / MAX_VALUE).join(',')).join(' ');
        return `<polygon class="rrw-gridline" points="${corners}"></polygon>`;
      });
      const spokes = angles.map((_, axis) => {
        const [x, y] = point(axis, 1);
        const activeClass = axis === selectedAxis ? ' rrw-spoke-active' : '';
        return `<line class="rrw-spoke${activeClass}" x1="${centerX}" y1="${centerY}" x2="${x}" y2="${y}"></line>`;
      });
      const series = profiles.filter(isVisible).map(profile => {
        const points = profile.values.map((value, axis) => point(axis, Math.min(1, value / MAX_VALUE)));
        const markers = points.map(([x, y], axis) => {
          const size = axis === selectedAxis ? 5 : 3.5;
          if (profile.marker === 'square') {
            return axis === selectedAxis
              ? `<rect class="rrw-point" x="${x - 3.5}" y="${y - 3.5}" width="7" height="7"></rect>`
              : '';
          }
          return profile.marker === 'circle'
            ? `<circle class="rrw-point" cx="${x}" cy="${y}" r="${size}"></circle>`
            : `<path class="rrw-point" d="M${x},${y - size} L${x + size},${y} ${x},${y + size} ${x - size},${y} Z"></path>`;
        });
        return `<g class="${profile.style}"><polygon class="rrw-profile" points="${points.map(pair => pair.join(',')).join(' ')}"></polygon>${markers.join('')}</g>`;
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
              `<circle class="rrw-sweep-tip" cx="0" cy="-${rStr}" r="3.2"></circle>` +
            `</g>`;
          sweepArm = sweepGroup.querySelector('.rrw-sweep-arm');
          if (sweepArm) sweepArm.style.transform = `rotate(${sweepDeg}deg)`;
        }
      }
      geometry.innerHTML = [...rings, ...spokes, ...series, ...ticks].join('');

      const horizontal = [.5, .86, .89, .73, .27, .11, .14];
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
      selectedAxisName.textContent = axisNames[selectedAxis];
      if (axisCountEl) axisCountEl.textContent = `(n = ${axisParentCounts[selectedAxis]} cases)`;
      if (axisNoteEl) axisNoteEl.hidden = selectedAxis !== 6;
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
        profile.readout.querySelector('b').textContent = `${profile.values[selectedAxis].toFixed(1)}%`;
      });
      axisButtons.forEach((button, axis) => button.setAttribute('aria-pressed', String(axis === selectedAxis)));
      drawRadar();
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

    selectAxis(0);
    new ResizeObserver(() => {
      drawRadar();
      positionPlatformIndicator(false);
    }).observe(radar);
    document.fonts.ready.then(() => {
      drawRadar();
      positionPlatformIndicator(false);
    });
  })();
