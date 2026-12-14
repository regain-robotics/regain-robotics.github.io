// Interactive benchmark leaderboards (Track 1 scatter + crosshairs + telemetry + table, Track 2 dumbbell + table, Track 3 animated butterfly + table).
(() => {
  const DATA = window.REGAIN_DATA;
  if (!DATA) return;

  const neverAlarmTwa = 100 * DATA.TRACK1_META.lambda;
  const TRACK1_DATA = DATA.TRACK1_MONITORS || [];
  const TRACK2_CAPS = DATA.TRACK2_CAPABILITIES || [];
  const TRACK2_DATA = DATA.TRACK2_METHODS || [];
  const TRACK3_DATA = DATA.TRACK3_RESCUE || [];

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const compactCharts = matchMedia('(max-width: 700px)');
  const fmt = (val, digits = 2) => (val === null || val === undefined ? '—' : Number(val).toFixed(digits));
  const fmtSigned = (val, digits = 2) => {
    if (val === null || val === undefined) return '—';
    const num = Number(val);
    const sign = num > 0 ? '+' : num < 0 ? '−' : '';
    return `${sign}${Math.abs(num).toFixed(digits)}`;
  };

  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    });
    if (text !== null) el.textContent = text;
    return el;
  }

  function ensureMount(id, fallbackParent, beforeNode) {
    const existing = document.getElementById(id);
    if (existing) return existing;
    const div = document.createElement('div');
    div.id = id;
    if (beforeNode && beforeNode.parentNode === fallbackParent) {
      fallbackParent.insertBefore(div, beforeNode);
    } else if (fallbackParent) {
      fallbackParent.prepend(div);
    }
    return div;
  }

  function makeScoreCell(val, mode = 'plain', baseline = 50, maxVal = 40, digits = 2) {
    const td = document.createElement('td');
    td.className = 'board-score';
    if (val === null || val === undefined) {
      td.textContent = '—';
      return td;
    }
    const wrap = document.createElement('span');
    wrap.className = 'score-inline';
    const num = document.createElement('span');
    num.className = 'score-num';
    num.textContent = fmt(val, digits);

    if (mode === 'diverge') {
      const rail = document.createElement('span');
      rail.className = 'micro-diverge';
      rail.setAttribute('aria-hidden', 'true');
      rail.title = `Baseline: ${baseline}% (never-alarm)`;
      const delta = Number(val) - baseline;
      const pct = Math.min(50, (Math.abs(delta) / (delta >= 0 ? maxVal - baseline : baseline)) * 50);
      const bar = document.createElement('i');
      bar.className = delta >= 0 ? 'is-pos' : 'is-neg';
      if (delta >= 0) {
        bar.style.left = '50%';
        bar.style.width = `${pct.toFixed(1)}%`;
      } else {
        bar.style.left = `${(50 - pct).toFixed(1)}%`;
        bar.style.width = `${pct.toFixed(1)}%`;
      }
      rail.append(bar);
      wrap.append(rail, num);
    } else if (mode === 'threshold') {
      const rail = document.createElement('span');
      rail.className = 'micro-thresh';
      rail.setAttribute('aria-hidden', 'true');
      rail.title = `Baseline: ${baseline}% (source continuation)`;
      const tick = document.createElement('span');
      tick.className = 'micro-tick';
      tick.style.left = `${Math.min(100, (baseline / maxVal) * 100).toFixed(1)}%`;
      const bar = document.createElement('i');
      bar.className = Number(val) > baseline ? 'is-above' : 'is-below';
      bar.style.width = `${Math.min(100, Math.max(0, (Number(val) / maxVal) * 100)).toFixed(1)}%`;
      rail.append(bar, tick);
      wrap.append(rail, num);
    } else {
      wrap.append(num);
    }
    td.append(wrap);
    return td;
  }

  function makeSegGroup(label, options, initialVal, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'seg-wrap';
    const lbl = document.createElement('span');
    lbl.className = 'seg-label';
    lbl.textContent = label;
    const grp = document.createElement('div');
    grp.className = 'seg-group';
    grp.setAttribute('role', 'group');
    grp.setAttribute('aria-label', label);
    let current = initialVal;
    const btns = options.map(([val, text]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn';
      b.dataset.val = val;
      b.textContent = text;
      const isSelected = val === current;
      b.setAttribute('aria-pressed', String(isSelected));
      b.classList.toggle('is-active', isSelected);
      b.addEventListener('click', () => {
        if (current === val) return;
        current = val;
        btns.forEach(x => {
          const active = x.dataset.val === current;
          x.setAttribute('aria-pressed', String(active));
          x.classList.toggle('is-active', active);
        });
        onChange(current);
      });
      grp.append(b);
      return b;
    });
    wrap.append(lbl, grp);
    return { el: wrap, get value() { return current; } };
  }

  function buildSortableHeader(thead, cols, activeKey, activeDir, onSort) {
    thead.innerHTML = '';
    const tr = document.createElement('tr');
    cols.forEach(col => {
      const th = document.createElement('th');
      th.scope = 'col';
      if (col.className) th.className = col.className;
      if (!col.key) {
        th.innerHTML = col.label;
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'th-sort';
        const isActive = activeKey === col.key;
        if (isActive) {
          btn.classList.add('is-sorted');
          th.setAttribute('aria-sort', activeDir === 'asc' ? 'ascending' : 'descending');
        }
        const arrow = isActive ? (activeDir === 'asc' ? ' ↑' : ' ↓') : '';
        btn.innerHTML = `<span class="th-label">${col.label}</span><span class="sort-arrow" aria-hidden="true">${arrow}</span>`;
        btn.addEventListener('click', () => {
          const index = th.cellIndex;
          const focused = document.activeElement === btn;
          onSort(col.key, col.defaultDir || 'desc');
          if (focused) thead.rows[0].cells[index].querySelector('button').focus({ preventScroll: true });
        });
        th.append(btn);
      }
      tr.append(th);
    });
    thead.append(tr);
  }

  function makeDeltaBadgeCell(val, digits = 2) {
    const td = document.createElement('td');
    td.className = 'board-delta';
    if (val === null || val === undefined) {
      td.textContent = '—';
      return td;
    }
    const badge = document.createElement('span');
    badge.className = `delta-badge ${val > 0 ? 'is-pos' : val < 0 ? 'is-neg' : 'is-zero'}`;
    badge.textContent = fmtSigned(val, digits);
    td.append(badge);
    return td;
  }

  function fmtLatency(ms) {
    if (ms === null || ms === undefined) return '—';
    if (ms >= 1000) return `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)} s`;
    if (ms >= 100) return `${Math.round(ms)} ms`;
    return `${ms.toFixed(1)} ms`;
  }

  function makeLatencyCell(ms) {
    const td = document.createElement('td');
    if (ms === null || ms === undefined) {
      td.textContent = '—';
      return td;
    }
    const val = document.createElement('span');
    const unit = document.createElement('span');
    unit.className = 'cell-unit';
    if (ms >= 1000) {
      val.textContent = (ms / 1000).toFixed(1);
      unit.textContent = ' s';
      td.className = 'cell-lat-slow';
    } else if (ms >= 100) {
      val.textContent = String(Math.round(ms));
      unit.textContent = ' ms';
    } else {
      val.textContent = ms.toFixed(1);
      unit.textContent = ' ms';
      td.className = 'cell-lat-fast';
    }
    td.append(val, unit);
    return td;
  }

  function makeRatioCell(ratioStr) {
    const td = document.createElement('td');
    if (!ratioStr || !ratioStr.includes('/')) {
      td.textContent = ratioStr || '—';
      return td;
    }
    const [num, den] = ratioStr.split('/');
    const sNum = document.createElement('span');
    sNum.textContent = num;
    const sDen = document.createElement('span');
    sDen.className = 'cell-denom';
    sDen.textContent = `/${den}`;
    td.append(sNum, sDen);
    return td;
  }

  function makeTagCell(text, variant = '') {
    const td = document.createElement('td');
    const tag = document.createElement('span');
    tag.className = `table-tag${variant ? ' is-' + variant : ''}`;
    tag.textContent = text;
    td.append(tag);
    return td;
  }

  function makeCell(text, className = '') {
    const td = document.createElement('td');
    td.textContent = text;
    if (className) td.className = className;
    return td;
  }

  function attachDetailToggle(tr, tbody, detailId, rankText, labelText, detailContent, colSpan, isSubset = false) {
    const th = document.createElement('th');
    th.scope = 'row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'method-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', detailId);
    btn.innerHTML = `${rankText ? '<span class="board-rank"></span>' : ''}<span class="method-name"></span><span class="method-expand" aria-hidden="true">+</span>`;
    if (rankText) btn.querySelector('.board-rank').textContent = rankText;
    btn.querySelector('.method-name').textContent = labelText;
    th.append(btn);
    tr.prepend(th);
    if (isSubset) tr.classList.add('row-subset');

    const detailRow = document.createElement('tr');
    detailRow.className = 'method-detail-row';
    detailRow.hidden = true;
    detailRow.id = detailId;
    const detailCell = document.createElement('td');
    detailCell.colSpan = colSpan;
    detailCell.append(detailContent);
    detailRow.append(detailCell);

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(expanded));
      detailRow.hidden = !expanded;
    });

    tbody.append(tr, detailRow);
    return { tr, btn, detailRow };
  }

  function buildDetailBlock(familyLabel, kvPairs, rightHeading, rightPairs, noteText) {
    const info = document.createElement('div');
    info.className = 'method-info';
    const fam = document.createElement('p');
    fam.className = 'method-family';
    fam.textContent = familyLabel;
    const dl = document.createElement('dl');
    kvPairs.forEach(([k, v]) => {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      wrap.append(dt, dd);
      dl.append(wrap);
    });
    const right = document.createElement('div');
    right.className = 'platform-breakdown';
    const hLeft = document.createElement('span');
    hLeft.textContent = rightHeading[0];
    const hRight = document.createElement('span');
    hRight.textContent = rightHeading[1];
    right.append(hLeft, hRight);
    rightPairs.forEach(([k, v]) => {
      const s1 = document.createElement('span');
      s1.textContent = k;
      const s2 = document.createElement('span');
      s2.textContent = v;
      right.append(s1, s2);
    });
    info.append(fam, dl, right);
    if (noteText) {
      const note = document.createElement('p');
      note.className = 'method-detail-note';
      note.textContent = noteText;
      info.append(note);
    }
    return info;
  }

  // ---- Track 1: Streaming Failure Detection ----
  function initTrack1() {
    const panel = document.getElementById('board-detection');
    if (!panel) return;
    const tableWrap = panel.querySelector('.table-wrap');
    const table = panel.querySelector('table');
    if (!table || !tableWrap) return;
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const controlsMount = ensureMount('t1-controls-mount', panel, tableWrap);
    const scatterMount = ensureMount('t1-scatter-mount', panel, tableWrap);

    let sortKey = null;
    let sortDir = 'desc';
    let activeMonitor = null;
    const rowRefs = new Map();
    const pointRefs = new Map();
    const pointCoords = new Map();

    const controls = document.createElement('div');
    controls.className = 'board-controls';

    const viewCtrl = makeSegGroup('Replays', [
      ['total', 'Total (1,500)'],
      ['clean', 'Clean (1,000)'],
      ['random', 'Random (500)']
    ], 'total', () => { sortKey = null; render(); });

    const familyCtrl = makeSegGroup('Monitor family', [
      ['all', 'All (25)'],
      ['lightweight', 'Policy-Signal (9)'],
      ['vlm', 'Local Visual (8)'],
      ['api', 'API (8)']
    ], 'all', render);

    controls.append(viewCtrl.el, familyCtrl.el);
    controlsMount.replaceChildren(controls);

    if (!panel.querySelector('[data-board-notes]')) {
      const protocol = document.createElement('details');
      protocol.className = 'board-protocol';
      protocol.dataset.boardNotes = '';
      protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>Table II combines 1,000 clean sequences with 500 background-randomized replays. Balanced accuracy (bACC) measures whether alarms are correct. TWA also rewards alarms close to error onset. A monitor that never raises an alarm scores 25% TWA. FS denotes FailSafe and † marks Qwen adaptations.</p>`;
      panel.append(protocol);
      window.REGAIN_RENDER_MATH?.(protocol);
    }

    const onSort = (key, defaultDir) => {
      if (sortKey !== key) {
        sortKey = key;
        sortDir = defaultDir;
      } else if (sortDir === defaultDir) {
        sortDir = defaultDir === 'desc' ? 'asc' : 'desc';
      } else {
        sortKey = null;
      }
      render();
    };

    function getVal(item, view, key) {
      if (key === 'lat') return item.total.lat;
      if (key === 'cleanTwa') return item.clean.twa;
      if (key === 'randTwa') return item.random.twa;
      if (key === 'delta') return item.random.twa - item.clean.twa;
      if (key === 'cleanBacc') return item.clean.bacc;
      if (key === 'randBacc') return item.random.bacc;
      if (view === 'clean') return item.clean[key];
      if (view === 'random') return item.random[key];
      return item.total[key];
    }

    const styleFamilyLabel = {
      signal: 'Policy-Signal',
      visual: 'Local Visual',
      prefix: 'API Prefix',
      window: 'API Window'
    };

    function setLinkedMonitor(name) {
      activeMonitor = name;
      rowRefs.forEach((ref, key) => {
        ref.tr.classList.toggle('is-linked', key === name);
      });
      pointRefs.forEach((pt, key) => {
        pt.classList.toggle('is-linked', key === name);
      });

      const svg = scatterMount.querySelector('.lb-scatter-svg');
      const xhairG = scatterMount.querySelector('[data-t1-crosshair]');
      const telCard = scatterMount.querySelector('[data-t1-telemetry]');
      const readout = scatterMount.querySelector('[data-t1-hover-readout]');

      if (svg) svg.classList.toggle('has-focus', Boolean(name));

      const item = name ? TRACK1_DATA.find(d => d.name === name) : null;
      const coord = name ? pointCoords.get(name) : null;

      if (xhairG) {
        if (item && coord) {
          const { cx, cy, pad, W, H, stats } = coord;
          const vLine = xhairG.querySelector('[data-xhair-v]');
          const hLine = xhairG.querySelector('[data-xhair-h]');
          const halo = xhairG.querySelector('[data-xhair-halo]');
          const xPill = xhairG.querySelector('[data-xhair-xpill]');
          const xTxt = xhairG.querySelector('[data-xhair-xtxt]');
          const yPill = xhairG.querySelector('[data-xhair-ypill]');
          const yTxt = xhairG.querySelector('[data-xhair-ytxt]');

          if (vLine) {
            vLine.setAttribute('x1', cx); vLine.setAttribute('y1', pad.t);
            vLine.setAttribute('x2', cx); vLine.setAttribute('y2', H - pad.b);
          }
          if (hLine) {
            hLine.setAttribute('x1', pad.l); hLine.setAttribute('y1', cy);
            hLine.setAttribute('x2', W - pad.r); hLine.setAttribute('y2', cy);
          }
          if (halo) {
            halo.setAttribute('cx', cx); halo.setAttribute('cy', cy);
          }
          if (xPill && xTxt) {
            const lbl = fmtLatency(item.total.lat);
            const pw = Math.max(50, lbl.length * 6.4 + 14);
            const px = Math.max(pad.l, Math.min(W - pad.r - pw, cx - pw / 2));
            xPill.setAttribute('x', px);
            xPill.setAttribute('y', H - pad.b + 4);
            xPill.setAttribute('width', pw);
            xTxt.setAttribute('x', px + pw / 2);
            xTxt.setAttribute('y', H - pad.b + 15);
            xTxt.textContent = lbl;
          }
          if (yPill && yTxt) {
            const lbl = `${fmt(stats.twa, 1)}%`;
            const pw = 46;
            const py = Math.max(pad.t, Math.min(H - pad.b - 16, cy - 8));
            yPill.setAttribute('x', pad.l - pw - 4);
            yPill.setAttribute('y', py);
            yPill.setAttribute('width', pw);
            yTxt.setAttribute('x', pad.l - 4 - pw / 2);
            yTxt.setAttribute('y', py + 11);
            yTxt.textContent = lbl;
          }
          xhairG.removeAttribute('hidden');
        } else {
          xhairG.setAttribute('hidden', '');
        }
      }

      if (telCard) {
        if (item && coord) {
          telCard.classList.add('is-visible');
          telCard.classList.toggle('is-left', coord.cx > coord.W * 0.54);
          telCard.innerHTML = `
            <div class="t1-tel-head">
              <span class="t1-tel-name">${item.name}</span>
              <span class="t1-tel-fam">${styleFamilyLabel[item.style] || item.family}</span>
            </div>
            <div class="t1-tel-grid">
              <div class="t1-tel-row is-accent"><span>Total TWA</span><b>${fmt(item.total.twa)}%</b></div>
              <div class="t1-tel-row"><span>Total bACC</span><b>${fmt(item.total.bacc)}%</b></div>
              <div class="t1-tel-row"><span>Clean TWA</span><b>${fmt(item.clean.twa)}%</b></div>
              <div class="t1-tel-row"><span>Clean bACC</span><b>${fmt(item.clean.bacc)}%</b></div>
              <div class="t1-tel-row"><span>Random TWA</span><b>${fmt(item.random.twa)}%</b></div>
              <div class="t1-tel-row"><span>Random bACC</span><b>${fmt(item.random.bacc)}%</b></div>
              <div class="t1-tel-row is-accent"><span>Latency</span><b>${fmtLatency(item.total.lat)}</b></div>
              <div class="t1-tel-row"><span>Shift Δ</span><b>${fmtSigned(item.random.twa - item.clean.twa, 2)}</b></div>
            </div>
          `;
        } else {
          telCard.classList.remove('is-visible');
        }
      }

      if (!readout) return;
      if (!item) {
        readout.textContent = '';
        return;
      }
      const regime = viewCtrl.value;
      const stats = item[regime] || item.total;
      const regimeLbl = regime === 'clean' ? 'Clean' : regime === 'random' ? 'Random' : 'Total';
      readout.innerHTML = `<strong>${item.name}</strong> · ${regimeLbl} TWA <b>${fmt(stats.twa)}%</b> · bACC <b>${fmt(stats.bacc)}%</b> · Latency <b>${fmtLatency(item.total.lat)}</b>`;
    }

    function renderScatter(rows, view) {
      const card = document.createElement('div');
      card.className = 'lb-chart-card';

      const head = document.createElement('div');
      head.className = 'lb-chart-head';
      const regimeLabel = view === 'clean' ? 'Clean (1,000)' : view === 'random' ? 'Random (500)' : 'Total (1,500)';
      const legend = document.createElement('div');
      legend.className = 'lb-legend';
      legend.setAttribute('aria-label', 'Monitor families shown');
      for (const [style, name, symbol] of [
        ['signal', 'Policy signal', 'leg-dot is-signal'],
        ['visual', 'Local visual', 'leg-diamond is-vlm'],
        ['prefix', 'API prefix', 'leg-square is-api-pre'],
        ['window', 'API window', 'leg-square-hollow is-api-win']
      ]) {
        const count = rows.filter(item => item.style === style).length;
        if (!count) continue;
        const entry = document.createElement('span');
        entry.className = 'lb-leg-item';
        const mark = document.createElement('i');
        mark.className = symbol;
        entry.append(mark, `${name} (${count})`);
        legend.append(entry);
      }
      head.append(legend);

      const chartStage = document.createElement('div');
      chartStage.className = 't1-chart-stage';

      const svgWrap = document.createElement('div');
      svgWrap.className = 'lb-svg-wrap';

      const compact = compactCharts.matches;
      const W = compact ? 340 : 760;
      const H = 300;
      const pad = { l: 54, r: 24, t: compact ? 32 : 20, b: 44 };
      const plotW = W - pad.l - pad.r;
      const plotH = H - pad.t - pad.b;

      const minLog = 0; // 1 ms
      const maxLog = 5; // 100,000 ms (100 s)
      const minTwa = 25;
      const maxTwa = 80;

      const xOf = ms => {
        const clamped = Math.max(1, Math.min(100000, ms));
        return pad.l + ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * plotW;
      };
      const yOf = twa => {
        const clamped = Math.max(minTwa, Math.min(maxTwa, twa));
        return pad.t + plotH - ((clamped - minTwa) / (maxTwa - minTwa)) * plotH;
      };

      const svg = svgEl('svg', {
        class: 'lb-scatter-svg',
        viewBox: `0 0 ${W} ${H}`,
        role: 'group',
        'aria-label': `Scatter plot of query latency in log milliseconds versus ${regimeLabel} TWA percentage across monitors`
      });

      // Sweet Spot quadrant: lat < 500 ms, TWA > 65%
      const x500 = xOf(500);
      const y65 = yOf(65);
      svg.append(
        svgEl('rect', {
          x: pad.l,
          y: pad.t,
          width: Math.max(0, x500 - pad.l),
          height: Math.max(0, y65 - pad.t),
          class: 't1-sweet-zone',
          rx: 4
        }),
        svgEl('text', {
          x: pad.l + (compact ? 0 : 10),
          y: compact ? 16 : pad.t + 16,
          class: 't1-sweet-label'
        }, '< 500 ms · > 65% TWA')
      );

      // Grid lines Y
      [30, 40, 50, 60, 70, 80].forEach(v => {
        const y = yOf(v);
        svg.append(
          svgEl('line', { x1: pad.l, y1: y, x2: W - pad.r, y2: y, class: 'lb-grid' }),
          svgEl('text', { x: pad.l - 8, y: y + 4, class: 'lb-axis-tick', 'text-anchor': 'end' }, `${v}%`)
        );
      });

      // Threshold lines: 65% TWA & 500 ms
      svg.append(
        svgEl('line', { x1: pad.l, y1: y65, x2: W - pad.r, y2: y65, class: 'lb-thresh-line' }),
        svgEl('line', { x1: x500, y1: pad.t, x2: x500, y2: H - pad.b, class: 'lb-thresh-line' }),
        svgEl('text', { x: x500 + 5, y: H - pad.b - 6, class: 't1-thresh-txt' }, '500 ms')
      );

      // Grid lines X (log10 ms)
      [
        [1, '1 ms'],
        [10, '10 ms'],
        [100, '100 ms'],
        [1000, '1 s'],
        [10000, '10 s'],
        [100000, '100 s']
      ].forEach(([ms, label]) => {
        const x = xOf(ms);
        svg.append(
          svgEl('line', { x1: x, y1: pad.t, x2: x, y2: H - pad.b, class: 'lb-grid' }),
          svgEl('text', { x, y: H - pad.b + 16, class: 'lb-axis-tick', 'text-anchor': 'middle' }, label)
        );
      });

      // Axis borders & titles
      svg.append(
        svgEl('line', { x1: pad.l, y1: H - pad.b, x2: W - pad.r, y2: H - pad.b, class: 'lb-axis' }),
        svgEl('line', { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, class: 'lb-axis' }),
        svgEl('text', { x: pad.l + plotW / 2, y: H - 6, class: 'lb-axis-label', 'text-anchor': 'middle' }, 'Per-query latency (ms, log₁₀ scale)'),
        svgEl('text', {
          x: 15,
          y: pad.t + plotH / 2,
          class: 'lb-axis-label',
          'text-anchor': 'middle',
          transform: `rotate(-90 15 ${pad.t + plotH / 2})`
        }, `${view === 'clean' ? 'Clean' : view === 'random' ? 'Random' : 'Total'} TWA (%)`)
      );

      // Live Hover Crosshair Guidelines Layer
      const xhairG = svgEl('g', { 'data-t1-crosshair': '', hidden: '', 'aria-hidden': 'true' });
      xhairG.append(
        svgEl('line', { class: 't1-crosshair-line', 'data-xhair-v': '' }),
        svgEl('line', { class: 't1-crosshair-line', 'data-xhair-h': '' }),
        svgEl('circle', { r: 10, class: 't1-focus-halo', 'data-xhair-halo': '' }),
        svgEl('rect', { height: 15, class: 't1-crosshair-pill', 'data-xhair-xpill': '' }),
        svgEl('text', { class: 't1-crosshair-txt', 'text-anchor': 'middle', 'data-xhair-xtxt': '' }),
        svgEl('rect', { height: 15, class: 't1-crosshair-pill', 'data-xhair-ypill': '' }),
        svgEl('text', { class: 't1-crosshair-txt', 'text-anchor': 'middle', 'data-xhair-ytxt': '' })
      );
      svg.append(xhairG);

      // Key point callout offsets to prevent label overlap across all regimes
      const callouts = {
        'LLaVA-OV-7B FS': { dx: 9, dy: -6, anchor: 'start', short: 'LLaVA-OV-7B FS' },
        'Qwen3.5-0.8B FS†': { dx: -9, dy: -3, anchor: 'end', short: 'Qwen3.5-0.8B FS†' },
        'Qwen3.5-4B FS†': view === 'random'
          ? { dx: -10, dy: 12, anchor: 'end', short: 'Qwen3.5-4B FS†' }
          : { dx: 9, dy: 12, anchor: 'start', short: 'Qwen3.5-4B FS†' },
        'GPT 6.1 Sol (Prefix)': { dx: 8, dy: -6, anchor: 'start', short: 'GPT 6.1 Sol (Prefix)' },
        'Gemini 3.8 Flash (Prefix)': { dx: -9, dy: -7, anchor: 'end', short: 'Gemini 3.8 Flash' },
        'Hide-and-Seek': { dx: 8, dy: 4, anchor: 'start', short: 'Hide-and-Seek' },
        'FailureSpot': { dx: 8, dy: -6, anchor: 'start', short: 'FailureSpot (1.1 ms)' }
      };

      pointRefs.clear();
      pointCoords.clear();

      rows.forEach(item => {
        const stats = item[view] || item.total;
        const cx = xOf(item.total.lat);
        const cy = yOf(stats.twa);
        pointCoords.set(item.name, { cx, cy, pad, W, H, stats });

        const g = svgEl('g', {
          class: `t1-pt is-${item.style}`,
          tabindex: '0',
          role: 'button',
          'aria-label': `${item.name}: ${fmt(stats.twa)}% TWA, ${fmt(stats.bacc)}% bACC, ${fmtLatency(item.total.lat)} latency`
        });

        let glyph;
        if (item.style === 'signal') {
          glyph = svgEl('circle', { cx, cy, r: 4.8, class: 't1-glyph' });
        } else if (item.style === 'visual') {
          glyph = svgEl('path', {
            d: `M${cx},${cy - 6} L${cx + 6},${cy} L${cx},${cy + 6} L${cx - 6},${cy} Z`,
            class: 't1-glyph'
          });
        } else if (item.style === 'prefix') {
          glyph = svgEl('rect', { x: cx - 4.6, y: cy - 4.6, width: 9.2, height: 9.2, rx: 1.5, class: 't1-glyph' });
        } else {
          glyph = svgEl('rect', { x: cx - 4.6, y: cy - 4.6, width: 9.2, height: 9.2, rx: 1.5, class: 't1-glyph is-hollow' });
        }

        const hit = svgEl('circle', { cx, cy, r: 12, fill: 'transparent' });
        g.append(hit, glyph);

        const cInfo = callouts[item.name];
        if (cInfo && !compact) {
          g.append(svgEl('text', {
            x: cx + cInfo.dx,
            y: cy + cInfo.dy,
            'text-anchor': cInfo.anchor,
            class: 't1-pt-label'
          }, cInfo.short));
        }

        const activate = () => setLinkedMonitor(item.name);
        const clear = () => {
          if (activeMonitor === item.name) setLinkedMonitor(null);
        };

        g.addEventListener('mouseenter', activate);
        g.addEventListener('focus', activate);
        g.addEventListener('mouseleave', clear);
        g.addEventListener('blur', clear);
        g.addEventListener('click', event => {
          // Touch targets can intersect in dense clusters. Pick the closest datum
          // and keep the chart in view while the reader compares points.
          if (compact) {
            if (!event.detail) return activate();
            const tap = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
            let closest = item.name, distance = Infinity;
            pointCoords.forEach(({ cx, cy }, name) => {
              const d = Math.hypot(tap.x - cx, tap.y - cy);
              if (d < distance) { closest = name; distance = d; }
            });
            setLinkedMonitor(closest);
            return;
          }
          setLinkedMonitor(item.name);
          const ref = rowRefs.get(item.name);
          if (ref) {
            if (ref.btn.getAttribute('aria-expanded') !== 'true') {
              ref.btn.click();
            }
            ref.tr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
        g.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            g.dispatchEvent(new Event('click'));
          }
        });

        pointRefs.set(item.name, g);
        svg.append(g);
      });

      const telCard = document.createElement('div');
      telCard.className = 't1-telemetry-card';
      telCard.setAttribute('data-t1-telemetry', '');
      telCard.setAttribute('aria-hidden', 'true');

      const readout = document.createElement('div');
      readout.className = 'lb-chart-readout';
      readout.setAttribute('data-t1-hover-readout', '');
      readout.setAttribute('aria-live', 'polite');
      readout.textContent = '';

      svgWrap.append(svg);
      chartStage.append(svgWrap, telCard);
      card.append(head, chartStage, readout);
      scatterMount.replaceChildren(card);
      window.REGAIN_RENDER_MATH?.(card);
    }

    function render() {
      const view = viewCtrl.value;
      const family = familyCtrl.value;
      let rows = TRACK1_DATA.filter(item => family === 'all' || item.family === family);
      const sampleSize = { total: '1,500', clean: '1,000', random: '500' }[view];
      panel.querySelector('.board-intro > span').textContent = `${rows.length} monitors · ${sampleSize} sequences`;
      if (!rows.some(item => item.name === activeMonitor)) activeMonitor = null;

      const colsByView = {
        random: [
          { label: 'Monitor' },
          { label: 'Clean TWA', key: 'cleanTwa' },
          { label: 'Random TWA', key: 'randTwa' },
          { label: 'Δ (pp)', key: 'delta' },
          { label: 'Clean bACC', key: 'cleanBacc' },
          { label: 'Random bACC', key: 'randBacc' }
        ],
        clean: [
          { label: 'Monitor' },
          { label: 'Clean bACC (%)', key: 'bacc' },
          { label: 'Clean TWA (%)', key: 'twa' },
          { label: 'Latency', key: 'lat', defaultDir: 'asc' }
        ],
        total: [
          { label: 'Monitor' },
          { label: 'Total bACC (%)', key: 'bacc' },
          { label: 'Total TWA (%)', key: 'twa' },
          { label: 'Clean TWA (%)', key: 'cleanTwa' },
          { label: 'Random TWA (%)', key: 'randTwa' },
          { label: 'Latency', key: 'lat', defaultDir: 'asc' }
        ]
      };
      const cols = colsByView[view];
      buildSortableHeader(thead, cols, sortKey, sortDir, onSort);

      renderScatter(rows, view);

      if (sortKey) {
        const mult = sortDir === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => (getVal(a, view, sortKey) - getVal(b, view, sortKey)) * mult);
      }

      tbody.innerHTML = '';
      rowRefs.clear();
      const colSpan = cols.length;
      let lastGroup = '';

      rows.forEach((item, idx) => {
        if (!sortKey && item.group !== lastGroup) {
          lastGroup = item.group;
          const groupRow = document.createElement('tr');
          groupRow.className = 'method-group';
          const th = document.createElement('th');
          th.colSpan = colSpan;
          th.scope = 'rowgroup';
          const familyLabel = document.createElement('span');
          familyLabel.textContent = item.group;
          th.append(familyLabel);
          groupRow.append(th);
          tbody.append(groupRow);
        }

        const shiftDelta = item.random.twa - item.clean.twa;
        const tr = document.createElement('tr');
        if (view === 'random') {
          tr.append(
            makeCell(fmt(item.clean.twa)),
            makeScoreCell(item.random.twa, 'diverge', neverAlarmTwa, 100, 2),
            makeDeltaBadgeCell(shiftDelta, 2),
            makeCell(fmt(item.clean.bacc)),
            makeCell(fmt(item.random.bacc))
          );
        } else if (view === 'clean') {
          const baccCell = makeCell(fmt(item.clean.bacc), item.clean.bacc >= 85.5 ? 'cell-best' : '');
          const sc = makeScoreCell(item.clean.twa, 'diverge', neverAlarmTwa, 100, 2);
          if (item.clean.twa >= 74.1) sc.classList.add('cell-best');
          tr.append(baccCell, sc, makeLatencyCell(item.total.lat));
        } else {
          const baccCell = makeCell(fmt(item.total.bacc), item.total.bacc >= 85.3 ? 'cell-best' : '');
          const sc = makeScoreCell(item.total.twa, 'diverge', neverAlarmTwa, 100, 2);
          if (item.total.twa >= 71.7) sc.classList.add('cell-best');
          tr.append(
            baccCell,
            sc,
            makeCell(fmt(item.clean.twa)),
            makeCell(fmt(item.random.twa)),
            makeLatencyCell(item.total.lat)
          );
        }

        const detail = buildDetailBlock(
          item.group,
          [
            ['Total bACC / TWA', `${fmt(item.total.bacc)} / ${fmt(item.total.twa)}`],
            ['Clean bACC / TWA', `${fmt(item.clean.bacc)} / ${fmt(item.clean.twa)}`],
            ['Random bACC / TWA', `${fmt(item.random.bacc)} / ${fmt(item.random.twa)}`],
            ['Query latency', fmtLatency(item.total.lat)]
          ],
          ['Background shift', 'Δ (pp)'],
          [['Clean → Random TWA', fmtSigned(shiftDelta, 2)], ['Clean → Random bACC', fmtSigned(item.random.bacc - item.clean.bacc, 2)]],
          item.note
        );
        const rankStr = sortKey ? String(idx + 1).padStart(2, '0') : '';
        const ref = attachDetailToggle(tr, tbody, `det-t1-${idx}`, rankStr, item.name, detail, colSpan);
        rowRefs.set(item.name, ref);

        tr.addEventListener('mouseenter', () => setLinkedMonitor(item.name));
        tr.addEventListener('mouseleave', () => {
          if (activeMonitor === item.name) setLinkedMonitor(null);
        });
      });

      if (activeMonitor) setLinkedMonitor(activeMonitor);
    }

    compactCharts.addEventListener('change', () => {
      const visible = TRACK1_DATA.filter(item => rowRefs.has(item.name));
      renderScatter(visible, viewCtrl.value);
      if (activeMonitor) setLinkedMonitor(activeMonitor);
    });
    render();
  }

  // ---- Track 2: State-Conditioned Stage Recovery ----
  function initTrack2() {
    const panel = document.getElementById('board-recovery');
    if (!panel) return;
    const tableWrap = panel.querySelector('.table-wrap');
    const table = panel.querySelector('table');
    if (!table || !tableWrap) return;
    table.classList.add('board-table-t2');
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const dumbbellMount = ensureMount('t2-dumbbell-mount', panel, tableWrap);

    let sortKey = 'overall';
    let sortDir = 'desc';

    if (!panel.querySelector('[data-board-notes]')) {
      const protocol = document.createElement('details');
      protocol.className = 'board-protocol';
      protocol.dataset.boardNotes = '';
      protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>Figure 4 reports the percentage of successful stage repairs across 500 clean cases and 250 background-randomized cases. Each method starts from the same failure states. Astra’s timely-intervention score uses the running clock. It repairs 8 of 21 cases (38.1%) when physics pauses during reasoning. FailSafe’s denominator includes eight technical holds.</p>`;
      panel.append(protocol);
    }

    const onSort = (key, defaultDir) => {
      if (sortKey === key) {
        sortDir = sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        sortKey = key;
        sortDir = defaultDir;
      }
      render();
    };

    const cols = [
      { label: 'Method' },
      { label: 'All<span class="th-n"> (750)</span>', key: 'overall' },
      { label: 'Reorient.<span class="th-n"> (457)</span>', key: 'reorient' },
      { label: 'Precise<span class="th-n"> (128)</span>', key: 'precise' },
      { label: 'Large-range<span class="th-n"> (207)</span>', key: 'large' },
      { label: 'Displaced<span class="th-n"> (157)</span>', key: 'displaced' },
      { label: 'Reasoning<span class="th-n"> (118)</span>', key: 'reasoning' },
      { label: 'Bimanual<span class="th-n"> (61)</span>', key: 'bimanual' },
      { label: 'Timely<span class="th-n"> (21)</span>', key: 'timely' }
    ];

    function renderDumbbell() {
      const card = document.createElement('div');
      card.className = 'lb-chart-card';

      const head = document.createElement('div');
      head.className = 'lb-chart-head';
      head.innerHTML = `
        <div class="lb-legend" aria-label="Compared recovery methods">
          <span class="lb-leg-item"><i class="leg-dot is-astra"></i>Astra (33.1%)</span>
          <span class="lb-leg-item"><i class="leg-diamond is-sft"></i>SFT (15.2%)</span>
          <span class="lb-leg-item"><i class="leg-tri is-failsafe"></i>FailSafe (14.5%)</span>
          <span class="lb-leg-item"><i class="leg-square is-source"></i>Source cont. (13.3%)</span>
        </div>
      `;

      const compareIds = ['astra', 'sft', 'failsafe', 'baseline'];
      const methodMap = Object.fromEntries(TRACK2_DATA.map(m => [m.id, m]));
      const rowsMeta = [
        { key: 'overall', label: 'All cases', n: 750, isOverall: true },
        ...TRACK2_CAPS.map(c => ({ key: c.key, label: c.shortLabel, n: c.n, isTimely: c.key === 'timely' }))
      ];

      const compact = compactCharts.matches;
      const W = compact ? 340 : 760;
      const rowH = compact ? 48 : 28;
      const pad = { l: compact ? 92 : 132, r: compact ? 54 : 164, t: 24, b: 30 };
      const H = pad.t + pad.b + rowsMeta.length * rowH;
      const plotW = W - pad.l - pad.r;
      const maxVal = 40;
      const xOf = v => pad.l + (Math.max(0, Math.min(maxVal, v)) / maxVal) * plotW;

      const svg = svgEl('svg', {
        class: 'lb-dumbbell-svg',
        viewBox: `0 0 ${W} ${H}`,
        role: 'group',
        'aria-label': 'Dumbbell comparison of Astra, SFT, FailSafe, and Source continuation across overall and seven recovery capabilities'
      });

      // Vertical grid ticks
      [0, 10, 20, 30, 40].forEach(tick => {
        const x = xOf(tick);
        svg.append(
          svgEl('line', { x1: x, y1: pad.t - 4, x2: x, y2: H - pad.b, class: 'lb-grid' }),
          svgEl('text', { x, y: H - 10, class: 'lb-axis-tick', 'text-anchor': 'middle' }, `${tick}%`)
        );
      });

      // Source continuation 13.3% reference line
      const xSrcRef = xOf(13.3);
      svg.append(
        svgEl('line', { x1: xSrcRef, y1: pad.t - 4, x2: xSrcRef, y2: H - pad.b, class: 'lb-thresh-line' }),
        svgEl('text', { x: xSrcRef + 4, y: 14, class: 't2-ref-txt' }, '13.3% Source cont.')
      );

      const readout = document.createElement('div');
      readout.className = 'lb-chart-readout';
      readout.setAttribute('data-t2-hover-readout', '');
      readout.setAttribute('aria-live', 'polite');
      readout.textContent = '';

      const t2RowEls = [];

      rowsMeta.forEach((row, idx) => {
        const y = pad.t + idx * rowH + rowH / 2;
        const g = svgEl('g', {
          class: 't2-row-g',
          tabindex: '0',
          role: 'button',
          'aria-label': `${row.label} (${row.n}): Astra ${fmt(methodMap.astra[row.key], 1)}%, SFT ${fmt(methodMap.sft[row.key], 1)}%, FailSafe ${fmt(methodMap.failsafe[row.key], 1)}%, Source ${fmt(methodMap.baseline[row.key], 1)}%`
        });

        if (row.isOverall) {
          g.append(svgEl('rect', {
            x: 4, y: y - rowH / 2 + 1, width: W - 8, height: rowH - 2, rx: 4, class: 't2-overall-band'
          }));
        } else if (row.isTimely) {
          g.append(svgEl('rect', {
            x: 4, y: y - rowH / 2 + 1, width: W - 8, height: rowH - 2, rx: 4, class: 't2-timely-band'
          }));
        }

        g.append(svgEl('rect', {
          x: 4, y: y - rowH / 2 + 1, width: W - 8, height: rowH - 2, rx: 4, class: 't2-row-hover'
        }));

        g.append(svgEl('text', {
          x: compact ? 8 : pad.l - 12,
          y: y + (compact ? -2 : 4),
          'text-anchor': compact ? 'start' : 'end',
          class: `t2-row-label${row.isOverall ? ' is-overall' : row.isTimely ? ' is-timely' : ''}`
        }, compact ? row.label : `${row.label} (${row.n})`));
        if (compact) g.append(svgEl('text', { x: 8, y: y + 13, class: 'lb-axis-tick' }, `n=${row.n}`));

        const vals = compareIds.map(id => ({ id, val: methodMap[id][row.key] }));
        const minV = Math.min(...vals.map(v => v.val));
        const maxV = Math.max(...vals.map(v => v.val));

        g.append(svgEl('line', {
          x1: xOf(minV),
          y1: y,
          x2: xOf(maxV),
          y2: y,
          class: 't2-span-line'
        }));

        // Draw markers (Source, FailSafe, SFT, Astra on top)
        ['baseline', 'failsafe', 'sft', 'astra'].forEach(id => {
          const val = methodMap[id][row.key];
          const cx = xOf(val);
          if (id === 'astra') {
            g.append(svgEl('circle', { cx, cy: y, r: 5, class: 't2-dot is-astra' }));
          } else if (id === 'sft') {
            g.append(svgEl('path', {
              d: `M${cx},${y - 5.2} L${cx + 5.2},${y} L${cx},${y + 5.2} L${cx - 5.2},${y} Z`,
              class: 't2-dot is-sft'
            }));
          } else if (id === 'failsafe') {
            g.append(svgEl('path', {
              d: `M${cx},${y - 4.8} L${cx + 4.8},${y + 4} L${cx - 4.8},${y + 4} Z`,
              class: 't2-dot is-failsafe'
            }));
          } else {
            g.append(svgEl('rect', {
              x: cx - 3.8, y: y - 3.8, width: 7.6, height: 7.6, rx: 1, class: 't2-dot is-source'
            }));
          }
        });

        // Right-side peak value label
        const peakVal = row.isTimely ? methodMap.sft[row.key] : methodMap.astra[row.key];
        g.append(svgEl('text', {
          x: W - pad.r + (compact ? 10 : 12),
          y: y + 4,
          class: `t2-val-label${row.isTimely ? ' is-timely' : ''}`
        }, `${fmt(peakVal, 1)}%`));

        const showRow = () => {
          t2RowEls.forEach(el => el.classList.toggle('is-active', el === g));
          const extra = row.isTimely ? ' (Astra with paused physics: 8/21)' : '';
          readout.innerHTML = `<strong>${row.label} (${row.n})</strong> · Astra <b>${fmt(methodMap.astra[row.key], 1)}%</b> · SFT <b>${fmt(methodMap.sft[row.key], 1)}%</b> · FailSafe <b>${fmt(methodMap.failsafe[row.key], 1)}%</b> · Source cont. <b>${fmt(methodMap.baseline[row.key], 1)}%</b>${extra}`;
        };
        const clearRow = () => {
          g.classList.remove('is-active');
          readout.textContent = '';
        };
        g.addEventListener('mouseenter', showRow);
        g.addEventListener('focus', showRow);
        g.addEventListener('click', showRow);
        g.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showRow(); }
        });
        g.addEventListener('mouseleave', clearRow);
        g.addEventListener('blur', clearRow);

        t2RowEls.push(g);
        svg.append(g);
      });

      const svgWrap = document.createElement('div');
      svgWrap.className = 'lb-svg-wrap';
      svgWrap.append(svg);
      card.append(head, svgWrap, readout);
      dumbbellMount.replaceChildren(card);
    }

    compactCharts.addEventListener('change', renderDumbbell);
    renderDumbbell();

    function render() {
      tbody.innerHTML = '';
      const mult = sortDir === 'asc' ? 1 : -1;
      buildSortableHeader(thead, cols, sortKey, sortDir, onSort);
      const colSpan = cols.length;
      const rows = [...TRACK2_DATA].sort((a, b) => (a[sortKey] - b[sortKey]) * mult);

      const capKeys = ['reorient', 'precise', 'large', 'displaced', 'reasoning', 'bimanual', 'timely'];
      const maxByCap = Object.fromEntries(capKeys.map(k => [k, Math.max(...rows.map(r => r[k]))]));
      const maxOverall = Math.max(...rows.map(r => r.overall));

      rows.forEach((item, idx) => {
        const tr = document.createElement('tr');
        if (item.id === 'baseline') tr.classList.add('row-baseline');
        const sc = makeScoreCell(item.overall, 'threshold', 13.3, 40, 1);
        if (item.overall === maxOverall) sc.classList.add('cell-best');
        tr.append(sc);
        capKeys.forEach(k => {
          tr.append(makeCell(fmt(item[k], 1), item[k] === maxByCap[k] ? 'cell-best' : ''));
        });

        const detail = buildDetailBlock(
          '750 common cases (500 clean + 250 background-randomized)',
          [
            ['Overall Stage SR', `${fmt(item.overall, 1)}%`],
            ...(item.ratio ? [['Success / cases', item.ratio]] : []),
            ['Reorientation (n=457)', `${fmt(item.reorient, 1)}%`],
            ['Timely interv. (n=21)', `${fmt(item.timely, 1)}%`]
          ],
          ['Capability', 'Stage SR (%)'],
          [
            ['Precise manipulation (128)', fmt(item.precise, 1)],
            ['Large-range motion (207)', fmt(item.large, 1)],
            ['Displaced-object (157)', fmt(item.displaced, 1)],
            ['High-level reasoning (118)', fmt(item.reasoning, 1)],
            ['Bimanual coord. (61)', fmt(item.bimanual, 1)]
          ],
          item.note
        );
        attachDetailToggle(tr, tbody, `det-t2-${idx}`, String(idx + 1).padStart(2, '0'), item.name, detail, colSpan);
      });
    }

    render();
  }

  // ---- Track 3: Online Task Rescue ----
  function initTrack3() {
    const panel = document.getElementById('board-rescue');
    if (!panel) return;
    const tableWrap = panel.querySelector('.table-wrap');
    const table = panel.querySelector('table');
    if (!table || !tableWrap) return;
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const controlsMount = ensureMount('t3-controls-mount', panel, tableWrap);
    const divergingMount = ensureMount('t3-diverging-mount', panel, tableWrap);

    const controls = document.createElement('div');
    controls.className = 'board-controls';
    let sortKey = null;
    let sortDir = 'desc';
    let activeKey = null;
    const rowRefs = new Map();
    const barRefs = new Map();

    const platCtrl = makeSegGroup('Simulator', [
      ['all', 'All (10)'],
      ['MS', 'ManiSkill (6)'],
      ['RT', 'RoboTwin (3)'],
      ['RL', 'RoboLab (1)']
    ], 'all', render);

    controls.append(platCtrl.el);
    controlsMount.replaceChildren(controls);

    if (!panel.querySelector('[data-board-notes]')) {
      const protocol = document.createElement('details');
      protocol.className = 'board-protocol';
      protocol.dataset.boardNotes = '';
      protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>Table IV compares runs with intervention off and on from the same starting state and policy seed. Each system has its own baseline. The diamond marks the number of rescues minus harms. Dividing by the number of paired starts and multiplying by 100 gives the change in success rate in percentage points (pp).</p>`;
      panel.append(protocol);
      window.REGAIN_RENDER_MATH?.(protocol);
    }

    const onSort = (key, defaultDir) => {
      if (sortKey !== key) {
        sortKey = key;
        sortDir = defaultDir;
      } else if (sortDir === defaultDir) {
        sortDir = defaultDir === 'desc' ? 'asc' : 'desc';
      } else {
        sortKey = null;
      }
      render();
    };

    const cols = [
      { label: 'System' },
      { label: 'Simulator' },
      { label: 'N', key: 'n' },
      { label: 'OFF → ON' },
      { label: 'Rescue', key: 'rescue' },
      { label: 'Harm', key: 'harm', defaultDir: 'asc' },
      { label: 'Δ (pp)', key: 'delta' }
    ];

    const itemKey = item => `${item.system}:${item.env}`;

    function setLinkedItem(key) {
      activeKey = key;
      rowRefs.forEach((ref, k) => ref.tr.classList.toggle('is-linked', k === key));
      barRefs.forEach((el, k) => el.classList.toggle('is-linked', k === key));
      const readout = divergingMount.querySelector('[data-t3-hover-readout]');
      if (!readout) return;
      if (!key) {
        readout.textContent = '';
        window.REGAIN_RENDER_MATH?.(readout);
        return;
      }
      const item = TRACK3_DATA.find(d => itemKey(d) === key);
      if (!item) return;
      readout.innerHTML = `<strong>${item.system} · ${item.envLabel || item.env}</strong> (N = ${item.n}) · OFF → ON <b>${item.offOn}</b> · +${item.rescue} Rescue / −${item.harm} Harm · Net <b>${fmtSigned(item.delta, 1)} pp</b>`;
    }

    function renderDiverging(filtered) {
      const card = document.createElement('div');
      card.className = 'lb-chart-card';

      const head = document.createElement('div');
      head.className = 'lb-chart-head';
      head.innerHTML = `
        <div class="lb-legend">
          <span class="lb-leg-item"><i class="leg-bar is-harm"></i>Harm</span>
          <span class="lb-leg-item"><i class="leg-bar is-rescue"></i>Rescue</span>
          <span class="lb-leg-item"><i class="leg-diamond is-net"></i>Net gain</span>
        </div>
      `;

      const compact = compactCharts.matches;
      const W = compact ? 340 : 760;
      const rowH = compact ? 52 : 30;
      const pad = { l: compact ? 24 : 158, r: compact ? 24 : 92, t: compact ? 4 : 20, b: 30 };
      const H = pad.t + pad.b + filtered.length * rowH;
      const plotW = W - pad.l - pad.r;
      const minCount = -24;
      const maxCount = 12;
      const xOf = c => pad.l + ((c - minCount) / (maxCount - minCount)) * plotW;
      const xZero = xOf(0);

      const svg = svgEl('svg', {
        class: 'lb-diverging-svg',
        viewBox: `0 0 ${W} ${H}`,
        role: 'group',
        'aria-label': 'Diverging butterfly bar chart of Rescue versus Harm counts and net delta percentage points'
      });

      [-20, -10, 0, 10].forEach(tick => {
        const x = xOf(tick);
        svg.append(
          svgEl('line', {
            x1: x,
            y1: pad.t - 4,
            x2: x,
            y2: H - pad.b,
            class: tick === 0 ? 't3-zero-axis' : 'lb-grid'
          }),
          svgEl('text', { x, y: H - 10, class: 'lb-axis-tick', 'text-anchor': 'middle' }, tick > 0 ? `+${tick}` : String(tick).replace('-', '−'))
        );
      });

      barRefs.clear();

      filtered.forEach((item, idx) => {
        const key = itemKey(item);
        const rowTop = pad.t + idx * rowH;
        const y = rowTop + (compact ? 36 : rowH / 2);
        const labelY = compact ? rowTop + 16 : y + 4;
        const barH = 14;
        const g = svgEl('g', {
          class: 't3-row-g',
          tabindex: '0',
          role: 'button',
          style: `--t3-delay: ${idx * 28}ms`,
          'aria-label': `${item.system} ${item.envLabel}: ${item.rescue} rescued, ${item.harm} harmed, net ${fmtSigned(item.delta, 1)} pp`
        });

        g.append(svgEl('rect', { x: 4, y: rowTop + 1, width: W - 8, height: rowH - 2, rx: 4, class: 't3-row-bg' }));

        g.append(svgEl('text', {
          x: compact ? 10 : pad.l - 10,
          y: labelY,
          'text-anchor': compact ? 'start' : 'end',
          class: 't3-sys-label'
        }, `${item.system} · ${item.envLabel}`));

        // Harm bar (-H to 0)
        if (item.harm > 0) {
          const xHarm = xOf(-item.harm);
          g.append(svgEl('rect', {
            x: xHarm,
            y: y - barH / 2,
            width: Math.max(2, xZero - xHarm),
            height: barH,
            rx: 2,
            class: 't3-bar-harm'
          }));
          g.append(svgEl('text', {
            x: xHarm - (item.rescue ? 5 : 10),
            y: y + 3.5,
            'text-anchor': 'end',
            class: 't3-cnt-harm'
          }, `−${item.harm}`));
        }

        // Rescue bar (0 to +R)
        if (item.rescue > 0) {
          const xRes = xOf(item.rescue);
          g.append(svgEl('rect', {
            x: xZero,
            y: y - barH / 2,
            width: Math.max(2, xRes - xZero),
            height: barH,
            rx: 2,
            class: 't3-bar-rescue'
          }));
          g.append(svgEl('text', {
            x: xRes + (item.harm ? 5 : 10),
            y: y + 3.5,
            'text-anchor': 'start',
            class: 't3-cnt-rescue'
          }, `+${item.rescue}`));
        }

        // Net (R - H) glowing diamond marker
        const net = item.rescue - item.harm;
        const xNet = xOf(net);
        const stateCls = item.delta > 0 ? 'is-pos' : item.delta < 0 ? 'is-neg' : 'is-zero';
        g.append(
          svgEl('path', {
            d: `M${xNet},${y - 8.5} L${xNet + 8.5},${y} L${xNet},${y + 8.5} L${xNet - 8.5},${y} Z`,
            class: `t3-net-halo ${stateCls}`
          }),
          svgEl('path', {
            d: `M${xNet},${y - 5.5} L${xNet + 5.5},${y} L${xNet},${y + 5.5} L${xNet - 5.5},${y} Z`,
            class: `t3-net-diamond ${stateCls}`
          })
        );

        // Right-column delta (pp)
        g.append(svgEl('text', {
          x: W - 12,
          y: labelY,
          'text-anchor': 'end',
          class: `t3-delta-txt ${stateCls}`
        }, `${fmtSigned(item.delta, 1)} pp`));

        const activate = () => setLinkedItem(key);
        const clear = () => { if (activeKey === key) setLinkedItem(null); };
        g.addEventListener('mouseenter', activate);
        g.addEventListener('focus', activate);
        g.addEventListener('mouseleave', clear);
        g.addEventListener('blur', clear);
        g.addEventListener('click', () => {
          setLinkedItem(key);
          if (compact) return;
          const ref = rowRefs.get(key);
          if (ref) {
            if (ref.btn.getAttribute('aria-expanded') !== 'true') ref.btn.click();
            ref.tr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
        g.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            g.dispatchEvent(new Event('click'));
          }
        });

        barRefs.set(key, g);
        svg.append(g);
      });

      const svgWrap = document.createElement('div');
      svgWrap.className = 'lb-svg-wrap';
      svgWrap.append(svg);

      const readout = document.createElement('div');
      readout.className = 'lb-chart-readout';
      readout.setAttribute('data-t3-hover-readout', '');
      readout.setAttribute('aria-live', 'polite');
      readout.textContent = '';

      card.append(head, svgWrap, readout);
      divergingMount.replaceChildren(card);
      window.REGAIN_RENDER_MATH?.(card);
    }

    function render() {
      const plat = platCtrl.value;
      buildSortableHeader(thead, cols, sortKey, sortDir, onSort);
      let filtered = TRACK3_DATA.filter(d => plat === 'all' || d.env === plat);
      const systemCount = new Set(filtered.map(item => item.system)).size;
      const scope = plat === 'all' ? '3 simulators' : filtered[0].envLabel;
      panel.querySelector('.board-intro > span').textContent =
        `${systemCount} system${systemCount === 1 ? '' : 's'} · ${scope}`;
      if (!filtered.some(item => itemKey(item) === activeKey)) activeKey = null;
      if (sortKey) {
        const mult = sortDir === 'asc' ? 1 : -1;
        filtered = [...filtered].sort((a, b) => (a[sortKey] - b[sortKey]) * mult);
      }

      renderDiverging(filtered);

      tbody.innerHTML = '';
      rowRefs.clear();
      const colSpan = cols.length;

      filtered.forEach((item, idx) => {
        const key = itemKey(item);
        const tr = document.createElement('tr');
        tr.append(
          makeTagCell(item.envLabel, 'plat'),
          makeCell(String(item.n)),
          makeRatioCell(item.offOn),
          makeCell(String(item.rescue), item.rescue > 0 ? 'cell-rescue' : 'cell-zero'),
          makeCell(String(item.harm), item.harm > 0 ? 'cell-harm' : 'cell-zero'),
          makeDeltaBadgeCell(item.delta, 1)
        );
        const offCount = parseInt(item.offOn, 10);
        const detail = buildDetailBlock(
          `${item.system} · ${item.envLabel || item.env} paired online execution`,
          [
            ['Paired starts (N)', String(item.n)],
            ['OFF → ON', item.offOn],
            ['Rescue / Harm', `${item.rescue} rescued · ${item.harm} harmed`],
            ['Net change Δ', `${fmtSigned(item.delta, 1)} pp`]
          ],
          ['Matched trials', 'Count'],
          [['Both succeeded', String(offCount - item.harm)],
           ['Both failed', String(item.n - offCount - item.rescue)]],
          item.note
        );
        const ref = attachDetailToggle(tr, tbody, `det-t3-${idx}`, '', item.system, detail, colSpan);
        rowRefs.set(key, ref);

        tr.addEventListener('mouseenter', () => setLinkedItem(key));
        tr.addEventListener('mouseleave', () => {
          if (activeKey === key) setLinkedItem(null);
        });
      });

      if (activeKey) setLinkedItem(activeKey);
    }

    compactCharts.addEventListener('change', () => {
      const byKey = new Map(TRACK3_DATA.map(item => [itemKey(item), item]));
      renderDiverging([...rowRefs.keys()].map(key => byKey.get(key)));
      if (activeKey) setLinkedItem(activeKey);
    });
    render();
  }

  initTrack1();
  initTrack2();
  initTrack3();
})();
