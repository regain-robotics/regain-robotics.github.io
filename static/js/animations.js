// Scroll-Clock Choreography, Click-to-Jump Stage Navigation & Offscreen Video Lifecycle
(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const subProgress = (p, start, end) => clamp((p - start) / Math.max(1e-5, end - start), 0, 1);

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function setPathDraw(pathEl, progress) {
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
    const len = pathEl.getTotalLength();
    if (!Number.isFinite(len) || len <= 0) return;
    const p = clamp(progress, 0, 1);
    pathEl.style.strokeDasharray = `${len} ${len}`;
    pathEl.style.strokeDashoffset = `${(len * (1 - p)).toFixed(2)}`;
    pathEl.style.opacity = p <= 0.002 ? '0' : '1';
  }

  function placeCursorOnPath(pathEl, cursorEl, progress) {
    if (!pathEl || !cursorEl || typeof pathEl.getTotalLength !== 'function') return;
    const len = pathEl.getTotalLength();
    if (!Number.isFinite(len) || len <= 0) return;
    const p = clamp(progress, 0, 1);
    const pt = pathEl.getPointAtLength(len * p);
    if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
    cursorEl.setAttribute('x', (pt.x - 3).toFixed(1));
    cursorEl.setAttribute('y', (pt.y - 3).toFixed(1));
    cursorEl.setAttribute('opacity', p > 0.01 && p < 0.995 ? '1' : '0');
  }

  function stickyTopOffset(viewportEl) {
    if (!viewportEl) return 88;
    const raw = parseFloat(getComputedStyle(viewportEl).top);
    return Number.isFinite(raw) ? raw : 88;
  }

  function scrollTrackProgress(trackEl, viewportEl) {
    const rect = trackEl.getBoundingClientRect();
    const viewH = (viewportEl && viewportEl.offsetHeight) || innerHeight;
    const topOffset = stickyTopOffset(viewportEl);
    const span = Math.max(1, trackEl.offsetHeight - viewH);
    return clamp((topOffset - rect.top) / span, 0, 1);
  }

  function jumpToTrackProgress(trackEl, viewportEl, targetP) {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const viewH = (viewportEl && viewportEl.offsetHeight) || innerHeight;
    const topOffset = stickyTopOffset(viewportEl);
    const span = Math.max(1, trackEl.offsetHeight - viewH);
    const docTop = scrollY + rect.top;
    const targetY = Math.max(0, docTop - topOffset + clamp(targetP, 0, 1) * span);
    scrollTo({
      top: targetY,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
  }

  function bindStepNavigation(stepEls, onSelect) {
    if (!stepEls.length) return;
    stepEls.forEach((stepEl, idx) => {
      if (stepEl.tagName !== 'BUTTON' && stepEl.tagName !== 'A') {
        if (!stepEl.hasAttribute('tabindex')) stepEl.setAttribute('tabindex', '0');
        if (!stepEl.hasAttribute('role')) stepEl.setAttribute('role', 'button');
      }
      stepEl.addEventListener('click', e => {
        e.preventDefault();
        onSelect(idx);
      });
      stepEl.addEventListener('keydown', e => {
        let nextIdx = -1;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          nextIdx = (idx + 1) % stepEls.length;
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          nextIdx = (idx - 1 + stepEls.length) % stepEls.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = stepEls.length - 1;
        } else if ((e.key === 'Enter' || e.key === ' ') && stepEl.tagName !== 'BUTTON') {
          e.preventDefault();
          onSelect(idx);
          return;
        }
        if (nextIdx >= 0) {
          e.preventDefault();
          stepEls[nextIdx].focus({ preventScroll: true });
          onSelect(nextIdx);
        }
      });
    });
  }

  // --- 1. Overview: Sticky 3-Act Evaluation Protocol Stage ---
  const protoTrack = document.getElementById('protocol-stage');
  let renderProtocol = () => {};

  if (protoTrack) {
    const viewport = protoTrack.querySelector('.proto-sticky-viewport');
    const spineFill = protoTrack.querySelector('.proto-spine-fill');
    const spineSteps = [...protoTrack.querySelectorAll('[data-proto-step], [data-spine-step]')];
    const actPairs = [...protoTrack.querySelectorAll('.proto-act-pair')];

    // Act 1 elements: x in [78..518] maps exact Δt in [-22.5..+37.5] (Δt = 0 at x = 243, 15s = 110px)
    const t1Readout = protoTrack.querySelector('[data-t1-readout], [data-t1-scan-readout]');
    const t1Scan = protoTrack.querySelector('[data-t1-scan], [data-t1-playhead]');
    const t1ClipRect = protoTrack.querySelector('[data-t1-clip]');
    const t1CurveStroke = protoTrack.querySelector('[data-t1-curve-stroke]');
    const t1CurveFill = protoTrack.querySelector('[data-t1-curve-fill]');
    const t1CurveRail = protoTrack.querySelector('[data-t1-curve-rail]');
    const t1Svg = t1Scan ? t1Scan.closest('svg') : null;
    const t1Items = [
      { x: 133, y: 94,  color: 'var(--diag-mint)',    mark: protoTrack.querySelector('[data-t1-mark="a"]'),  drop: protoTrack.querySelector('[data-t1-drop="a"]'),  val: protoTrack.querySelector('[data-t1-val="a"]'),  baseOp: 0.65 },
      { x: 243, y: 66,  color: 'var(--diag-amber)',   mark: protoTrack.querySelector('[data-t1-mark="gt"]'), drop: protoTrack.querySelector('[data-t1-drop="gt"]'), val: protoTrack.querySelector('[data-t1-val="gt"]'), baseOp: 0.72 },
      { x: 298, y: 122, color: 'var(--diag-accent)',  mark: protoTrack.querySelector('[data-t1-mark="b"]'),  drop: protoTrack.querySelector('[data-t1-drop="b"]'),  val: protoTrack.querySelector('[data-t1-val="b"]'),  baseOp: 0.75 },
      { x: 463, y: 150, color: 'var(--diag-coral)',   mark: protoTrack.querySelector('[data-t1-mark="c"]'),  drop: protoTrack.querySelector('[data-t1-drop="c"]'),  val: protoTrack.querySelector('[data-t1-val="c"]'),  baseOp: 0.65 },
      { x: 582, y: 178, color: 'var(--diag-neutral)', mark: protoTrack.querySelector('[data-t1-mark="d"]'),  drop: protoTrack.querySelector('[data-t1-drop="d"]'),  val: protoTrack.querySelector('[data-t1-val="d"]'),  baseOp: 0.55 }
    ];

    // Reserve JetBrains Mono strictly for numbers, equations, timestamps & numeric ticks in static SVGs
    const monoTextPattern = /^(?:[+\-−]?\d+(?:\.\d+)?|\+∞|0[1-5]|[ts]₀|[ts]\*|0|T(?:stage|max)?|w\(Δt\)|τ\s*=|ΔSR\s*=|\d+\s+tasks|R[₁₂₃]\s*[✓×])$/;
    document.querySelectorAll('#protocol-stage .proto-act-svg text, #data-sticky-stage .pipe-svg text').forEach(node => {
      const txt = (node.textContent || '').trim();
      if (monoTextPattern.test(txt) || txt.startsWith('w(Δt)') || txt.startsWith('τ =') || txt.startsWith('ΔSR =')) {
        node.classList.add('svg-mono');
      }
    });

    // Add glowing radar beam + ping circles on Act 1 SVG
    let t1ScanBeam = null;
    if (t1Svg && t1Scan) {
      t1ScanBeam = document.createElementNS(SVG_NS, 'rect');
      t1ScanBeam.setAttribute('x', '274');
      t1ScanBeam.setAttribute('y', '48');
      t1ScanBeam.setAttribute('width', '24');
      t1ScanBeam.setAttribute('height', '142');
      t1ScanBeam.setAttribute('fill', 'rgba(93, 139, 255, 0.14)');
      t1ScanBeam.setAttribute('pointer-events', 'none');
      t1Scan.parentNode.insertBefore(t1ScanBeam, t1Scan);
    }

    t1Items.forEach(item => {
      if (!t1Svg) return;
      const ping = document.createElementNS(SVG_NS, 'circle');
      ping.setAttribute('cx', String(item.x));
      ping.setAttribute('cy', String(item.y));
      ping.setAttribute('r', '5');
      ping.setAttribute('fill', 'none');
      ping.setAttribute('stroke', item.color);
      ping.setAttribute('stroke-width', '1.6');
      ping.setAttribute('opacity', '0');
      ping.setAttribute('pointer-events', 'none');
      t1Svg.insertBefore(ping, t1Scan || null);
      item.ping = ping;
    });

    // Exact analytical Lorentzian kernel: w(Δt) = 1 / (1 + (Δt / τ)^2), τ = 15 s (λ = 0.25)
    const TAU = 15;
    const twaWeight = dt => 1 / (1 + (dt / TAU) ** 2);
    const dtToX = dt => 243 + (dt / TAU) * 110;
    const xToDt = x => ((x - 243) / 110) * TAU;
    const wToY = w => 364 - w * 116;

    if (t1CurveStroke && t1CurveFill) {
      const pts = [];
      for (let dt = -22.5; dt <= 37.5; dt += 0.5) {
        pts.push(`${dtToX(dt).toFixed(1)},${wToY(twaWeight(dt)).toFixed(1)}`);
      }
      const pathD = `M ${pts.join(' L ')}`;
      t1CurveStroke.setAttribute('d', pathD);
      if (t1CurveRail) t1CurveRail.setAttribute('d', pathD);
      t1CurveFill.setAttribute('d', `M 78,364 L ${pts.join(' L ')} L 518,364 Z`);
    }

    function formatDtReadout(dt) {
      if (Math.abs(dt) < 0.05) return '0.0';
      const sign = dt > 0 ? '+' : '−';
      return `${sign}${Math.abs(dt).toFixed(1)}`;
    }

    function drawAct1(p) {
      const scanX = lerp(78, 598, smooth(clamp(p, 0, 1)));
      if (t1Scan) {
        t1Scan.setAttribute('x1', scanX.toFixed(1));
        t1Scan.setAttribute('x2', scanX.toFixed(1));
        t1Scan.setAttribute('opacity', p > 0.01 && p < 0.99 ? '0.95' : '0.48');
      }
      if (t1ScanBeam) {
        const beamW = clamp(scanX - 78, 0, 26);
        t1ScanBeam.setAttribute('x', (scanX - beamW).toFixed(1));
        t1ScanBeam.setAttribute('width', beamW.toFixed(1));
        t1ScanBeam.setAttribute('opacity', p > 0.01 && p < 0.99 ? '1' : '0.28');
      }
      if (t1ClipRect) {
        t1ClipRect.setAttribute('width', clamp(scanX - 78, 0, 444).toFixed(1));
      }
      if (t1Readout) {
        if (scanX > 528) {
          t1Readout.textContent = 'Δt = +∞ · w = 0.00';
        } else {
          let liveDt = xToDt(clamp(scanX, 78, 518));
          const anchors = [-15, 0, 7.5, 30];
          for (const a of anchors) {
            if (Math.abs(liveDt - a) < 0.45) {
              liveDt = a;
              break;
            }
          }
          const liveW = twaWeight(liveDt);
          t1Readout.textContent = `Δt = ${formatDtReadout(liveDt)} s · w = ${liveW.toFixed(2)}`;
        }
      }
      t1Items.forEach(item => {
        const hit = scanX >= item.x - 2;
        if (item.mark) item.mark.setAttribute('opacity', hit ? '1' : '0.26');
        if (item.drop) item.drop.setAttribute('opacity', hit ? String(item.baseOp) : '0.14');
        if (item.val) item.val.setAttribute('opacity', hit ? '1' : '0.18');
        if (item.ping) {
          const dist = scanX - item.x;
          if (dist >= -2 && dist <= 46 && p < 0.995) {
            const k = clamp((dist + 2) / 48, 0, 1);
            item.ping.setAttribute('r', lerp(5, 19, k).toFixed(1));
            item.ping.setAttribute('opacity', lerp(0.95, 0.18, k).toFixed(2));
          } else if (hit) {
            item.ping.setAttribute('r', '9.5');
            item.ping.setAttribute('opacity', '0.26');
          } else {
            item.ping.setAttribute('r', '5');
            item.ping.setAttribute('opacity', '0');
          }
        }
      });
    }

    // Act 2 elements
    const t2Prefix = protoTrack.querySelector('[data-t2-prefix]');
    const t2Svg = t2Prefix ? t2Prefix.closest('svg') : null;
    let t2AnchorPulse = null;
    if (t2Svg) {
      t2AnchorPulse = document.createElementNS(SVG_NS, 'circle');
      t2AnchorPulse.setAttribute('cx', '186');
      t2AnchorPulse.setAttribute('cy', '210');
      t2AnchorPulse.setAttribute('r', '10');
      t2AnchorPulse.setAttribute('fill', 'none');
      t2AnchorPulse.setAttribute('stroke', 'var(--diag-amber)');
      t2AnchorPulse.setAttribute('stroke-width', '1.8');
      t2AnchorPulse.setAttribute('opacity', '0');
      t2AnchorPulse.setAttribute('pointer-events', 'none');
      t2Svg.appendChild(t2AnchorPulse);
    }
    const t2Branches = ['r1', 'r2', 'r3'].map((k, idx) => ({
      trace: protoTrack.querySelector(`[data-t2-trace="${k}"]`),
      cursor: protoTrack.querySelector(`[data-t2-cursor="${k}"]`),
      end: protoTrack.querySelector(`[data-t2-end="${k}"]`),
      ann: protoTrack.querySelector(`[data-t2-ann="${k}"]`),
      start: 0.16 + idx * 0.2,
      endAt: 0.50 + idx * 0.2
    }));

    function drawAct2(p) {
      setPathDraw(t2Prefix, subProgress(p, 0.0, 0.22));
      if (t2AnchorPulse) {
        const sp = subProgress(p, 0.17, 0.42);
        if (sp > 0 && sp < 1) {
          t2AnchorPulse.setAttribute('r', lerp(10, 24, sp).toFixed(1));
          t2AnchorPulse.setAttribute('opacity', lerp(0.9, 0, sp).toFixed(2));
        } else {
          t2AnchorPulse.setAttribute('r', '13');
          t2AnchorPulse.setAttribute('opacity', p >= 0.22 ? '0.28' : '0');
        }
      }
      t2Branches.forEach(b => {
        const bp = smooth(subProgress(p, b.start, b.endAt));
        setPathDraw(b.trace, bp);
        placeCursorOnPath(b.trace, b.cursor, bp);
        const done = bp >= 0.96;
        if (b.end) b.end.setAttribute('opacity', done ? '1' : '0.18');
        if (b.ann) b.ann.setAttribute('opacity', bp >= 0.55 ? '1' : '0.16');
      });
    }

    // Act 3 elements
    const t3Playhead = protoTrack.querySelector('[data-t3-playhead]');
    const t3Svg = t3Playhead ? t3Playhead.closest('svg') : null;
    const t3DsrText = t3Svg
      ? [...t3Svg.querySelectorAll('text')].find(t => (t.textContent || '').includes('ΔSR'))
      : null;
    if (t3DsrText) t3DsrText.classList.add('proto-dsr-readout');

    const t3Lanes = ['r-off', 'r-on', 'h-off', 'h-on'].map(k => ({
      trace: protoTrack.querySelector(`[data-t3-trace="${k}"]`),
      cursor: protoTrack.querySelector(`[data-t3-cursor="${k}"]`),
      out: protoTrack.querySelector(`[data-t3-out="${k}"]`)
    }));

    function drawAct3(p) {
      const lp = smooth(subProgress(p, 0.04, 0.90));
      t3Lanes.forEach(lane => {
        setPathDraw(lane.trace, lp);
        placeCursorOnPath(lane.trace, lane.cursor, lp);
        if (lane.out) lane.out.setAttribute('opacity', lp >= 0.93 ? '1' : '0.28');
      });
      if (t3Playhead) {
        const hx = lerp(88, 526, lp);
        t3Playhead.setAttribute('x1', hx.toFixed(1));
        t3Playhead.setAttribute('x2', hx.toFixed(1));
      }
      if (t3DsrText) {
        t3DsrText.classList.toggle('is-lit', lp >= 0.88);
      }
    }

    const drawFns = [drawAct1, drawAct2, drawAct3];
    const protoJumpTargets = [0.27, 0.60, 0.93];

    bindStepNavigation(spineSteps, idx => {
      const stepIdx = Number(spineSteps[idx]?.dataset.protoStep ?? spineSteps[idx]?.dataset.spineStep ?? idx);
      if (innerWidth <= 860 || reducedMotion.matches) {
        const targetAct = actPairs[stepIdx];
        if (targetAct) {
          const y = Math.max(0, scrollY + targetAct.getBoundingClientRect().top - 84);
          scrollTo({ top: y, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        }
        return;
      }
      jumpToTrackProgress(protoTrack, viewport, protoJumpTargets[clamp(stepIdx, 0, 2)]);
    });

    renderProtocol = () => {
      const fallback = innerWidth <= 860 || reducedMotion.matches;
      if (fallback) {
        if (spineFill) spineFill.style.setProperty('--proto-progress', '1');
        spineSteps.forEach((step, i) => {
          step.classList.toggle('is-active', i === 0);
          step.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
        });
        actPairs.forEach((pair, i) => {
          pair.style.opacity = '';
          pair.style.transform = '';
          pair.style.pointerEvents = '';
          drawFns[i](1);
        });
        return;
      }

      const progress = scrollTrackProgress(protoTrack, viewport);
      if (spineFill) spineFill.style.setProperty('--proto-progress', progress.toFixed(4));

      const activeIdx = progress < 1 / 3 ? 0 : progress < 2 / 3 ? 1 : 2;
      spineSteps.forEach((step, i) => {
        const active = i === activeIdx;
        step.classList.toggle('is-active', active);
        step.setAttribute('aria-pressed', active ? 'true' : 'false');
        step.setAttribute('aria-current', active ? 'step' : 'false');
      });

      const fadeOutSpan = 0.042;
      const gap = 0.006;
      const fadeInSpan = 0.042;
      actPairs.forEach((pair, i) => {
        const s = i / 3;
        const e = (i + 1) / 3;
        let op = 0;
        let dy = 0;
        if (progress >= s && progress <= e) {
          if (i > 0 && progress < s + gap) {
            op = 0;
            dy = 12;
          } else if (i > 0 && progress < s + gap + fadeInSpan) {
            const k = smooth(subProgress(progress, s + gap, s + gap + fadeInSpan));
            op = k;
            dy = lerp(12, 0, k);
          } else if (i < 2 && progress > e - gap) {
            op = 0;
            dy = -12;
          } else if (i < 2 && progress > e - gap - fadeOutSpan) {
            const k = smooth(subProgress(progress, e - gap - fadeOutSpan, e - gap));
            op = 1 - k;
            dy = lerp(0, -12, k);
          } else {
            op = 1;
            dy = 0;
          }
        }
        pair.style.opacity = op.toFixed(3);
        pair.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
        pair.style.pointerEvents = op > 0.5 ? '' : 'none';

        const localP = subProgress(progress, s + 0.03, e - 0.05);
        drawFns[i](localP);
      });
    };
  }

  // --- 2. Data Generation: Sticky 5-Stage Y-Shaped Pipeline ---
  const dataTrack = document.getElementById('data-sticky-stage');
  let renderPipeline = () => {};

  if (dataTrack) {
    const viewport = dataTrack.querySelector('.data-sticky-viewport');
    const counter = dataTrack.querySelector('[data-pipe-counter]');
    const progressFill = dataTrack.querySelector('.pipe-progress-fill');
    const boxes = [...dataTrack.querySelectorAll('[data-pipe-box]')];
    const stepItems = [...dataTrack.querySelectorAll('[data-pipe-step]')];
    const scanner = dataTrack.querySelector('[data-pipe-scanner]');
    const bars = [...dataTrack.querySelectorAll('[data-pipe-bar]')];
    const trace12 = dataTrack.querySelector('#pipe-trace-12');
    const trace23 = dataTrack.querySelector('#pipe-trace-23');
    const traceRewind = dataTrack.querySelector('#pipe-trace-rewind');
    const trace3y = dataTrack.querySelector('#pipe-trace-3y');
    const traceOrig = dataTrack.querySelector('#pipe-trace-orig');
    const traceCorr = dataTrack.querySelector('#pipe-trace-corr');
    const traceOut = dataTrack.querySelector('#pipe-trace-out');
    const traceAug1 = dataTrack.querySelector('#pipe-trace-aug1');
    const traceAug2 = dataTrack.querySelector('#pipe-trace-aug2');
    const traceAug3 = dataTrack.querySelector('#pipe-trace-aug3');
    const pipeSvg = dataTrack.querySelector('.pipe-svg');

    // Flowing light pulses along active pipeline connectors (GPU-only CSS stroke-dashoffset)
    const createFlowPulse = traceEl => {
      if (!traceEl || !traceEl.parentNode) return null;
      const pulse = document.createElementNS(SVG_NS, 'path');
      pulse.setAttribute('d', traceEl.getAttribute('d') || '');
      pulse.setAttribute('stroke', traceEl.getAttribute('stroke') || 'var(--diag-accent)');
      pulse.setAttribute('class', 'pipe-flow-pulse');
      traceEl.parentNode.insertBefore(pulse, traceEl.nextSibling);
      return pulse;
    };

    const pulse12 = createFlowPulse(trace12);
    const pulse23 = createFlowPulse(trace23);
    const pulseRewind = createFlowPulse(traceRewind);
    const pulse3y = createFlowPulse(trace3y);
    const pulseOrig = createFlowPulse(traceOrig);
    const pulseCorr = createFlowPulse(traceCorr);
    const pulseOut = createFlowPulse(traceOut);
    const pulseAug1 = createFlowPulse(traceAug1);
    const pulseAug2 = createFlowPulse(traceAug2);
    const pulseAug3 = createFlowPulse(traceAug3);

    if (pipeSvg && 'IntersectionObserver' in window) {
      const pipeObs = new IntersectionObserver(entries => {
        const vis = entries.some(e => e.isIntersecting);
        pipeSvg.classList.toggle('is-paused', !vis || document.hidden);
      }, { threshold: 0.05 });
      pipeObs.observe(dataTrack);
    }

    // Proportional to 19 / 9 / 5 / 5 tasks across RoboTwin, ManiSkill, RoboLab, RoboDojo
    const barEnds = [88, 50, 35, 35];
    const pipeJumpTargets = [0.16, 0.36, 0.56, 0.78, 0.98];

    // Keep Stage 2 scanner vertically clear of t0 (y=119) and t* (y=76)
    if (scanner) {
      scanner.setAttribute('y1', '82');
      scanner.setAttribute('y2', '108');
    }

    function setFlowActive(pulseEl, active) {
      if (!pulseEl) return;
      pulseEl.classList.toggle('is-flowing', Boolean(active && !reducedMotion.matches));
    }

    function drawPipelineAt(p) {
      const clampedP = clamp(p, 0, 1);
      if (progressFill) progressFill.style.setProperty('--pipe-progress', clampedP.toFixed(4));
      const stage = Math.min(4, Math.floor(clampedP * 4.99));
      if (counter) counter.textContent = `0${stage + 1} / 05`;

      boxes.forEach(box => {
        const id = box.dataset.pipeBox;
        const match = stage === 3 ? (id === '3' || id === '3b') : Number(id) === stage;
        box.classList.toggle('is-active-stage', match);
      });
      stepItems.forEach((step, i) => {
        const active = i === stage;
        step.classList.toggle('is-active', active);
        step.setAttribute('aria-pressed', active ? 'true' : 'false');
        step.setAttribute('aria-current', active ? 'step' : 'false');
      });

      // Stage 1 bars: non-zero initial widths at p = 0, expanding to exact target widths
      const bp = smooth(subProgress(clampedP, 0.0, 0.16));
      bars.forEach((bar, i) => {
        const endX = barEnds[i] ?? 35;
        const barFactor = 0.28 + 0.72 * bp;
        bar.setAttribute('x2', lerp(16, endX, barFactor).toFixed(1));
      });

      // Stage 2 scanner: starts at x = 36 (clear of t0 at x = 28) and sweeps to t* (x = 102)
      const p12 = subProgress(clampedP, 0.14, 0.24);
      setPathDraw(trace12, p12);
      setFlowActive(pulse12, p12 >= 0.92);
      if (scanner) {
        const sp = smooth(subProgress(clampedP, 0.20, 0.36));
        const sx = lerp(36, 102, sp);
        scanner.setAttribute('x1', sx.toFixed(1));
        scanner.setAttribute('x2', sx.toFixed(1));
      }
      const p23 = subProgress(clampedP, 0.34, 0.44);
      const pRewind = smooth(subProgress(clampedP, 0.42, 0.56));
      const p3y = subProgress(clampedP, 0.52, 0.60);
      setPathDraw(trace23, p23);
      setPathDraw(traceRewind, pRewind);
      setPathDraw(trace3y, p3y);
      setFlowActive(pulse23, p23 >= 0.92);
      setFlowActive(pulseRewind, pRewind >= 0.92);
      setFlowActive(pulse3y, p3y >= 0.92);

      const forkP = smooth(subProgress(clampedP, 0.58, 0.78));
      setPathDraw(traceOrig, forkP);
      setPathDraw(traceCorr, forkP);
      setFlowActive(pulseOrig, forkP >= 0.92);
      setFlowActive(pulseCorr, forkP >= 0.92);

      const pOut = subProgress(clampedP, 0.76, 0.85);
      setPathDraw(traceOut, pOut);
      setFlowActive(pulseOut, pOut >= 0.92);

      const augP = smooth(subProgress(clampedP, 0.82, 0.98));
      setPathDraw(traceAug1, augP);
      setPathDraw(traceAug2, augP);
      setPathDraw(traceAug3, augP);
      setFlowActive(pulseAug1, augP >= 0.92);
      setFlowActive(pulseAug2, augP >= 0.92);
      setFlowActive(pulseAug3, augP >= 0.92);
    }

    bindStepNavigation(stepItems, idx => {
      const stepIdx = Number(stepItems[idx]?.dataset.pipeStep ?? idx);
      if (innerWidth <= 860 || reducedMotion.matches) {
        drawPipelineAt(1);
        stepItems.forEach((step, i) => {
          const active = i === stepIdx;
          step.classList.toggle('is-active', active);
          step.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        boxes.forEach(box => {
          const id = box.dataset.pipeBox;
          const match = stepIdx === 3 ? (id === '3' || id === '3b') : Number(id) === stepIdx;
          box.classList.toggle('is-active-stage', match);
        });
        return;
      }
      jumpToTrackProgress(dataTrack, viewport, pipeJumpTargets[clamp(stepIdx, 0, 4)]);
    });

    renderPipeline = () => {
      if (innerWidth <= 860 || reducedMotion.matches) {
        drawPipelineAt(1);
        return;
      }
      drawPipelineAt(scrollTrackProgress(dataTrack, viewport));
    };
  }

  // --- 3. Single Passive Scroll-Clock Scheduler ---
  let frameId = 0;
  function drawAll() {
    frameId = 0;
    renderProtocol();
    renderPipeline();
  }
  function queueDraw() {
    if (!frameId) frameId = requestAnimationFrame(drawAll);
  }

  drawAll();
  addEventListener('scroll', queueDraw, { passive: true });
  addEventListener('resize', queueDraw);
  addEventListener('pageshow', queueDraw);
  reducedMotion.addEventListener('change', queueDraw);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(queueDraw);
  }

  // --- 4. Stat Count-Up & Distribution Bar Reveals ---
  const countUpValue = el => {
    const raw = el.dataset.finalText || el.textContent.trim();
    el.dataset.finalText = raw;
    if (reducedMotion.matches) {
      el.textContent = raw;
      return;
    }
    const targets = [];
    const text = raw.replace(/\d[\d,]*/g, m => {
      targets.push({ value: parseInt(m.replace(/,/g, ''), 10), comma: m.includes(',') });
      return '\u0000';
    });
    if (!targets.length) return;

    const start = performance.now();
    const duration = 650;
    const step = now => {
      if (reducedMotion.matches) {
        el.textContent = raw;
        return;
      }
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - (1 - p) ** 3;
      let idx = 0;
      el.textContent = p >= 1
        ? raw
        : text.replace(/\u0000/g, () => {
            const t = targets[idx++];
            const val = Math.round(t.value * eased);
            return t.comma ? val.toLocaleString('en-US') : String(val);
          });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealTargets = [
    ...document.querySelectorAll('.overview-stats .stat-card'),
    ...document.querySelectorAll('.bar-list, .family-split, .resumption-bars, .rrw-cov-bar')
  ];

  document.querySelectorAll('.overview-stats .stat-card').forEach((card, i) => {
    card.classList.add('reveal-stat');
    card.style.setProperty('--stagger', `${i * 65}ms`);
  });

  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal');
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-revealed');
        const val = el.querySelector('.stat-value');
        if (val && !val.dataset.counted) {
          val.dataset.counted = '1';
          countUpValue(val);
        }
        revealObs.unobserve(el);
      });
    }, { threshold: 0.12 });

    revealTargets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < innerHeight * 0.95) {
        el.classList.add('is-revealed');
      } else {
        revealObs.observe(el);
      }
    });
  }

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      document.documentElement.classList.remove('has-reveal');
      revealTargets.forEach(el => el.classList.add('is-revealed'));
    }
  });

  // Fetch the seven below-fold clips shortly before the reader reaches them.
  // The individual players still control playback and respect manual pauses.
  const demos = document.querySelectorAll('.t1-live-video, .rrw-demo-video, .t3-pair-videos video');
  if ('IntersectionObserver' in window) {
    const prepare = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        prepare.unobserve(target);
        target.preload = 'auto';
      }
    }, { rootMargin: '400px 0px' });
    demos.forEach(video => prepare.observe(video));
  } else {
    demos.forEach(video => { video.preload = 'auto'; });
  }

  // --- 5. Track 1 Live Streaming Detection Alarm Sync (1.5× speed: 6.70s clip for 10s rollout) ---
  // Rollout timeline: t* = 2.9s, RoboMeter -1.2s (1.7s), LLaVA-OV-7B FS +1.1s (4.0s), ActProbe +1.6s (4.5s), STAC +4.6s (7.5s)
  const t1Live = document.querySelector('[data-t1-live]');
  if (t1Live) {
    const vid = t1Live.querySelector('#t1-demo-video, video');
    const fill = t1Live.querySelector('[data-t1-fill]');
    const knob = t1Live.querySelector('[data-t1-knob]');
    const needle = t1Live.querySelector('[data-t1-needle]');
    const seekBar = t1Live.querySelector('[data-t1-seek]');
    const clock = t1Live.querySelector('[data-t1-clock]');
    const gtPin = t1Live.querySelector('.t1-gt-pin');
    const items = [...t1Live.querySelectorAll('[data-alarm-frac]')].map(el => ({
      el,
      frac: parseFloat(el.dataset.alarmFrac || '1'),
      wasTriggered: false,
      pingTimer: 0
    }));

    if (vid && fill) {
      const ROLLOUT_DURATION_S = 10.0;
      let t1Frame = 0;
      let t1Visible = true;
      let lastClock = '';

      const renderT1 = () => {
        const p = vid.duration > 0 ? clamp(vid.currentTime / vid.duration, 0, 1) : 0;
        fill.style.transform = `scaleX(${p.toFixed(5)})`;
        const railW = seekBar ? seekBar.clientWidth : 0;
        const px = (p * railW).toFixed(2);
        if (knob) knob.style.transform = `translate3d(calc(${px}px - 50%), 0, 0)`;
        if (needle) needle.style.transform = `translate3d(${px}px, 0, 0)`;
        if (clock) {
          const nextClock = `${(p * ROLLOUT_DURATION_S).toFixed(1)} s`;
          if (nextClock !== lastClock) {
            lastClock = nextClock;
            clock.textContent = nextClock;
            seekBar?.setAttribute('aria-valuenow', (p * ROLLOUT_DURATION_S).toFixed(1));
          }
        }
        if (gtPin) {
          gtPin.classList.toggle('is-tstar-active', p >= 0.29);
        }
        items.forEach(item => {
          const triggered = p >= item.frac;
          item.el.classList.toggle('is-triggered', triggered);
          if (triggered && !item.wasTriggered && !reducedMotion.matches) {
            item.el.classList.remove('is-pinging');
            void item.el.offsetWidth;
            item.el.classList.add('is-pinging');
            if (item.pingTimer) clearTimeout(item.pingTimer);
            item.pingTimer = setTimeout(() => {
              item.el.classList.remove('is-pinging');
              item.pingTimer = 0;
            }, 680);
          } else if (!triggered) {
            item.el.classList.remove('is-pinging');
          }
          item.wasTriggered = triggered;
        });
      };

      const stopT1Loop = () => {
        if (t1Frame) {
          cancelAnimationFrame(t1Frame);
          t1Frame = 0;
        }
      };
      const tickT1 = () => {
        renderT1();
        if (t1Visible && !vid.paused && !vid.ended && !document.hidden && !reducedMotion.matches) {
          t1Frame = requestAnimationFrame(tickT1);
        } else {
          t1Frame = 0;
        }
      };
      const startT1Loop = () => {
        stopT1Loop();
        if (t1Visible && !vid.paused && !vid.ended && !document.hidden && !reducedMotion.matches) {
          t1Frame = requestAnimationFrame(tickT1);
        }
      };

      vid.addEventListener('play', startT1Loop);
      vid.addEventListener('pause', () => { stopT1Loop(); renderT1(); });
      vid.addEventListener('seeked', renderT1);
      vid.addEventListener('loadedmetadata', () => {
        if (reducedMotion.matches && vid.duration > 0) {
          vid.pause();
          vid.currentTime = vid.duration * 0.45;
        }
        renderT1();
        startT1Loop();
      });
      vid.addEventListener('click', () => {
        if (vid.paused) {
          vid.dataset.userPaused = '0';
          vid.play().catch(() => {});
        } else {
          vid.dataset.userPaused = '1';
          vid.pause();
        }
      });

      if (seekBar) {
        if (!seekBar.hasAttribute('tabindex')) seekBar.setAttribute('tabindex', '0');
        if (!seekBar.hasAttribute('role')) seekBar.setAttribute('role', 'slider');
        seekBar.setAttribute('aria-label', 'Seek 10-second rollout timeline (1.5x playback)');
        seekBar.setAttribute('aria-valuemin', '0');
        seekBar.setAttribute('aria-valuemax', String(ROLLOUT_DURATION_S));
        const seek = e => {
          if (!vid.duration) return;
          const rect = seekBar.getBoundingClientRect();
          const frac = rect.width > 0 ? clamp((e.clientX - rect.left) / rect.width, 0, 1) : 0;
          vid.currentTime = frac * vid.duration;
          renderT1();
        };
        seekBar.addEventListener('click', seek);
        seekBar.addEventListener('pointerdown', e => {
          if (e.isPrimary) seekBar.setPointerCapture(e.pointerId);
        });
        seekBar.addEventListener('pointermove', e => {
          if (seekBar.hasPointerCapture(e.pointerId)) seek(e);
        });
        seekBar.addEventListener('keydown', e => {
          if (!vid.duration) return;
          const step = e.shiftKey ? 0.1 : 0.05;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            vid.currentTime = clamp(vid.currentTime + step * vid.duration, 0, vid.duration);
            renderT1();
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            vid.currentTime = clamp(vid.currentTime - step * vid.duration, 0, vid.duration);
            renderT1();
          }
        });
      }

      if ('IntersectionObserver' in window) {
        const t1Obs = new IntersectionObserver(entries => {
          t1Visible = entries.some(entry => entry.isIntersecting);
          if (!t1Visible || document.hidden || reducedMotion.matches) {
            stopT1Loop();
            vid.pause();
          } else {
            renderT1();
            if (vid.dataset.userPaused !== '1') {
              vid.play().then(startT1Loop).catch(() => {});
            }
          }
        }, { threshold: 0.15 });
        t1Obs.observe(t1Live);
      } else if (!vid.paused) {
        startT1Loop();
      }

      addEventListener('resize', renderT1, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopT1Loop();
          vid.pause();
        } else if (t1Visible && vid.dataset.userPaused !== '1' && !reducedMotion.matches) {
          vid.play().then(startT1Loop).catch(() => {});
        }
      });
      reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
          stopT1Loop();
          vid.pause();
          renderT1();
        }
      });
    }
  }

  // --- 6. Real-Robot Showcase Playback Progress & Offscreen Pause ---
  const realCards = [...document.querySelectorAll('#real-robot .case-card')];
  if (realCards.length) {
    const entries = realCards.map(card => ({
      vid: card.querySelector('.case-video'),
      bar: card.querySelector('.case-vbar i')
    })).filter(item => item.vid);

    const visibleVideos = new Set();
    let realFrame = 0;

    const syncRealBar = ({ vid, bar }) => {
      if (!bar) return;
      const p = vid.duration > 0 ? clamp(vid.currentTime / vid.duration, 0, 1) : 0;
      bar.style.transform = `scaleX(${p.toFixed(5)})`;
    };

    const tickReal = () => {
      let anyPlaying = false;
      entries.forEach(item => {
        syncRealBar(item);
        if (visibleVideos.has(item.vid) && !item.vid.paused && !item.vid.ended) {
          anyPlaying = true;
        }
      });
      if (anyPlaying && !document.hidden && !reducedMotion.matches) {
        realFrame = requestAnimationFrame(tickReal);
      } else {
        realFrame = 0;
      }
    };

    const ensureRealLoop = () => {
      if (!realFrame && !document.hidden && !reducedMotion.matches && entries.some(it => visibleVideos.has(it.vid) && !it.vid.paused)) {
        realFrame = requestAnimationFrame(tickReal);
      }
    };

    entries.forEach(item => {
      const { vid } = item;
      vid.addEventListener('play', ensureRealLoop);
      vid.addEventListener('loadedmetadata', () => syncRealBar(item));
      vid.addEventListener('click', () => {
        if (vid.paused) {
          vid.dataset.userPaused = '0';
          vid.play().then(ensureRealLoop).catch(() => {});
        } else {
          vid.dataset.userPaused = '1';
          vid.pause();
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const realObs = new IntersectionObserver(ioEntries => {
        ioEntries.forEach(entry => {
          const vid = entry.target;
          if (entry.isIntersecting) visibleVideos.add(vid);
          else visibleVideos.delete(vid);
          if (!entry.isIntersecting || document.hidden || reducedMotion.matches) {
            vid.pause();
          } else if (vid.dataset.userPaused !== '1') {
            vid.play().then(ensureRealLoop).catch(() => {});
          }
        });
      }, { threshold: 0.15 });
      entries.forEach(({ vid }) => realObs.observe(vid));
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (realFrame) {
          cancelAnimationFrame(realFrame);
          realFrame = 0;
        }
        entries.forEach(({ vid }) => vid.pause());
      } else {
        entries.forEach(({ vid }) => {
          if (visibleVideos.has(vid) && vid.dataset.userPaused !== '1' && !reducedMotion.matches) {
            vid.play().then(ensureRealLoop).catch(() => {});
          }
        });
      }
    });

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        if (realFrame) {
          cancelAnimationFrame(realFrame);
          realFrame = 0;
        }
        entries.forEach(({ vid }) => vid.pause());
      }
    });
  }

  // Keep the poster unobstructed until playback, then hand off to native controls.
  const teaser = document.querySelector('.teaser-video');
  const startTeaser = document.querySelector('.teaser-start');
  if (teaser && startTeaser) {
    const revealControls = () => {
      teaser.controls = true;
      startTeaser.hidden = true;
    };
    teaser.addEventListener('play', revealControls, { once: true });
    startTeaser.addEventListener('click', event => {
      revealControls();
      if (!event.detail) teaser.focus({ preventScroll: true });
      teaser.play().catch(() => {
        // Native controls remain available if the browser rejects playback.
      });
    });
    if (teaser.paused) {
      teaser.controls = false;
      startTeaser.hidden = false;
    }
  }

  // --- 7. Track 3 Counterfactual Videos & Hero/Teaser Offscreen Lifecycle ---
  const background = document.querySelector('.hero-bg-video');
  const managedVideos = [
    ...document.querySelectorAll('.t3-pair-videos video'),
    ...document.querySelectorAll('.hero-bg-video, .teaser-video')
  ];
  if (managedVideos.length) {
    const visibleManaged = new Set();
    const isTeaser = vid => vid.classList.contains('teaser-video');

    document.querySelectorAll('.t3-pair-videos video').forEach(vid => {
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

    if ('IntersectionObserver' in window) {
      // The background player stays in the fixed shell as it becomes the navbar.
      // Observe the section to stop decoding when the reader passes it.
      const heroSection = background?.closest('.hero');
      // Exclude the strip covered by the fixed navigation.
      const vidObs = new IntersectionObserver(ioEntries => {
        ioEntries.forEach(entry => {
          const vid = entry.target === heroSection ? background : entry.target;
          const visible = entry.isIntersecting && entry.intersectionRatio >= .12;
          if (visible) visibleManaged.add(vid);
          else visibleManaged.delete(vid);
          if (!visible || document.hidden || (reducedMotion.matches && !isTeaser(vid))) {
            vid.pause();
          } else if (!isTeaser(vid) && vid.dataset.userPaused !== '1') {
            vid.play().catch(() => {});
          }
        });
      }, { rootMargin: '-64px 0px 0px', threshold: 0.12 });
      managedVideos.forEach(vid => vidObs.observe(vid === background ? heroSection : vid));
    }

    document.addEventListener('visibilitychange', () => {
      managedVideos.forEach(vid => {
        if (document.hidden) {
          vid.pause();
        } else if (visibleManaged.has(vid) && !isTeaser(vid) && vid.dataset.userPaused !== '1' && !reducedMotion.matches) {
          vid.play().catch(() => {});
        }
      });
    });

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        managedVideos.forEach(vid => vid.pause());
      }
    });
  }
})();
