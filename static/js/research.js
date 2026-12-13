// Interactive Research Visualizations Powered by window.REGAIN_DATA
(() => {
  const DATA = window.REGAIN_DATA;
  if (!DATA) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrowChart = matchMedia('(max-width: 600px)');
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const el = (tag, attrs = {}, text = null) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === 'className') node.className = v;
      else if (k === 'dataset') Object.assign(node.dataset, v);
      else node.setAttribute(k, String(v));
    }
    if (text !== null && text !== undefined) {
      if (text instanceof Node) node.appendChild(text);
      else if (Array.isArray(text)) {
        text.forEach(t => node.appendChild(t instanceof Node ? t : document.createTextNode(String(t))));
      } else {
        node.textContent = String(text);
      }
    }
    return node;
  };

  const svgEl = (tag, attrs = {}, text = null) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      node.setAttribute(k, String(v));
    }
    if (text !== null && text !== undefined) {
      if (text instanceof Node) node.appendChild(text);
      else if (Array.isArray(text)) {
        text.forEach(t => node.appendChild(t instanceof Node ? t : document.createTextNode(String(t))));
      } else {
        node.textContent = String(text);
      }
    }
    return node;
  };

  const fmtNum = n => Number(n).toLocaleString('en-US');

  // --- 1. Data Generation: Fig. 2 11-Failure-Type Distribution + Corpus Breakdown ---
  function mountFig2Corpus() {
    const legacyMount = document.getElementById('fig2-corpus-mount');
    const chartSlot = document.getElementById('fail11-chart-slot');
    const compMount = document.getElementById('corpus-composition-mount');
    if ((!legacyMount && !chartSlot && !compMount) || !Array.isArray(DATA.FAILURE_TAXONOMY)) return;

    const taxonomy = DATA.FAILURE_TAXONOMY;
    const augmentations = DATA.AUGMENTATIONS || [];
    const families = DATA.RFM_FAMILIES || [];
    const meta = DATA.CORPUS_META || { totalRecords: 12368, totalTasks: 38, totalSourcePolicies: 9, top4Pct: 80.3, longTailPct: 19.7 };

    let scaleMode = 'full'; // 'full' | 'zoom100'
    let activeItem = taxonomy[0];

    const grid = el('div', { className: 'fig2-grid' });

    // Left panel: 11-failure-type horizontal bar chart with Full Scale | Zoom Rarest 3 (0-100) toggle
    const leftCard = el('div', { className: 'fig2-panel' });
    const head = el('div', { className: 'fig2-head' });
    const titleWrap = el('div', { className: 'fig2-title-wrap' });
    titleWrap.append(
      el('h3', {}, 'Failure-type distribution')
    );

    const toggle = el('div', { className: 'fig2-scale-toggle', role: 'group', 'aria-label': 'Failure count scale' });
    const btnFull = el('button', { type: 'button', className: 'fig2-seg-btn is-active', 'aria-pressed': 'true' }, 'Full');
    const btnZoom = el('button', { type: 'button', className: 'fig2-seg-btn', 'aria-pressed': 'false' }, 'Zoom 0–100');
    toggle.append(btnFull, btnZoom);
    head.append(titleWrap, toggle);

    const axisBar = el('div', { className: 'fig2-axis', 'aria-hidden': 'true' });
    const axisSpans = ['0', '1,000', '2,000', '3,000', '4,120'].map(t => el('span', {}, t));
    axisSpans.forEach(sp => axisBar.appendChild(sp));

    const barsWrap = el('ul', { className: 'fig2-bars', 'aria-label': 'Eleven failure types summing to 12,368 records' });
    const detailStrip = el('div', { className: 'fig2-detail', 'aria-live': 'polite' });

    function updateDetail(item) {
      activeItem = item;
      const tierLabel = item.tier === 'top4' ? 'Top-4 core (80.3%)' : item.count <= 100 ? 'Rarest-3 tail' : 'Long-tail (19.7%)';
      const ex = item.example ? ` · Example: ${item.example}` : '';
      detailStrip.innerHTML = '';
      detailStrip.append(
        el('strong', {}, item.label),
        el('span', { className: 'fig2-detail-meta' }, `${fmtNum(item.count)} records (${item.pct.toFixed(1)}%) · ${tierLabel}${ex}`)
      );
    }

    const rowRefs = taxonomy.map((item, idx) => {
      const isTop4 = item.tier === 'top4';
      const isRarest3 = item.count <= 100;
      const row = el('li', {
        className: `fig2-row${isTop4 ? ' is-top4' : isRarest3 ? ' is-rarest' : ' is-tail'}${activeItem === item ? ' is-selected' : ''}`,
        tabindex: '0', role: 'button'
      });

      const metaRow = el('div', { className: 'fig2-row-meta' });
      const nameEl = el('span', { className: 'fig2-name' }, `${idx + 1}. ${item.label}`);
      const valEl = el('span', { className: 'fig2-val' }, `${fmtNum(item.count)} (${item.pct.toFixed(1)}%)`);
      metaRow.append(nameEl, valEl);

      const track = el('div', { className: 'fig2-track' });
      const fill = el('span', {
        className: 'fig2-fill',
        style: `transform: scaleX(${(item.count / 4120).toFixed(4)})`
      });
      const clipTag = el('span', { className: 'fig2-clip-tag', hidden: '' }, 'off-scale >100');
      track.append(fill, clipTag);

      row.append(metaRow, track);
      const selectItem = (fromClick = false) => {
        updateDetail(item);
        rowRefs.forEach(r => r.row.classList.toggle('is-selected', r.item === item));
        if (fromClick) {
          window.dispatchEvent(new CustomEvent('regain:fail11-select', { detail: { index: idx } }));
        }
      };
      row.addEventListener('mouseenter', () => selectItem(false));
      row.addEventListener('focus', () => selectItem(false));
      row.addEventListener('click', () => selectItem(true));
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectItem(true);
        }
      });
      barsWrap.appendChild(row);
      return { item, row, valEl, fill, clipTag };
    });

    window.addEventListener('regain:fail11-changed', (e) => {
      const idx = Number(e.detail && e.detail.index);
      if (Number.isInteger(idx) && rowRefs[idx]) {
        updateDetail(rowRefs[idx].item);
        rowRefs.forEach((r, i) => r.row.classList.toggle('is-selected', i === idx));
      }
    });

    function renderBars() {
      const isZoom = scaleMode === 'zoom100';
      btnFull.classList.toggle('is-active', !isZoom);
      btnFull.setAttribute('aria-pressed', String(!isZoom));
      btnZoom.classList.toggle('is-active', isZoom);
      btnZoom.setAttribute('aria-pressed', String(isZoom));

      const ticks = isZoom ? ['0', '25', '50', '75', '100'] : ['0', '1,000', '2,000', '3,000', '4,120'];
      ticks.forEach((t, i) => {
        if (axisSpans[i]) axisSpans[i].textContent = t;
      });

      rowRefs.forEach(({ item, row, valEl, fill, clipTag }) => {
        const clipped = isZoom && item.count > 100;
        const pctWidth = isZoom
          ? (clipped ? 100 : item.count)
          : (item.count / 4120) * 100;
        row.classList.toggle('is-clipped', clipped);
        valEl.textContent = clipped ? `${fmtNum(item.count)} (>100)` : `${fmtNum(item.count)} (${item.pct.toFixed(1)}%)`;
        fill.style.transform = `scaleX(${(pctWidth / 100).toFixed(4)})`;
        clipTag.hidden = !clipped;
      });
    }

    btnFull.addEventListener('click', () => {
      if (scaleMode !== 'full') {
        scaleMode = 'full';
        renderBars();
      }
    });
    btnZoom.addEventListener('click', () => {
      if (scaleMode !== 'zoom100') {
        scaleMode = 'zoom100';
        renderBars();
      }
    });

    renderBars();
    updateDetail(taxonomy[0]);
    leftCard.append(head, axisBar, barsWrap, detailStrip);

    // Right panel: 4 Simulators + Augmentation Breakdown + 3 RFM Families (Cobalt/Teal/Ochre)
    const rightCard = el('div', { className: 'fig2-panel fig2-comp-stack' });
    const rHead = el('div', { className: 'fig2-head' });
    const rTitle = el('div', { className: 'fig2-title-wrap' });
    rTitle.append(
      el('h3', {}, 'Simulators, variants & RFM families'),
      el('span', { className: 'fig2-sub' }, `${meta.totalTasks} tasks (${meta.armCoverage || 'S+B'}) · ${meta.totalSourcePolicies} source policies`)
    );
    rHead.appendChild(rTitle);

    // Granular statistical panels (zero prose fluff, paper-exact counts)
    const platformStats = [
      { name: 'RoboTwin',  tasks: 19, count: 7236, pct: 58.5, color: 'var(--accent)' },
      { name: 'ManiSkill', tasks: 9,  count: 3579, pct: 28.9, color: '#3b82f6' },
      { name: 'RoboLab',   tasks: 5,  count: 1185, pct: 9.6,  color: 'var(--sig-anchor)' },
      { name: 'RoboDojo',  tasks: 5,  count: 368,  pct: 3.0,  color: 'var(--sig-pre)' }
    ];

    const policyStats = [
      { name: 'π0-FAST',      fam: 'VLA', count: 2583, pct: 21.5, color: 'var(--fam-vla)' },
      { name: 'π0.5',         fam: 'VLA', count: 2106, pct: 17.6, color: 'var(--fam-vla)' },
      { name: 'RDT',          fam: 'RDT', count: 2061, pct: 17.2, color: 'var(--fam-rdt)' },
      { name: 'FastWAM',      fam: 'WAM', count: 1470, pct: 12.3, color: 'var(--fam-wam)' },
      { name: 'X-VLA',        fam: 'VLA', count: 1362, pct: 11.4, color: 'var(--fam-vla)' },
      { name: 'LingBot-VA',   fam: 'WAM', count: 1350, pct: 11.3, color: 'var(--fam-wam)' },
      { name: 'H-RDT',        fam: 'RDT', count: 726,  pct: 6.1,  color: 'var(--fam-rdt)' },
      { name: 'Cosmos3-Edge', fam: 'WAM', count: 342,  pct: 2.9,  color: 'var(--fam-wam)' }
    ];

    const variantStats = augmentations.map(v => ({
      ...v, name: v.label, color: 'var(--accent)'
    }));
    const capStats = [...DATA.TRACK2_CAPABILITIES].sort((a, b) => b.n - a.n)
      .map(c => ({ name: c.label, count: c.n }));

    function buildBarList(items, maxVal, opts = {}) {
      const ul = el('ul', { className: 'stat-bars' });
      items.forEach(it => {
        const li = el('li', { className: 'stat-bar-row' });
        const top = el('div', { className: 'stat-bar-top' });
        const nameSpan = el('span', { className: 'stat-bar-name' }, it.name);
        if (it.fam) {
          nameSpan.appendChild(el('em', { className: `stat-fam-tag is-${it.fam.toLowerCase()}` }, it.fam));
        } else if (it.tasks) {
          nameSpan.appendChild(el('em', { className: 'stat-sub-tag' }, `${it.tasks}t`));
        }
        const valText = opts.pctOnly === false
          ? fmtNum(it.count)
          : `${fmtNum(it.count)} (${it.pct.toFixed(1)}%)`;
        top.append(nameSpan, el('span', { className: 'stat-bar-val' }, valText));
        const track = el('div', { className: 'stat-bar-track' });
        track.appendChild(el('span', {
          className: 'stat-bar-fill',
          style: `width:${Math.max(2, (it.count / maxVal) * 100).toFixed(1)}%;background:${it.color || 'var(--accent)'}`
        }));
        li.append(top, track);
        ul.appendChild(li);
      });
      return ul;
    }

    // Col 1: Simulators + Variants
    const col1 = el('div', { className: 'fig2-subblock' });
    col1.append(
      el('h4', {}, 'By Platform (12,368)'),
      buildBarList(platformStats, 7236),
      el('h4', { className: 'stat-subhead' }, 'By Variant (12,368)'),
      buildBarList(variantStats, 6000)
    );

    // Appendix Table A.13 covers the original three-platform inventory.
    const col2 = el('div', { className: 'fig2-subblock' });
    const pHead = el('div', { className: 'stat-head-row' });
    pHead.append(
      el('h4', {}, 'By Source Policy (12,000)'),
      el('span', { className: 'stat-fam-legend' }, 'ManiSkill, RoboTwin and RoboLab · Table A.13')
    );
    col2.append(
      pHead, buildBarList(policyStats, 2583),
      el('h4', { className: 'stat-subhead' }, 'By Model Family (12,368)'),
      el('span', { className: 'stat-fam-legend' }, '9 source policies across 4 simulators, including OpenWAM on RoboDojo'),
      buildBarList(families.map(f => ({ ...f, name: f.label, color: `var(${f.colorVar})` })), 6207)
    );

    // Col 3: Recovery Capabilities (750-case cohort)
    const col3 = el('div', { className: 'fig2-subblock' });
    const cHead = el('div', { className: 'stat-head-row' });
    cHead.append(
      el('h4', {}, 'By Capability (750 Eval Cases)'),
      el('span', { className: 'stat-fam-legend' }, 'Multi-label')
    );
    col3.append(cHead, buildBarList(capStats, 457, { pctOnly: false }));

    if (chartSlot || compMount) {
      if (chartSlot) {
        chartSlot.innerHTML = '';
        chartSlot.appendChild(leftCard);
      }
      if (compMount) {
        const compGrid = el('div', { className: 'corpus-comp-3col' });
        compGrid.append(col1, col2, col3);
        compMount.innerHTML = '';
        compMount.appendChild(compGrid);
      }
    } else if (legacyMount) {
      rightCard.append(rHead, col1, col2, col3);
      grid.append(leftCard, rightCard);
      legacyMount.innerHTML = '';
      legacyMount.appendChild(grid);
    }
  }

  // --- 2. Research Q&A 01: Interactive TWA Decay Kernel Explorer ---
  function mountTwaExplorer() {
    const mount = document.getElementById('twa-explorer-mount');
    if (!mount) return;

    const TAU = (DATA.TRACK1_META && DATA.TRACK1_META.tau) || 15;
    const LAMBDA = (DATA.TRACK1_META && DATA.TRACK1_META.lambda) || 0.25;
    const twa = dt => 1 / (1 + (dt / TAU) ** 2);

    let isMissed = false;
    let currentDt = 1.1;

    const wrap = el('div', { className: 'twa-explorer' });
    const head = el('div', { className: 'twa-exp-head' });
    head.append(
      el('div', { className: 'qa-vis-title' }, 'Interactive TWA timing-weight curve'),
      el('span', { className: 'twa-params' }, `Half-width ${TAU} s · FP weight ${LAMBDA}`)
    );

    const presets = [
      { label: '−15 s', dt: -15, missed: false },
      { label: '0 s (Onset)', dt: 0, missed: false },
      { label: '+7.5 s', dt: 7.5, missed: false },
      { label: '+30 s', dt: 30, missed: false },
      { label: 'Missed', dt: 35, missed: true }
    ];
    const presetRow = el('div', { className: 'twa-presets', role: 'group', 'aria-label': 'Alarm offset presets' });
    const presetBtns = presets.map(p => {
      const btn = el('button', { type: 'button', className: 'twa-preset-btn', 'aria-pressed': 'false' }, p.label);
      btn.addEventListener('click', () => {
        isMissed = p.missed;
        currentDt = p.dt;
        slider.value = String(p.dt);
        updateView();
      });
      presetRow.appendChild(btn);
      return { btn, ...p };
    });

    // SVG Lorentzian Explorer
    const W = 560, H = 198;
    const xL = 44, xR = 474, xMiss = 528, yTop = 34, yBot = 158;
    const dtMin = -20, dtMax = 35;
    const xOf = dt => xL + ((dt - dtMin) / (dtMax - dtMin)) * (xR - xL);
    const yOf = w => yBot - w * (yBot - yTop);

    const svg = svgEl('svg', { className: 'twa-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Interactive Lorentzian TWA decay kernel curve' });

    // ±tau shaded region (-15s to +15s)
    const xTauL = xOf(-TAU), xTauR = xOf(TAU);
    svg.appendChild(svgEl('rect', {
      x: xTauL.toFixed(1), y: yTop, width: (xTauR - xTauL).toFixed(1), height: yBot - yTop,
      fill: 'var(--accent-soft)'
    }));
    svg.appendChild(svgEl('text', {
      x: ((xTauL + xTauR) / 2).toFixed(1), y: yBot - 10,
      'text-anchor': 'middle', class: 'twa-svg-band-label'
    }, `±${TAU} s band (weight ≥ 0.50)`));

    // Horizontal gridlines
    [0, 0.5, 1].forEach(val => {
      const y = yOf(val);
      svg.appendChild(svgEl('line', { x1: xL, y1: y, x2: xR, y2: y, class: val === 0 ? 'geo-axis' : 'geo-grid' }));
      svg.appendChild(svgEl('text', { x: xL - 8, y: y + 4, 'text-anchor': 'end', class: 'twa-svg-tick' }, val.toFixed(1)));
    });
    // Axis break and Missed zone
    svg.appendChild(svgEl('path', { d: `M ${xR + 8} ${yBot + 5} L ${xR + 15} ${yBot - 5} M ${xR + 15} ${yBot + 5} L ${xR + 22} ${yBot - 5}`, stroke: 'var(--line-strong)', 'stroke-width': '1.2', fill: 'none' }));
    svg.appendChild(svgEl('line', { x1: xR + 28, y1: yBot, x2: xMiss + 18, y2: yBot, class: 'geo-axis' }));
    svg.appendChild(svgEl('line', { x1: xOf(0), y1: yTop, x2: xOf(0), y2: yBot, stroke: 'var(--sig-anchor)', 'stroke-width': '1.2', 'stroke-dasharray': '3 3', opacity: '0.75' }));

    // Curve path + fill
    const pts = [];
    for (let d = dtMin; d <= dtMax; d += 0.5) {
      pts.push(`${xOf(d).toFixed(1)},${yOf(twa(d)).toFixed(1)}`);
    }
    svg.appendChild(svgEl('path', {
      d: `M ${xL},${yBot} L ${pts.join(' L ')} L ${xR},${yBot} Z`,
      fill: 'var(--accent-soft)'
    }));
    svg.appendChild(svgEl('path', {
      d: `M ${pts.join(' L ')}`,
      fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.2', 'stroke-linecap': 'round'
    }));

    // Reference anchor dots (-15, 0, +7.5, +30, Missed)
    [-15, 0, 7.5, 30].forEach(d => {
      svg.appendChild(svgEl('circle', {
        cx: xOf(d).toFixed(1), cy: yOf(twa(d)).toFixed(1), r: '3.2',
        fill: 'var(--surface)', stroke: d === 0 ? 'var(--sig-anchor)' : 'var(--accent)', 'stroke-width': '1.6'
      }));
    });
    svg.appendChild(svgEl('circle', {
      cx: xMiss, cy: yBot, r: '3.8',
      fill: 'var(--surface)', stroke: 'var(--sig-fail)', 'stroke-width': '1.6'
    }));

    // X-axis labels
    [
      { x: xOf(-15), label: '−15s' },
      { x: xOf(0), label: '0s (onset)' },
      { x: xOf(7.5), label: '+7.5s' },
      { x: xOf(15), label: '+15s' },
      { x: xOf(30), label: '+30s' },
      { x: xMiss, label: '+∞' }
    ].forEach(tk => {
      svg.appendChild(svgEl('text', { x: tk.x.toFixed(1), y: yBot + 17, 'text-anchor': 'middle', class: 'twa-svg-tick' }, tk.label));
    });

    // Interactive draggable amber handle group
    const cursorLine = svgEl('line', { y1: yTop, y2: yBot, stroke: 'var(--ink)', 'stroke-width': '1.4', 'stroke-dasharray': '2 2' });
    const dragGroup = svgEl('g', { class: 'twa-drag-handle' });
    const dragHit = svgEl('circle', { r: '18', fill: 'transparent' });
    const cursorHalo = svgEl('circle', { class: 'twa-drag-halo', r: '10', fill: 'var(--sig-anchor, #c4760a)', opacity: '0.26' });
    const cursorDot = svgEl('circle', { r: '5.5', fill: 'var(--sig-anchor, #c4760a)', stroke: '#ffffff', 'stroke-width': '2' });
    dragGroup.append(dragHit, cursorHalo, cursorDot);
    const cursorLabelBg = svgEl('rect', { width: '68', height: '19', rx: '5', class: 'twa-svg-live-bg', 'pointer-events': 'none' });
    const cursorLabel = svgEl('text', { 'text-anchor': 'middle', class: 'twa-svg-live', 'pointer-events': 'none' });
    svg.append(cursorLine, dragGroup, cursorLabelBg, cursorLabel);

    // Slider
    const sliderRow = el('div', { className: 'twa-slider-row' });
    const sliderLabel = el('label', { for: 'twa-dt-slider', className: 'twa-slider-label' }, 'Alarm offset from onset (drag amber handle or slide)');
    const slider = el('input', {
      id: 'twa-dt-slider', type: 'range', min: String(dtMin), max: String(dtMax), step: '0.5', value: String(currentDt),
      className: 'twa-slider', 'aria-label': 'Alarm offset delta t in seconds'
    });
    slider.addEventListener('input', () => {
      isMissed = false;
      currentDt = parseFloat(slider.value);
      updateView();
    });
    sliderRow.append(sliderLabel, slider);

    // Direct SVG pointer dragging synced bidirectionally with slider & preset pills
    let isDraggingSvg = false;
    const setFromClientX = clientX => {
      const rect = svg.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const svgX = ((clientX - rect.left) / rect.width) * W;
      if (svgX >= xR + 20) {
        isMissed = true;
        currentDt = dtMax;
        slider.value = String(dtMax);
      } else {
        const clampedX = Math.max(xL, Math.min(xR, svgX));
        const rawDt = dtMin + ((clampedX - xL) / (xR - xL)) * (dtMax - dtMin);
        const snappedDt = Math.max(dtMin, Math.min(dtMax, Math.round(rawDt * 2) / 2));
        isMissed = false;
        currentDt = snappedDt;
        slider.value = String(snappedDt);
      }
      updateView();
    };

    svg.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      isDraggingSvg = true;
      svg.classList.add('is-dragging');
      if (typeof svg.setPointerCapture === 'function') {
        try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      }
      setFromClientX(e.clientX);
    });
    svg.addEventListener('pointermove', e => {
      if (!isDraggingSvg) return;
      setFromClientX(e.clientX);
    });
    const endSvgDrag = e => {
      if (!isDraggingSvg) return;
      isDraggingSvg = false;
      svg.classList.remove('is-dragging');
      if (typeof svg.releasePointerCapture === 'function') {
        try { svg.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };
    svg.addEventListener('pointerup', endSvgDrag);
    svg.addEventListener('pointercancel', endSvgDrag);

    // Readout bar
    const readoutBar = el('div', { className: 'twa-readout-bar', 'aria-live': 'polite' });

    function updateView() {
      const w = isMissed ? 0 : twa(currentDt);
      const cx = isMissed ? xMiss : xOf(currentDt);
      const cy = isMissed ? yBot : yOf(w);

      cursorLine.setAttribute('x1', cx.toFixed(1));
      cursorLine.setAttribute('x2', cx.toFixed(1));
      cursorLine.setAttribute('y1', Math.max(yTop, cy).toFixed(1));
      dragHit.setAttribute('cx', cx.toFixed(1));
      dragHit.setAttribute('cy', cy.toFixed(1));
      cursorHalo.setAttribute('cx', cx.toFixed(1));
      cursorHalo.setAttribute('cy', cy.toFixed(1));
      cursorHalo.setAttribute('fill', isMissed ? 'var(--sig-fail)' : 'var(--sig-anchor, #c4760a)');
      cursorDot.setAttribute('cx', cx.toFixed(1));
      cursorDot.setAttribute('cy', cy.toFixed(1));
      cursorDot.setAttribute('fill', isMissed ? 'var(--sig-fail)' : 'var(--sig-anchor, #c4760a)');

      const labelX = Math.max(xL + 35, Math.min(xMiss - 18, cx));
      const labelY = Math.max(18, cy - 17);
      cursorLabelBg.setAttribute('x', (labelX - 34).toFixed(1));
      cursorLabelBg.setAttribute('y', (labelY - 13).toFixed(1));
      cursorLabel.setAttribute('x', labelX.toFixed(1));
      cursorLabel.setAttribute('y', labelY.toFixed(1));
      cursorLabel.textContent = isMissed ? 'w = 0.000' : `w = ${w.toFixed(3)}`;

      presetBtns.forEach(p => {
        const active = (isMissed && p.missed) || (!isMissed && !p.missed && Math.abs(currentDt - p.dt) < 0.05);
        p.btn.classList.toggle('is-active', active);
        p.btn.setAttribute('aria-pressed', String(active));
      });

      let status = 'Late alarm (weight < 0.50)';
      let cls = 'is-late';
      if (isMissed) {
        status = 'Missed (weight = 0)';
        cls = 'is-fail';
      } else if (Math.abs(currentDt) <= 2) {
        status = 'Near onset (weight ≥ 0.98)';
        cls = 'is-rec';
      } else if (currentDt < 0 && w >= 0.5) {
        status = `Early within −${TAU} s (weight ≥ 0.50)`;
        cls = 'is-rec';
      } else if (currentDt < 0) {
        status = 'Early false-lead risk';
        cls = 'is-anchor';
      } else if (w >= 0.5) {
        status = `Within +${TAU} s (weight ≥ 0.50)`;
        cls = 'is-rec';
      }

      const dtStr = isMissed ? 'Missed' : `${currentDt > 0 ? '+' : currentDt < 0 ? '−' : ''}${Math.abs(currentDt).toFixed(1)} s`;
      readoutBar.innerHTML = '';
      readoutBar.append(
        el('div', { className: 'twa-metric' }, [el('span', {}, 'Alarm offset'), el('strong', {}, dtStr)].reduce((frag, c) => (frag.appendChild(c), frag), document.createDocumentFragment())),
        el('div', { className: 'twa-metric' }, [el('span', {}, 'Timing weight'), el('strong', {}, w.toFixed(3))].reduce((frag, c) => (frag.appendChild(c), frag), document.createDocumentFragment())),
        el('span', { className: `twa-pill ${cls}` }, status)
      );
    }

    updateView();
    wrap.append(head, presetRow, svg, sliderRow, readoutBar);
    mount.innerHTML = '';
    mount.appendChild(wrap);
  }

  // --- 3. Research Q&A 02: Paired Astra vs. Runner-Up Capability Comparison (0-40% scale) ---
  function mountQa2Capability() {
    const mount = document.getElementById('qa2-capability-mount');
    if (!mount || !Array.isArray(DATA.TRACK2_CAPABILITIES) || !Array.isArray(DATA.TRACK2_METHODS)) return;

    const astra = DATA.TRACK2_METHODS.find(m => m.id === 'astra');
    const others = DATA.TRACK2_METHODS.filter(m => m.id !== 'astra');
    if (!astra) return;

    const MAX_SCALE = 40;
    const container = el('div', { className: 'qa2-chart' });

    const head = el('div', { className: 'qa2-head' });
    head.append(
      el('div', { className: 'qa-vis-title' }, 'Astra vs. strongest runner-up by capability (Stage SR, 0–40% scale)'),
      el('div', { className: 'qa2-legend' }, [
        el('span', { className: 'qa2-leg' }, [el('i', { style: 'background:var(--ser-astra)' }), document.createTextNode('Astra (physical clock)')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
        el('span', { className: 'qa2-leg' }, [el('i', { className: 'is-dashed-swatch' }), document.createTextNode('Astra (paused physics 38.1%)')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
        el('span', { className: 'qa2-leg' }, [el('i', { style: 'background:var(--ser-sft)' }), document.createTextNode('Best other method')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
      ].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
    );

    const axisRow = el('div', { className: 'qa2-axis-row', 'aria-hidden': 'true' });
    axisRow.appendChild(el('span', { className: 'qa2-axis-spacer' }));
    const axisTicks = el('div', { className: 'qa2-axis-ticks' });
    ['0%', '10%', '20%', '30%', '40%'].forEach(t => axisTicks.appendChild(el('span', {}, t)));
    axisRow.appendChild(axisTicks);

    const rowsWrap = el('div', { className: 'qa2-rows' });
    DATA.TRACK2_CAPABILITIES.forEach(cap => {
      const aVal = astra[cap.key];
      let runner = others[0];
      others.forEach(m => {
        if (m[cap.key] > runner[cap.key]) runner = m;
      });
      const rVal = runner[cap.key];
      const isTimely = cap.key === 'timely';

      const row = el('div', { className: `qa2-row${isTimely ? ' is-timely' : ''}` });
      const labelCol = el('div', { className: 'qa2-cap-label' });
      labelCol.append(
        el('strong', {}, cap.shortLabel),
        el('span', {}, `n = ${cap.n}`)
      );

      const barsCol = el('div', { className: 'qa2-bars-col' });
      // Subtle gridlines at 25%, 50%, 75% (10%, 20%, 30%)
      barsCol.append(
        el('i', { className: 'qa2-grid-line', style: 'left:25%' }),
        el('i', { className: 'qa2-grid-line', style: 'left:50%' }),
        el('i', { className: 'qa2-grid-line', style: 'left:75%' })
      );

      // Bar 1: Astra
      const aLine = el('div', { className: 'qa2-bar-line' });
      const aTrack = el('div', { className: 'qa2-bar-track' });
      if (isTimely && astra.timelyPaused) {
        aTrack.appendChild(el('span', {
          className: 'qa2-ghost-fill',
          style: `width:${((astra.timelyPaused / MAX_SCALE) * 100).toFixed(2)}%`,
          title: `Astra with physics paused during reasoning: ${astra.timelyPaused.toFixed(1)}% (${astra.timelyPausedRatio})`
        }));
      }
      aTrack.appendChild(el('span', {
        className: `qa2-bar-fill ${isTimely ? 'is-fail' : 'is-astra'}`,
        style: `width:${Math.max(isTimely ? 1.5 : 0, (aVal / MAX_SCALE) * 100).toFixed(2)}%`
      }));
      const aValText = isTimely
        ? `Astra 0.0% physical (38.1% paused)`
        : `Astra ${aVal.toFixed(1)}%`;
      aLine.append(aTrack, el('span', { className: `qa2-bar-val${isTimely ? ' is-fail' : ''}` }, aValText));

      // Bar 2: Runner-up
      const rLine = el('div', { className: 'qa2-bar-line' });
      const rTrack = el('div', { className: 'qa2-bar-track' });
      rTrack.appendChild(el('span', {
        className: 'qa2-bar-fill is-runner',
        style: `width:${((rVal / MAX_SCALE) * 100).toFixed(2)}%`
      }));
      const rFill = rTrack.lastChild;
      rFill.style.background = `var(${runner.colorVar || '--ser-source'})`;
      rLine.append(rTrack, el('span', { className: 'qa2-bar-val is-muted' }, `${runner.name} ${rVal.toFixed(1)}%`));

      barsCol.append(aLine, rLine);
      row.append(labelCol, barsCol);
      rowsWrap.appendChild(row);
    });

    const note = el('p', { className: 'qa2-note' },
      'Clock-freeze gap: on 21 timely-intervention cases, Astra succeeds on 8/21 (38.1%) when simulation physics pauses during VLM reasoning, collapsing to 0/21 (0.0%) under real physical time.'
    );

    // Compact Interactive 0.6 s Real-Clock vs. Paused-Physics Race Simulator
    const raceBox = el('div', { className: 'qa2-race-box' });
    const raceHead = el('div', { className: 'qa2-race-head' });
    const raceTitle = el('div', { className: 'qa2-race-title' }, [
      el('strong', {}, '0.6 s Real-Clock vs. Paused-Physics Simulator'),
      el('span', {}, 'Target escapes physical window while API VLM is still reasoning')
    ]);
    const raceActions = el('div', { className: 'qa2-race-actions' });
    const raceTimer = el('span', { className: 'qa2-race-timer' }, '0.00 s');
    const raceBtn = el('button', { type: 'button', className: 'qa2-race-btn' }, 'Run 0.6 s Race');
    raceActions.append(raceTimer, raceBtn);
    raceHead.append(raceTitle, raceActions);

    const raceTracks = el('div', { className: 'qa2-race-tracks', 'aria-live': 'polite' });

    const realLane = el('div', { className: 'qa2-race-lane' });
    const realRail = el('div', { className: 'qa2-race-rail' });
    const realGate = el('span', { className: 'qa2-race-gate' });
    const realAgent = el('span', { className: 'qa2-race-agent' });
    const realTarget = el('span', { className: 'qa2-race-target' });
    const realStatus = el('span', { className: 'qa2-race-status is-fail' }, '0/21 · Escaped');
    realRail.append(realGate, realAgent, realTarget);
    realLane.append(el('span', { className: 'qa2-race-label' }, 'Real clock (API)'), realRail, realStatus);

    const simLane = el('div', { className: 'qa2-race-lane' });
    const simRail = el('div', { className: 'qa2-race-rail' });
    const simGate = el('span', { className: 'qa2-race-gate' });
    const simAgent = el('span', { className: 'qa2-race-agent is-paused-sim' });
    const simTarget = el('span', { className: 'qa2-race-target' });
    const simStatus = el('span', { className: 'qa2-race-status is-rec' }, '8/21 = 38.1%');
    simRail.append(simGate, simAgent, simTarget);
    simLane.append(el('span', { className: 'qa2-race-label' }, 'Paused physics'), simRail, simStatus);

    raceTracks.append(realLane, simLane);
    raceBox.append(raceHead, raceTracks);

    let raceFrame = 0;
    let raceVisible = true;
    const RACE_MS = 600;

    function setRaceState(p, running) {
      const clamped = Math.max(0, Math.min(1, p));
      raceTimer.textContent = `${(clamped * 0.6).toFixed(2)} s`;
      // Real clock: target moves from 48% -> 94% past the 72% gate; Astra only reaches 20% while reasoning
      const realTargetX = 48 + clamped * 46;
      const realAgentW = clamped * 20;
      realTarget.style.left = `${realTargetX.toFixed(1)}%`;
      realAgent.style.width = `${realAgentW.toFixed(1)}%`;
      const escaped = realTargetX > 72;
      realTarget.classList.toggle('is-escaped', escaped);

      // Paused physics: target stays frozen at 48%; Astra reaches 48% and intercepts
      simTarget.style.left = '48.0%';
      simAgent.style.width = `${(clamped * 48).toFixed(1)}%`;

      if (running && clamped < 1) {
        realStatus.textContent = 'Reasoning...';
        realStatus.className = 'qa2-race-status is-muted';
        simStatus.textContent = 'Clock paused...';
        simStatus.className = 'qa2-race-status is-muted';
      } else {
        realStatus.textContent = '0/21 · Escaped';
        realStatus.className = 'qa2-race-status is-fail';
        simStatus.textContent = '8/21 = 38.1%';
        simStatus.className = 'qa2-race-status is-rec';
      }
    }

    function stopRace() {
      if (raceFrame) {
        cancelAnimationFrame(raceFrame);
        raceFrame = 0;
      }
    }

    raceBtn.addEventListener('click', () => {
      stopRace();
      if (reducedMotion.matches || !raceVisible || document.hidden) {
        setRaceState(1, false);
        return;
      }
      const start = performance.now();
      const step = now => {
        if (!raceVisible || document.hidden || reducedMotion.matches) {
          stopRace();
          setRaceState(1, false);
          return;
        }
        const p = Math.min(1, (now - start) / RACE_MS);
        setRaceState(p, true);
        if (p < 1) {
          raceFrame = requestAnimationFrame(step);
        } else {
          raceFrame = 0;
          setRaceState(1, false);
        }
      };
      setRaceState(0, true);
      raceFrame = requestAnimationFrame(step);
    });

    if ('IntersectionObserver' in window) {
      const raceObs = new IntersectionObserver(entries => {
        raceVisible = entries.some(e => e.isIntersecting);
        if (!raceVisible) stopRace();
      }, { threshold: 0.05 });
      raceObs.observe(raceBox);
    }
    setRaceState(1, false);

    container.append(head, axisRow, rowsWrap, raceBox, note);
    mount.innerHTML = '';
    mount.appendChild(container);
  }

  // --- 4. Research Q&A 03: Linear Takeover Offset SVG + Same-Alarm Chunk Truncation Toggle ---
  function mountQa3OffsetAndChunk() {
    const offsetMount = document.getElementById('qa3-offset-mount');
    const chunkMount = document.getElementById('qa3-chunk-mount');
    const offsetData = DATA.QNA_OFFSET;
    if (!offsetData) return;

    if (offsetMount) {
      const sft = offsetData.sft;
      const astra = offsetData.astra;
      const compact = narrowChart.matches;
      const W = compact ? 332 : 540, H = 210;
      const xL = compact ? 38 : 56, xR = W - (compact ? 20 : 38), yTop = 26, yBot = 166;
      const xOf = t => xL + ((t + 2) / 4) * (xR - xL); // strictly linear [-2..+2]
      const yOf = sr => yBot - (sr / 20) * (yBot - yTop);

      const offsets = [-2, -1, -0.5, 0, 0.5, 1, 2];
      let selectedOffset = Number(offsetMount.dataset.offset || 0);

      const wrap = el('div', { className: 'qa3-offset' });
      const head = el('div', { className: 'qa3-head' });
      head.append(
        el('div', { className: 'qa-vis-title' }, 'Local repair (%) by takeover offset (−2 s to +2 s)'),
        el('div', { className: 'qa3-legend' }, [
          el('span', {}, [el('i', { style: 'background:var(--ser-sft)' }), document.createTextNode(`Recovery-SFT (${sft.trialsPerOffset} trials/offset)`)].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
          el('span', {}, [el('i', { style: 'background:var(--ser-astra)' }), document.createTextNode(`Astra (${astra.trialsPerOffset} trials/offset)`)].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
        ].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
      );

      const svg = svgEl('svg', { class: 'qa3-svg', viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Linear-scale takeover offset curve from minus 2 to plus 2 seconds' });

      // Horizontal gridlines 0, 5, 10, 15, 20%
      [0, 5, 10, 15, 20].forEach(pct => {
        const y = yOf(pct);
        svg.appendChild(svgEl('line', { x1: xL, y1: y, x2: xR, y2: y, class: pct === 0 ? 'geo-axis' : 'geo-grid' }));
        svg.appendChild(svgEl('text', { x: xL - 8, y: y + 4, 'text-anchor': 'end', class: 'twa-svg-tick' }, `${pct}%`));
      });

      // Linear X-ticks + onset marker
      offsets.forEach(t => {
        const x = xOf(t);
        const isZero = t === 0;
        svg.appendChild(svgEl('line', {
          x1: x.toFixed(1), y1: yTop, x2: x.toFixed(1), y2: yBot,
          stroke: isZero ? 'var(--sig-anchor)' : 'var(--diag-grid)',
          'stroke-width': isZero ? '1.4' : '1',
          'stroke-dasharray': isZero ? '4 3' : null
        }));
        const label = t === 0 ? (compact ? '0' : '0s (onset)') : `${t > 0 ? '+' : '−'}${Math.abs(t)}${compact ? '' : 's'}`;
        svg.appendChild(svgEl('text', {
          x: x.toFixed(1), y: yBot + 17, 'text-anchor': 'middle',
          class: isZero ? 'qa3-onset-tick' : 'twa-svg-tick'
        }, label));
      });
      svg.appendChild(svgEl('text', { x: ((xL + xR) / 2).toFixed(1), y: H - 7, 'text-anchor': 'middle', class: 'svg-axis-label' }, compact ? 'Takeover offset from onset (s)' : 'Takeover offset relative to failure onset (linear seconds)'));

      // Polylines
      const sftPts = sft.points.map(pt => `${xOf(pt.offset).toFixed(1)},${yOf(pt.sr).toFixed(1)}`).join(' ');
      const astraPts = astra.points.map(pt => `${xOf(pt.offset).toFixed(1)},${yOf(pt.sr).toFixed(1)}`).join(' ');
      svg.appendChild(svgEl('polyline', { fill: 'none', stroke: 'var(--ser-sft)', 'stroke-width': '2.4', points: sftPts }));
      svg.appendChild(svgEl('polyline', { fill: 'none', stroke: 'var(--ser-astra)', 'stroke-width': '2.4', points: astraPts }));

      // Active vertical cursor
      const activeGuide = svgEl('line', { y1: yTop - 4, y2: yBot, stroke: 'var(--ink)', 'stroke-width': '1.2', opacity: '0.45' });
      svg.appendChild(activeGuide);

      const nodeMap = new Map();
      const sftMap = new Map(sft.points.map(p => [p.offset, p.sr]));
      const astraMap = new Map(astra.points.map(p => [p.offset, p.sr]));

      sft.points.forEach(pt => {
        const c = svgEl('circle', {
          cx: xOf(pt.offset).toFixed(1), cy: yOf(pt.sr).toFixed(1), r: pt.offset === 0 ? '5' : '4',
          fill: 'var(--ser-sft)', stroke: 'var(--surface)', 'stroke-width': '1.6'
        });
        svg.appendChild(c);
        nodeMap.set(`sft:${pt.offset}`, c);
      });
      astra.points.forEach(pt => {
        const c = svgEl('circle', {
          cx: xOf(pt.offset).toFixed(1), cy: yOf(pt.sr).toFixed(1), r: pt.offset === 0 ? '5' : '4',
          fill: 'var(--ser-astra)', stroke: 'var(--surface)', 'stroke-width': '1.6'
        });
        svg.appendChild(c);
        nodeMap.set(`astra:${pt.offset}`, c);
      });

      // Interactive hit columns for each offset
      offsets.forEach((t, i) => {
        const x = xOf(t);
        const left = i === 0 ? x - 18 : (xOf(offsets[i - 1]) + x) / 2;
        const right = i === offsets.length - 1 ? x + 18 : (x + xOf(offsets[i + 1])) / 2;
        const hit = svgEl('rect', {
          x: left, y: yTop, width: right - left, height: yBot - yTop + 18,
          fill: 'transparent', style: 'cursor:pointer', tabindex: '0', role: 'button',
          'aria-label': `Inspect offset ${t} seconds`
        });
        const select = () => { selectedOffset = t; updateOffsetReadout(); };
        hit.addEventListener('mouseenter', select);
        hit.addEventListener('focus', select);
        hit.addEventListener('click', select);
        hit.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); }
        });
        svg.appendChild(hit);
      });

      const readout = el('div', { className: 'qa3-readout', 'aria-live': 'polite' });

      function updateOffsetReadout() {
        offsetMount.dataset.offset = selectedOffset;
        activeGuide.setAttribute('x1', xOf(selectedOffset).toFixed(1));
        activeGuide.setAttribute('x2', xOf(selectedOffset).toFixed(1));
        offsets.forEach(t => {
          const sEl = nodeMap.get(`sft:${t}`);
          const aEl = nodeMap.get(`astra:${t}`);
          if (sEl) sEl.setAttribute('r', t === selectedOffset ? '6.2' : t === 0 ? '4.8' : '3.8');
          if (aEl) aEl.setAttribute('r', t === selectedOffset ? '6.2' : t === 0 ? '4.8' : '3.8');
        });
        const sVal = sftMap.get(selectedOffset);
        const aVal = astraMap.get(selectedOffset);
        const tLabel = selectedOffset === 0 ? 'Onset (0.0 s)' : `${selectedOffset > 0 ? '+' : '−'}${Math.abs(selectedOffset)} s`;
        readout.innerHTML = '';
        readout.append(
          el('strong', {}, tLabel),
          el('span', { className: 'qa3-r-item is-sft' }, `Recovery-SFT: ${sVal !== undefined ? `${sVal.toFixed(1)}%` : '—'}`),
          el('span', { className: 'qa3-r-item is-astra' }, `Astra: ${aVal !== undefined ? `${aVal.toFixed(1)}%` : '—'}`)
        );
      }

      updateOffsetReadout();
      wrap.append(head, svg, readout);
      offsetMount.innerHTML = '';
      offsetMount.appendChild(wrap);
    }

    if (chunkMount && offsetData.chunkTruncation) {
      const ct = offsetData.chunkTruncation;
      let mode = 'wait'; // 'wait' | 'truncate'
      let chunkFrame = 0;
      let chunkVisible = true;

      const wrap = el('div', { className: 'qa3-chunk' });
      const head = el('div', { className: 'qa3-head' });
      head.appendChild(el('div', { className: 'qa-vis-title' }, 'Same-alarm action-chunk truncation'));

      const controls = el('div', { className: 'qa3-controls' });
      const toggle = el('div', { className: 'fig2-scale-toggle', role: 'group', 'aria-label': 'Action chunk handling at alarm' });
      const btnWait = el('button', { type: 'button', className: 'fig2-seg-btn is-active', 'aria-pressed': 'true' }, 'Wait for Chunk');
      const btnTrunc = el('button', { type: 'button', className: 'fig2-seg-btn', 'aria-pressed': 'false' }, 'Truncate at Alarm');
      toggle.append(btnWait, btnTrunc);

      const btnAlarm = el('button', { type: 'button', className: 'qa3-sim-btn' }, 'Trigger BGR Alarm');
      controls.append(toggle, btnAlarm);
      head.appendChild(controls);

      const svg = svgEl('svg', { className: 'qa3-chunk-svg', viewBox: '0 0 540 132', role: 'img', 'aria-label': 'Action chunk execution timeline comparing waiting for chunk versus truncating at alarm' });
      const note = el('p', { className: 'qa3-chunk-note', 'aria-live': 'polite' });

      // Static scaffold + dynamic animated nodes
      svg.appendChild(svgEl('rect', {
        x: '115', y: '22', width: '180', height: '74', rx: '6',
        fill: 'var(--sig-rec-bg)', stroke: 'var(--sig-rec)', 'stroke-width': '1', 'stroke-dasharray': '3 3', opacity: '0.85'
      }));
      svg.appendChild(svgEl('text', { x: '205', y: '16', 'text-anchor': 'middle', class: 'qa3-zone-label' }, 'Recoverable physical window'));
      svg.appendChild(svgEl('line', { x1: '36', y1: '62', x2: '504', y2: '62', class: 'geo-axis' }));
      svg.appendChild(svgEl('line', { x1: '58', y1: '36', x2: '58', y2: '88', stroke: 'var(--sig-pre)', 'stroke-width': '1.2' }));
      svg.appendChild(svgEl('text', { x: '58', y: '104', 'text-anchor': 'middle', class: 'svg-axis-label' }, 'Source query'));
      svg.appendChild(svgEl('line', { x1: '140', y1: '34', x2: '140', y2: '88', stroke: 'var(--sig-anchor)', 'stroke-width': '1.5', 'stroke-dasharray': '3 3' }));
      svg.appendChild(svgEl('text', { x: '140', y: '104', 'text-anchor': 'middle', fill: 'var(--sig-anchor)', class: 'twa-svg-tick' }, 'Onset'));

      const prefixRect = svgEl('rect', { x: '58', y: '48', width: '157', height: '24', rx: '4', fill: 'var(--surface-tint)', stroke: 'var(--sig-pre)', 'stroke-width': '1.3' });
      const postRect = svgEl('rect', { x: '215', y: '48', width: '165', height: '24', rx: '4' });
      const postText = svgEl('text', { x: '297', y: '64', 'text-anchor': 'middle', class: 'qa3-bar-text' });
      const tailRect = svgEl('rect', { x: '384', y: '48', width: '112', height: '24', rx: '4' });
      const tailText = svgEl('text', { x: '440', y: '64', 'text-anchor': 'middle', class: 'qa3-bar-text' });
      const alarmLine = svgEl('line', { x1: '215', y1: '28', x2: '215', y2: '94', stroke: 'var(--accent)', 'stroke-width': '2' });
      const alarmBeacon = svgEl('circle', { cx: '215', cy: '60', r: '10', fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2', class: 'qa3-alarm-beacon' });
      const alarmLabel = svgEl('text', { x: '215', y: '118', 'text-anchor': 'middle', fill: 'var(--accent)', class: 'qa3-alarm-tick' }, 'BGR alarm');
      const playhead = svgEl('line', { x1: '58', y1: '34', x2: '58', y2: '88', stroke: 'var(--ink)', 'stroke-width': '1.6', opacity: '0' });

      svg.append(prefixRect, postRect, postText, tailRect, tailText, alarmLine, alarmBeacon, alarmLabel, playhead);

      function stopChunkAnim() {
        if (chunkFrame) {
          cancelAnimationFrame(chunkFrame);
          chunkFrame = 0;
        }
      }

      function applyChunkProgress(p, animateSweep) {
        const isTrunc = mode === 'truncate';
        const preW = animateSweep ? Math.min(157, Math.max(0, p * 438)) : 157;
        prefixRect.setAttribute('width', preW.toFixed(1));

        const afterAlarm = animateSweep ? Math.max(0, (p * 438 - 157) / 281) : 1;
        const postTargetW = isTrunc ? 176 : 165;
        const curPostW = postTargetW * Math.min(1, afterAlarm * 1.45);
        postRect.setAttribute('width', curPostW.toFixed(1));
        postText.setAttribute('opacity', curPostW > 45 ? '1' : '0');

        const tailReady = afterAlarm > 0.65;
        tailRect.setAttribute('opacity', tailReady ? '1' : '0');
        tailText.setAttribute('opacity', tailReady ? '1' : '0');

        if (animateSweep && p > 0.01 && p < 0.99) {
          const px = 58 + p * 438;
          playhead.setAttribute('x1', px.toFixed(1));
          playhead.setAttribute('x2', px.toFixed(1));
          playhead.setAttribute('opacity', '0.85');
        } else {
          playhead.setAttribute('opacity', '0');
        }
      }

      function renderChunk(animateSweep = false) {
        const isTrunc = mode === 'truncate';
        btnWait.classList.toggle('is-active', !isTrunc);
        btnWait.setAttribute('aria-pressed', String(!isTrunc));
        btnTrunc.classList.toggle('is-active', isTrunc);
        btnTrunc.setAttribute('aria-pressed', String(isTrunc));

        if (!isTrunc) {
          postRect.setAttribute('fill', 'var(--sig-fail-bg)');
          postRect.setAttribute('stroke', 'var(--sig-fail)');
          postRect.setAttribute('stroke-width', '1.5');
          postText.setAttribute('x', '297');
          postText.setAttribute('fill', 'var(--sig-fail)');
          postText.textContent = 'Stale chunk finishes';

          tailRect.setAttribute('x', '384');
          tailRect.setAttribute('width', '112');
          tailRect.setAttribute('fill', 'var(--sig-fail-bg)');
          tailRect.setAttribute('stroke', 'var(--sig-fail)');
          tailRect.setAttribute('stroke-width', '1.2');
          tailRect.setAttribute('stroke-dasharray', '3 2');
          tailText.setAttribute('fill', 'var(--sig-fail)');
          tailText.setAttribute('class', 'qa3-bar-text');
          tailText.textContent = 'Too late ×';
          note.textContent = `Wait for chunk: committed open-loop actions keep executing past the ${ct.detector} alarm, pushing physical takeover outside the recoverable window.`;
        } else {
          postRect.setAttribute('fill', 'var(--sig-rec-bg)');
          postRect.setAttribute('stroke', 'var(--sig-rec)');
          postRect.setAttribute('stroke-width', '1.6');
          postText.setAttribute('x', '303');
          postText.setAttribute('fill', 'var(--sig-rec)');
          postText.textContent = 'Re-query source ✓';

          tailRect.setAttribute('x', '396');
          tailRect.setAttribute('width', '88');
          tailRect.setAttribute('fill', 'none');
          tailRect.setAttribute('stroke', 'var(--line-strong)');
          tailRect.setAttribute('stroke-width', '1');
          tailRect.setAttribute('stroke-dasharray', '3 3');
          tailText.setAttribute('fill', 'var(--ink-muted)');
          tailText.setAttribute('class', 'svg-axis-label');
          tailText.textContent = 'Discarded';
          note.textContent = `Truncate at alarm: across ${ct.matchedAlarms} matched ${ct.detector} alarms in ${ct.env}, ${ct.truncationRescued}/${ct.separateRecovererRescued} failures rescued by a separate recoverer also succeed simply by truncating the chunk and re-querying the source policy.`;
        }

        stopChunkAnim();
        if (!animateSweep || reducedMotion.matches || !chunkVisible || document.hidden) {
          applyChunkProgress(1, false);
          return;
        }

        let alarmPulsed = false;
        const start = performance.now();
        const DUR = 1100;
        const step = now => {
          if (!chunkVisible || document.hidden || reducedMotion.matches) {
            stopChunkAnim();
            applyChunkProgress(1, false);
            return;
          }
          const p = Math.min(1, (now - start) / DUR);
          applyChunkProgress(p, true);
          if (!alarmPulsed && p >= 0.355) {
            alarmPulsed = true;
            alarmBeacon.classList.remove('is-pulsing');
            void alarmBeacon.getBoundingClientRect();
            alarmBeacon.classList.add('is-pulsing');
          }
          if (p < 1) {
            chunkFrame = requestAnimationFrame(step);
          } else {
            chunkFrame = 0;
            applyChunkProgress(1, false);
          }
        };
        applyChunkProgress(0, true);
        chunkFrame = requestAnimationFrame(step);
      }

      if ('IntersectionObserver' in window) {
        const chunkObs = new IntersectionObserver(entries => {
          chunkVisible = entries.some(e => e.isIntersecting);
          if (!chunkVisible) {
            stopChunkAnim();
            applyChunkProgress(1, false);
          }
        }, { threshold: 0.05 });
        chunkObs.observe(wrap);
      }

      btnWait.addEventListener('click', () => { mode = 'wait'; renderChunk(false); });
      btnTrunc.addEventListener('click', () => { mode = 'truncate'; renderChunk(false); });
      btnAlarm.addEventListener('click', () => { renderChunk(true); });

      renderChunk(false);
      wrap.append(head, svg, note);
      chunkMount.innerHTML = '';
      chunkMount.appendChild(wrap);
    }
  }

  // --- 5. Research Q&A 04: Proportional Handoff Bottleneck Sankey / Flow SVG ---
  let funnelObserver;
  function mountQa4Funnel() {
    const mount = document.getElementById('qa4-funnel-mount');
    const f = DATA.HANDOFF_FUNNEL;
    if (!mount || !f) return;

    const wrap = el('div', { className: 'qa4-funnel' });
    wrap.appendChild(el('div', { className: 'qa-vis-title' }, 'Handoff bottleneck flow by Astra'));

    const compact = narrowChart.matches;
    const W = compact ? 340 : 600, H = 228;
    const svg = svgEl('svg', { class: 'qa4-sankey-svg', viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Proportional Sankey flow of 750 cases through Astra stage repair and handoff back to source policy' });

    const totalH = compact ? 148 : 166;
    const y0 = compact ? 48 : 28;
    const scale = totalH / f.totalCases;
    const hRep = f.repaired * scale;
    const hUnrep = f.unrepaired * scale;
    const gap1 = 12;

    // Col 1: 750 total
    const c1x = compact ? 8 : 16, c1w = compact ? 10 : 14;
    // Col 2: 248 repaired (top), 502 unrepaired (bottom)
    const c2x = compact ? 82 : 142, c2w = c1w;
    const yRep2 = y0;
    const yUnrep2 = y0 + hRep + gap1;
    const hFin = f.finishAtHandoff * scale;
    const hHand = f.handedBack * scale;

    // Col 3: 193 handed back to π_src
    const c3x = compact ? 150 : 282, c3w = c1w;
    const yHand3 = compact ? 94 : 64;

    // Col 4: All 3 terminal outcomes aligned cleanly with 160px label room on right
    const c4x = compact ? 210 : 424, c4w = c1w;
    const hComp = f.sourceCompletes * scale;
    const hFail = f.postHandoffFail * scale;
    const yFin4 = 24;
    const yComp4 = compact ? 82 : 58;
    const yFail4 = compact ? 144 : 96;

    const ribbonPath = (x1, y1Top, y1Bot, x2, y2Top, y2Bot) => {
      const mx = (x1 + x2) / 2;
      return `M ${x1},${y1Top.toFixed(1)} C ${mx},${y1Top.toFixed(1)} ${mx},${y2Top.toFixed(1)} ${x2},${y2Top.toFixed(1)} L ${x2},${y2Bot.toFixed(1)} C ${mx},${y2Bot.toFixed(1)} ${mx},${y1Bot.toFixed(1)} ${x1},${y1Bot.toFixed(1)} Z`;
    };

    const centerCurve = (x1, y1Top, y1Bot, x2, y2Top, y2Bot) => {
      const mx = (x1 + x2) / 2;
      const yc1 = (y1Top + y1Bot) / 2;
      const yc2 = (y2Top + y2Bot) / 2;
      return `M ${x1},${yc1.toFixed(1)} C ${mx},${yc1.toFixed(1)} ${mx},${yc2.toFixed(1)} ${x2},${yc2.toFixed(1)}`;
    };

    const summary = el('div', { className: 'qa4-funnel-summary', 'aria-live': 'polite' },
      `${f.totalCompletions} of ${f.totalCases} cases completed (${f.totalCompletionsPctOfTotal}%).`);

    const flows = [
      {
        d: ribbonPath(c1x + c1w, y0, y0 + hRep, c2x, yRep2, yRep2 + hRep),
        stream: centerCurve(c1x + c1w, y0, y0 + hRep, c2x, yRep2, yRep2 + hRep),
        fill: 'var(--ser-astra)', opacity: '0.24',
        info: `${f.repaired} Repaired at stage (${f.repairedPct}% of ${f.totalCases} cases)`
      },
      {
        d: ribbonPath(c1x + c1w, y0 + hRep, y0 + totalH, c2x, yUnrep2, yUnrep2 + hUnrep),
        stream: centerCurve(c1x + c1w, y0 + hRep, y0 + totalH, c2x, yUnrep2, yUnrep2 + hUnrep),
        fill: 'var(--sig-pre)', opacity: '0.16',
        info: `${f.unrepaired} Unrepaired at stage (${f.unrepairedPct}% of ${f.totalCases} cases)`
      },
      {
        d: ribbonPath(c2x + c2w, yRep2, yRep2 + hFin, c4x, yFin4, yFin4 + hFin),
        stream: centerCurve(c2x + c2w, yRep2, yRep2 + hFin, c4x, yFin4, yFin4 + hFin),
        fill: 'var(--sig-rec)', opacity: '0.32',
        info: `${f.finishAtHandoff} Finish at handoff (${f.finishAtHandoffPctOfRepaired}% of repaired · ${f.finishAtHandoffPctOfTotal}% of 750)`
      },
      {
        d: ribbonPath(c2x + c2w, yRep2 + hFin, yRep2 + hRep, c3x, yHand3, yHand3 + hHand),
        stream: centerCurve(c2x + c2w, yRep2 + hFin, yRep2 + hRep, c3x, yHand3, yHand3 + hHand),
        fill: 'var(--ser-astra)', opacity: '0.24',
        info: `${f.handedBack} Handed back to source policy (${f.handedBackPctOfTotal}% of 750)`
      },
      {
        d: ribbonPath(c3x + c3w, yHand3, yHand3 + hComp, c4x, yComp4, yComp4 + hComp),
        stream: centerCurve(c3x + c3w, yHand3, yHand3 + hComp, c4x, yComp4, yComp4 + hComp),
        fill: 'var(--sig-rec)', opacity: '0.36',
        info: `${f.sourceCompletes} Completed by source policy (${f.sourceCompletesPctOfHandedBack}% of handed-back runs)`
      },
      {
        d: ribbonPath(c3x + c3w, yHand3 + hComp, yHand3 + hHand, c4x, yFail4, yFail4 + hFail),
        stream: centerCurve(c3x + c3w, yHand3 + hComp, yHand3 + hHand, c4x, yFail4, yFail4 + hFail),
        fill: 'var(--sig-fail)', opacity: '0.26',
        info: `${f.postHandoffFail} Post-handoff failures (${f.postHandoffFailPctOfHandedBack}% of handed-back runs)`
      }
    ];

    flows.forEach(fl => {
      const p = svgEl('path', {
        d: fl.d, fill: fl.fill, opacity: fl.opacity,
        class: 'qa4-flow-ribbon', tabindex: '0', role: 'button', 'aria-label': fl.info
      });
      const show = () => { summary.textContent = fl.info; };
      p.addEventListener('mouseenter', show);
      p.addEventListener('focus', show);
      p.addEventListener('click', show);
      p.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
      });
      svg.appendChild(p);
      svg.appendChild(svgEl('path', {
        d: fl.stream, stroke: fl.fill, class: 'qa4-flow-stream'
      }));
    });

    // Nodes
    const nodes = [
      { x: c1x, y: y0, w: c1w, h: totalH, fill: 'var(--ink)' },
      { x: c2x, y: yRep2, w: c2w, h: hRep, fill: 'var(--ser-astra)' },
      { x: c2x, y: yUnrep2, w: c2w, h: hUnrep, fill: 'var(--sig-pre)' },
      { x: c3x, y: yHand3, w: c3w, h: hHand, fill: 'var(--ser-astra)' },
      { x: c4x, y: yFin4, w: c4w, h: hFin, fill: 'var(--sig-rec)' },
      { x: c4x, y: yComp4, w: c4w, h: hComp, fill: 'var(--sig-rec)' },
      { x: c4x, y: yFail4, w: c4w, h: hFail, fill: 'var(--sig-fail)' }
    ];
    nodes.forEach(n => {
      svg.appendChild(svgEl('rect', { x: n.x, y: n.y.toFixed(1), width: n.w, height: Math.max(4, n.h).toFixed(1), rx: '3', fill: n.fill }));
    });

    // Labels — terminal labels placed cleanly to the right of Col 4 bars with zero overlap (Inter text + JetBrains Mono numbers)
    const monoSpan = v => svgEl('tspan', { class: 'svg-mono' }, String(v));
    const labels = compact ? [
      { x: c1x, y: 36, parts: [monoSpan(f.totalCases), ' cases'], cls: 'qa4-lbl-strong' },
      { x: c2x, y: 36, parts: [monoSpan(f.repaired), ' repaired'], cls: 'qa4-lbl-astra' },
      { x: c2x + 18, y: 188, parts: [monoSpan(f.unrepaired), ' unrepaired'], cls: 'qa4-lbl-muted' },
      { x: c3x, y: 76, anchor: 'middle', parts: [monoSpan(f.handedBack), ' to source'], cls: 'qa4-lbl-astra' },
      { x: c4x + 16, y: yFin4 + 10, parts: [monoSpan(f.finishAtHandoff), ' at handoff'], cls: 'qa4-lbl-rec' },
      { x: c4x + 16, y: yComp4 + 11, parts: [monoSpan(f.sourceCompletes), ' completed'], cls: 'qa4-lbl-rec' },
      { x: c4x + 16, y: yFail4 + 16, parts: [monoSpan(f.postHandoffFail), ' failed'], cls: 'qa4-lbl-fail' }
    ] : [
      { x: c1x, y: y0 - 9, anchor: 'start', parts: [monoSpan(f.totalCases), ' Cases'], cls: 'qa4-lbl-strong' },
      { x: c2x + c2w / 2, y: yRep2 - 9, anchor: 'middle', parts: [monoSpan(f.repaired), ' Repaired (', monoSpan(`${f.repairedPct}%`), ')'], cls: 'qa4-lbl-astra' },
      { x: c2x + c2w + 8, y: yUnrep2 + hUnrep / 2 + 4, anchor: 'start', parts: [monoSpan(f.unrepaired), ' Unrepaired (', monoSpan(`${f.unrepairedPct}%`), ')'], cls: 'qa4-lbl-muted' },
      { x: c3x + c3w / 2, y: yHand3 - 10, anchor: 'middle', parts: [monoSpan(f.handedBack), ' Handed to source policy'], cls: 'qa4-lbl-astra' },
      { x: c4x + c4w + 8, y: yFin4 + hFin / 2 + 3.5, anchor: 'start', parts: [monoSpan(f.finishAtHandoff), ' Finish at handoff'], cls: 'qa4-lbl-rec' },
      { x: c4x + c4w + 8, y: yComp4 + hComp / 2 + 3.5, anchor: 'start', parts: [monoSpan(f.sourceCompletes), ' Complete (', monoSpan(`${f.sourceCompletesPctOfHandedBack}%`), ')'], cls: 'qa4-lbl-rec' },
      { x: c4x + c4w + 8, y: yFail4 + hFail / 2 + 3.5, anchor: 'start', parts: [monoSpan(f.postHandoffFail), ' Post-handoff fail'], cls: 'qa4-lbl-fail' }
    ];
    // Match each node label to its incoming ribbon, in the same order as nodes.
    const incoming = [null, flows[0], flows[1], flows[3], flows[2], flows[4], flows[5]];
    labels.forEach((lb, i) => {
      const label = svgEl('text', {
        x: lb.x, y: lb.y.toFixed(1), 'text-anchor': lb.anchor, class: `qa4-lbl ${lb.cls}`
      }, lb.parts);
      const flow = incoming[i];
      if (flow) {
        label.style.cursor = 'pointer';
        label.addEventListener('click', () => { summary.textContent = flow.info; });
      }
      svg.appendChild(label);
    });

    if ('IntersectionObserver' in window) {
      funnelObserver?.disconnect();
      funnelObserver = new IntersectionObserver(entries => {
        const vis = entries.some(e => e.isIntersecting);
        svg.classList.toggle('is-paused', !vis || document.hidden);
      }, { threshold: 0.05 });
      funnelObserver.observe(wrap);
    }

    wrap.append(svg, summary);
    mount.innerHTML = '';
    mount.appendChild(wrap);
  }

  // --- 5b. Research Q&A 04: Track 3 Counterfactual Environment Switcher (ManiSkill | RoboLab) ---
  function mountT3EnvSwitcher() {
    const t3Block = document.querySelector('.t3-pairs');
    if (!t3Block) return;

    const T3_ENVS = {
      maniskill: {
        label: 'ManiSkill',
        titleParts: ['Track 3 counterfactuals · π', el('sub', {}, '0.5'), ' OFF vs. +BGR ON'],
        meta: 'ManiSkill · BGR (3 rescues, 21 harms)',
        rescue: {
          task: 'Stack cube',
          speed: '',
          offSrc: 'static/videos/tracks/t3_rescue_off.mp4',
          offAria: 'Stack cube OFF baseline fails',
          offCap: 'OFF · × Fail',
          onSrc: 'static/videos/tracks/t3_rescue_on.mp4',
          onAria: 'Stack cube ON intervention rescues',
          onCap: 'ON · ✓ Pass'
        },
        harm: {
          task: 'Lift peg upright',
          speed: '',
          offSrc: 'static/videos/tracks/t3_harm_off.mp4',
          offAria: 'Lift peg upright OFF baseline succeeds',
          offCap: 'OFF · ✓ Pass',
          onSrc: 'static/videos/tracks/t3_harm_on.mp4',
          onAria: 'Lift peg upright ON intervention harms',
          onCap: 'ON · × Fail'
        }
      },
      robolab: {
        label: 'RoboLab',
        titleParts: ['Track 3 counterfactuals · RoboLab + BGR'],
        meta: 'RoboLab · BGR (3 rescues, 3 harms)',
        rescue: {
          task: 'Banana & Rubik\'s cube',
          speed: '',
          offSrc: 'static/videos/tracks/t3_robolab_rescue_off.mp4',
          offAria: 'RoboLab Rescue OFF baseline fails — cube left outside bowl',
          offCap: 'OFF · × Fail — cube left outside',
          onSrc: 'static/videos/tracks/t3_robolab_rescue_on.mp4',
          onAria: 'RoboLab Rescue ON intervention succeeds — recovers cube into bowl',
          onCap: 'ON · ✓ Pass — recovers into bowl'
        },
        harm: {
          task: 'Banana & Rubik\'s cube',
          speed: '',
          offSrc: 'static/videos/tracks/t3_robolab_harm_off.mp4',
          offAria: 'RoboLab Online Harm OFF baseline passes — places cube cleanly',
          offCap: 'OFF · ✓ Pass — places cleanly',
          onSrc: 'static/videos/tracks/t3_robolab_harm_on.mp4',
          onAria: 'RoboLab Online Harm ON false alarm fails — drops cube outside',
          onCap: 'ON · × Fail — false alarm drops cube'
        }
      }
    };

    const titleBar = t3Block.querySelector('.qa-vis-title');
    let switcher = document.getElementById('t3-env-switcher') || t3Block.querySelector('[data-t3-env-switcher]');
    if (!switcher) {
      switcher = el('div', {
        id: 't3-env-switcher',
        className: 't3-env-switcher',
        role: 'group',
        'aria-label': 'Track 3 simulator environment'
      });
      if (titleBar) titleBar.appendChild(switcher);
      else t3Block.prepend(switcher);
    }

    let envButtons = [...switcher.querySelectorAll('[data-t3-video-env]')];
    if (!envButtons.length) {
      switcher.innerHTML = '';
      ['maniskill', 'robolab'].forEach((envKey, i) => {
        const btn = el('button', {
          type: 'button',
          className: `t3-env-btn${i === 0 ? ' is-active' : ''}`,
          'data-t3-video-env': envKey,
          'aria-pressed': i === 0 ? 'true' : 'false'
        }, T3_ENVS[envKey].label);
        switcher.appendChild(btn);
      });
      envButtons = [...switcher.querySelectorAll('[data-t3-video-env]')];
    }

    const titleTextEl = titleBar
      ? (titleBar.querySelector('[data-t3-title]') || [...titleBar.children].find(ch => ch !== switcher && !ch.contains(switcher)))
      : null;

    let metaEl = t3Block.querySelector('[data-t3-meta], .t3-env-meta');
    if (!metaEl) {
      metaEl = el('div', { className: 't3-env-meta', 'data-t3-meta': '', 'aria-live': 'polite' }, T3_ENVS.maniskill.meta);
      const pairGrid = t3Block.querySelector('.t3-pair-grid');
      if (pairGrid) t3Block.insertBefore(metaEl, pairGrid);
      else t3Block.appendChild(metaEl);
    }

    const groups = [...t3Block.querySelectorAll('.t3-pair-group')];
    if (groups.length < 2) return;

    function updatePairGroup(groupEl, spec) {
      const head = groupEl.querySelector('.t3-pair-head');
      if (head) {
        let taskWrap = head.querySelector('.t3-pair-task-wrap');
        let taskNameEl = head.querySelector('[data-t3-task], .t3-pair-task-name');
        if (!taskWrap) {
          taskWrap = el('span', { className: 't3-pair-task-wrap' });
          if (taskNameEl) {
            taskNameEl.classList.add('t3-pair-task-name');
            taskNameEl.replaceWith(taskWrap);
            taskWrap.appendChild(taskNameEl);
          } else {
            const existingTaskSpan = [...head.children].find(ch => !ch.classList.contains('t3-tag'));
            taskNameEl = el('span', { className: 't3-pair-task-name' });
            taskWrap.appendChild(taskNameEl);
            if (existingTaskSpan) existingTaskSpan.replaceWith(taskWrap);
            else head.appendChild(taskWrap);
          }
        }
        taskNameEl.textContent = spec.task;
        let speedEl = taskWrap.querySelector('.t3-pair-speed');
        if (spec.speed) {
          if (!speedEl) {
            speedEl = el('span', { className: 't3-pair-speed' });
            taskWrap.appendChild(speedEl);
          }
          speedEl.textContent = spec.speed;
        } else if (speedEl) {
          speedEl.remove();
        }
      }

      const figures = [...groupEl.querySelectorAll('.t3-pair-videos figure')];
      const slots = [
        { fig: figures[0], src: spec.offSrc, aria: spec.offAria, cap: spec.offCap },
        { fig: figures[1], src: spec.onSrc, aria: spec.onAria, cap: spec.onCap }
      ];
      slots.forEach(({ fig, src, aria, cap }) => {
        if (!fig) return;
        const vid = fig.querySelector('video');
        const figcaption = fig.querySelector('figcaption');
        if (figcaption) figcaption.textContent = cap;
        if (vid) {
          vid.setAttribute('aria-label', aria);
          const sourceEl = vid.querySelector('source');
          const curSrc = vid.getAttribute('src') || (sourceEl && sourceEl.getAttribute('src')) || '';
          if (curSrc !== src) {
            if (sourceEl) sourceEl.setAttribute('src', src);
            vid.src = src;
            vid.dataset.userPaused = '0';
            vid.load();
          }
          const rect = vid.getBoundingClientRect();
          const inView = rect.bottom > 0 && rect.top < innerHeight;
          if (inView && !document.hidden && !reducedMotion.matches && vid.dataset.userPaused !== '1') {
            vid.play().catch(() => {});
          }
        }
      });
    }

    function setEnv(envKey, shouldFocus = false) {
      const env = T3_ENVS[envKey] || T3_ENVS.maniskill;
      envButtons.forEach(btn => {
        const active = btn.dataset.t3VideoEnv === envKey;
        btn.classList.toggle('is-active', active);
        if (btn.getAttribute('role') === 'tab') {
          btn.setAttribute('aria-selected', String(active));
        } else {
          btn.setAttribute('aria-pressed', String(active));
        }
        if (shouldFocus && active) btn.focus({ preventScroll: true });
      });

      if (titleTextEl) {
        titleTextEl.innerHTML = '';
        env.titleParts.forEach(part => {
          titleTextEl.appendChild(part instanceof Node ? part.cloneNode(true) : document.createTextNode(String(part)));
        });
      }
      if (metaEl) metaEl.textContent = env.meta;

      updatePairGroup(groups[0], env.rescue);
      updatePairGroup(groups[1], env.harm);
    }

    envButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => setEnv(btn.dataset.t3VideoEnv || 'maniskill'));
      btn.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const next = envButtons[(idx + (e.key === 'ArrowRight' ? 1 : -1) + envButtons.length) % envButtons.length];
          if (next) setEnv(next.dataset.t3VideoEnv || 'maniskill', true);
        }
      });
    });

    const initialBtn = envButtons.find(
      b => b.classList.contains('is-active') || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true'
    );
    setEnv((initialBtn && initialBtn.dataset.t3VideoEnv) || 'maniskill');
  }

  // --- 6. Real-Robot Evaluation: Fig. 6 radar and linked task matrix ---
  function mountRealRobotCharts() {
    const rr = DATA.REAL_ROBOT_TASKS;
    if (!rr) return;

    const radarMount = document.getElementById('rr-fig6-radar-mount');
    const matrixMount = document.getElementById('rr-matrix-mount');

    // Figure 6 uses task-averaged capability groups. Table V reports whole tasks.
    const axes = [
      { label: 'Reorientation', sim: 34.7, real: 50.0 },
      { label: 'Precise', sim: 31.2, real: 42.222 },
      { label: 'Large-range', sim: 22.5, real: 40.0 },
      { label: 'Displaced', sim: 23.8, real: 32.5 },
      { label: 'Reasoning', sim: 23.1, real: 40.0 },
      { label: 'Bimanual', sim: 17.6, real: 35.556 },
      { label: 'Timely', sim: 0.0, real: 0.0 }
    ];
    // Overlapping condition labels from Table D.2, with the representative axis first.
    const taskAxes = {
      pour_juice: [0, 1], press_button: [1], stack_cups: [3, 0, 1],
      move_puff_plate: [4, 0, 1, 2, 3], bottle_handoff: [5, 1, 3],
      arrange_flowers: [5, 0, 1, 3], lift_pot: [5], bag_tennis_ball: [6]
    };

    let highlightAxis = () => {};
    let linkMatrixAxis = () => {};

    if (radarMount) {
      const wrap = el('div', { className: 'rr-fig6' });
      const head = el('div', { className: 'rr-fig6-head' });
      head.append(
        el('div', {}, [
          el('h3', {}, 'Sim-vs-real Astra capability profile'),
          el('span', { className: 'rr-fig6-sub' }, 'Fig. 6 · Stage recovery (%)')
        ].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
      );

      const W = 400, H = 276, cx = W / 2, cy = 142, R = 96;
      const svg = svgEl('svg', { class: 'rr-fig6-svg', viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Simulation versus physical Franka capability profile radar with Spearman rho 0.775' });

      const angleOf = i => -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
      const ptAt = (i, norm) => {
        const a = angleOf(i);
        return [cx + Math.cos(a) * R * norm, cy + Math.sin(a) * R * norm];
      };

      // Halfway between spokes the grid ends at the midpoint of an edge.
      const edgeRadius = Math.cos(Math.PI / axes.length);
      const sectorWedge = svgEl('polygon', { class: 'rr-fig6-sector' });
      svg.appendChild(sectorWedge);

      // Figure 6 uses a common 0–60% scale.
      [20, 40, 60].forEach(value => {
        const frac = value / 60;
        const ringPts = axes.map((_, i) => ptAt(i, frac).map(v => v.toFixed(1)).join(',')).join(' ');
        svg.appendChild(svgEl('polygon', {
          points: ringPts, fill: 'none',
          stroke: frac === 1 ? 'rgba(17, 19, 24, 0.22)' : 'rgba(17, 19, 24, 0.09)',
          'stroke-width': frac === 1 ? '1.2' : '1'
        }));
        svg.appendChild(svgEl('text', {
          x: cx - 7, y: cy - R * frac - 1, 'text-anchor': 'end', class: 'twa-svg-tick'
        }, `${value}%`));
      });

      const spokeEls = [];
      const lblEls = [];
      axes.forEach((ax, i) => {
        const [ox, oy] = ptAt(i, 1);
        const sp = svgEl('line', {
          x1: cx, y1: cy, x2: ox.toFixed(1), y2: oy.toFixed(1),
          stroke: 'rgba(17, 19, 24, 0.10)', 'stroke-width': '1'
        });
        svg.appendChild(sp);
        spokeEls.push(sp);

        const [lx, ly] = ptAt(i, i === 0 ? 1.26 : 1.16);
        const anchor = Math.abs(Math.cos(angleOf(i))) < 0.2 ? 'middle' : Math.cos(angleOf(i)) > 0 ? 'start' : 'end';
        const lbl = svgEl('text', {
          x: lx.toFixed(1), y: (ly + 4).toFixed(1), 'text-anchor': anchor,
          class: 'rr-fig6-ax-lbl', tabindex: '0', role: 'button',
          'aria-label': `Inspect ${ax.label} capability`
        }, ax.label);
        svg.appendChild(lbl);
        lblEls.push(lbl);
      });

      // Sim polygon (0–60% scale, Luminous Teal dashed)
      const simPts = axes.map((ax, i) => ptAt(i, Math.min(1, ax.sim / 60)).map(v => v.toFixed(1)).join(',')).join(' ');
      svg.appendChild(svgEl('polygon', {
        points: simPts, fill: 'rgba(42, 212, 170, 0.13)', stroke: 'var(--sig-rec-dark, #2ad4aa)', 'stroke-width': '2', 'stroke-dasharray': '5 3'
      }));

      // Physical polygon (0–60% scale, Luminous Cobalt solid)
      const physPts = axes.map((ax, i) => ptAt(i, Math.min(1, ax.real / 60)).map(v => v.toFixed(1)).join(',')).join(' ');
      svg.appendChild(svgEl('polygon', {
        points: physPts, fill: 'rgba(93, 139, 255, 0.18)', stroke: 'var(--accent-dark, #5d8bff)', 'stroke-width': '2.4'
      }));

      // Let a tap anywhere in the sector select it. Draw the markers on top
      // so a zero at the shared center still selects its own capability.
      const sectors = axes.map((_, i) => {
        const points = [[cx, cy], ptAt(i - 0.5, edgeRadius), ptAt(i, 1), ptAt(i + 0.5, edgeRadius)];
        const area = svgEl('polygon', {
          points: points.join(' '), fill: 'transparent', cursor: 'pointer', 'aria-hidden': 'true'
        });
        svg.appendChild(area);
        return area;
      });
      const detail = el('div', { className: 'rr-fig6-detail', 'aria-live': 'polite' });
      const dots = axes.map((ax, i) => {
        const [sx, sy] = ptAt(i, Math.min(1, ax.sim / 60));
        const [rx, ry] = ptAt(i, Math.min(1, ax.real / 60));
        const sDot = svgEl('circle', {
          cx: sx.toFixed(1), cy: sy.toFixed(1), fill: 'var(--sig-rec-dark, #2ad4aa)'
        });
        const rDot = svgEl('circle', {
          cx: rx.toFixed(1), cy: ry.toFixed(1), fill: 'var(--accent-dark, #5d8bff)'
        });
        svg.append(sDot, rDot);

        const onSelectAxis = () => {
          highlightAxis(i, null);
          linkMatrixAxis(i);
        };
        sectors[i].addEventListener('click', onSelectAxis);
        [sDot, rDot, lblEls[i]].forEach(target => {
          target.addEventListener('mouseenter', onSelectAxis);
          target.addEventListener('click', onSelectAxis);
        });
        lblEls[i].addEventListener('focus', onSelectAxis);
        lblEls[i].addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectAxis(); }
        });
        return { sDot, rDot };
      });

      highlightAxis = (axisIdx, taskObj = null) => {
        const idx = Math.max(0, Math.min(axes.length - 1, axisIdx));
        const ax = axes[idx];
        sectorWedge.setAttribute('points', sectors[idx].getAttribute('points'));

        dots.forEach(({ sDot, rDot }, i) => {
          const active = i === idx;
          spokeEls[i].classList.toggle('is-active', active);
          lblEls[i].setAttribute('aria-pressed', String(active));
          sDot.setAttribute('r', active ? '5' : '3.7');
          rDot.setAttribute('r', active ? '6' : '4.2');
        });

        detail.replaceChildren(
          el('strong', {}, ax.label),
          el('span', {}, `Sim Astra: ${ax.sim.toFixed(1)}%`),
          el('span', {}, `Physical Franka: ${ax.real.toFixed(1)}%`)
        );
        if (taskObj) {
          detail.append(el('span', { className: 'rr-fig6-task' },
            `${taskObj.task} · ${taskObj.astra.toFixed(1)}% (${taskObj.astraRatio})`));
        }
      };

      const legend = el('div', { className: 'rr-fig6-legend' });
      legend.append(
        el('span', { className: 'qa2-leg' }, [el('i', { className: 'is-sim-swatch' }), document.createTextNode('Simulation')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
        el('span', { className: 'qa2-leg' }, [el('i', { style: 'background:var(--accent-dark, #5d8bff)' }), document.createTextNode('Physical Franka')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
      );

      highlightAxis(0);
      wrap.append(head, svg, legend, detail);
      radarMount.innerHTML = '';
      radarMount.appendChild(wrap);
    }

    if (matrixMount) {
      const wrap = el('div', { className: 'rr-matrix' });
      const head = el('div', { className: 'rr-fig6-head' });
      head.append(
        el('div', {}, [
          el('h3', {}, '8-task Franka Stage SR matrix, 15 trials for each method')
        ].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
        el('div', { className: 'rr-fig6-legend' }, [
          el('span', { className: 'qa2-leg' }, [el('i', { style: 'background:var(--ser-source-dark, rgba(244, 244, 246, 0.56))' }), document.createTextNode('Source π₀.₅')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment())),
          el('span', { className: 'qa2-leg' }, [el('i', { style: 'background:var(--accent-dark, #5d8bff)' }), document.createTextNode('Astra')].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
        ].reduce((f, c) => (f.appendChild(c), f), document.createDocumentFragment()))
      );

      const matrixRows = [];
      linkMatrixAxis = axisIdx => {
        matrixRows.forEach(({ row, axesForTask }) => {
          row.classList.remove('is-active');
          row.classList.toggle('is-linked', axesForTask.includes(axisIdx));
        });
      };

      const renderGroup = (title, meanObj, tasks) => {
        const grp = el('div', { className: 'rr-matrix-group' });
        const gHead = el('div', { className: 'rr-matrix-ghead' });
        gHead.append(
          el('strong', {}, title),
          el('span', {}, `Mean: ${meanObj.source.toFixed(1)}% → ${meanObj.astra.toFixed(1)}%`)
        );
        grp.appendChild(gHead);

        tasks.forEach(t => {
          const delta = DATA.stageRecoveryGainPp(t);
          const axesForTask = taskAxes[t.id];
          const row = el('div', {
            className: 'rr-matrix-row',
            tabindex: '0',
            role: 'button',
            'aria-label': `Highlight ${t.task} (${t.capability}) on capability radar`
          });
          const info = el('div', { className: 'rr-matrix-info' });
          info.append(
            el('strong', {}, t.task),
            el('span', { className: 'rr-matrix-cap' }, t.capability)
          );

          const bars = el('div', { className: 'rr-matrix-bars' });
          const sLine = el('div', { className: 'rr-matrix-line' });
          const sTrack = el('div', { className: 'rr-matrix-track' });
          sTrack.appendChild(el('span', { className: 'rr-matrix-fill is-source', style: `width:${t.source.toFixed(1)}%` }));
          sLine.append(sTrack, el('span', { className: 'rr-matrix-val is-muted' }, `${t.source.toFixed(1)}% (${t.sourceRatio})`));

          const aLine = el('div', { className: 'rr-matrix-line' });
          const aTrack = el('div', { className: 'rr-matrix-track' });
          aTrack.appendChild(el('span', { className: `rr-matrix-fill ${t.astra === 0 ? 'is-zero' : 'is-astra'}`, style: `width:${Math.max(t.astra === 0 ? 1.5 : 0, t.astra).toFixed(1)}%` }));
          aLine.append(aTrack, el('span', { className: 'rr-matrix-val' }, `${t.astra.toFixed(1)}% (${t.astraRatio})`));

          bars.append(sLine, aLine);

          const dStr = `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta).toFixed(1)} pp`;
          const dCls = delta > 0 ? 'is-pos' : delta < 0 ? 'is-neg' : 'is-flat';
          const deltaEl = el('span', { className: `rr-delta-badge ${dCls}` }, dStr);

          const activateRow = () => {
            matrixRows.forEach(item => {
              item.row.classList.remove('is-linked');
              item.row.classList.toggle('is-active', item.row === row);
            });
            highlightAxis(axesForTask[0], t);
          };

          row.addEventListener('mouseenter', activateRow);
          row.addEventListener('focus', activateRow);
          row.addEventListener('click', activateRow);
          row.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateRow(); }
          });

          row.append(info, bars, deltaEl);
          grp.appendChild(row);
          matrixRows.push({ row, axesForTask });
        });
        return grp;
      };

      wrap.append(
        head,
        renderGroup('Single-arm Franka (4 tasks)', rr.meta.singleMean, rr.singleArm),
        renderGroup('Dual-arm Franka (4 tasks)', rr.meta.dualMean, rr.dualArm)
      );
      matrixMount.innerHTML = '';
      matrixMount.appendChild(wrap);
    }
  }

  mountFig2Corpus();
  mountTwaExplorer();
  mountQa2Capability();
  mountQa3OffsetAndChunk();
  mountQa4Funnel();
  narrowChart.addEventListener('change', () => {
    mountQa3OffsetAndChunk();
    mountQa4Funnel();
  });
  mountT3EnvSwitcher();
  mountRealRobotCharts();
})();
