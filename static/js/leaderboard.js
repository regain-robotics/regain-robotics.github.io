// Interactive benchmark leaderboards.
(() => {
  const TRACK1_DATA = [
    // Policy-Signal Monitors
    {
      name: 'Hide-and-Seek', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 74.40, twa: 53.41 },
      random: { bacc: 70.00, twa: 52.05 },
      total: { bacc: 72.93, twa: 52.96, lat: 6.31 },
      note: 'Policy-signal monitor; responds in 6.31 ms but misses subtle slips and bumps.'
    },
    {
      name: 'FailureSpot', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 66.80, twa: 47.63 },
      random: { bacc: 66.60, twa: 46.40 },
      total: { bacc: 66.73, twa: 47.22, lat: 1.08 },
      note: 'Fastest query latency (1.08 ms) among all evaluated monitors.'
    },
    {
      name: 'ActProbe', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 70.70, twa: 43.46 },
      random: { bacc: 68.80, twa: 43.34 },
      total: { bacc: 70.07, twa: 43.42, lat: 1.37 },
      note: 'Action-space probe (1.37 ms latency).'
    },
    {
      name: 'SAFE-LSTM', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 62.80, twa: 38.97 },
      random: { bacc: 60.80, twa: 37.99 },
      total: { bacc: 62.13, twa: 38.65, lat: 12.91 },
      note: 'Policy-signal LSTM monitor.'
    },
    {
      name: 'SAFE-MLP', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 70.00, twa: 39.70 },
      random: { bacc: 66.00, twa: 37.08 },
      total: { bacc: 68.67, twa: 38.83, lat: 9.96 },
      note: 'Policy-signal MLP monitor.'
    },
    {
      name: 'STAC', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 71.40, twa: 38.25 },
      random: { bacc: 69.00, twa: 37.51 },
      total: { bacc: 70.60, twa: 38.00, lat: 12728.80 },
      note: 'Action-consistency monitor with multi-second sampling latency.'
    },
    {
      name: 'FIPER', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 66.90, twa: 43.27 },
      random: { bacc: 60.60, twa: 43.11 },
      total: { bacc: 64.80, twa: 43.22, lat: 17255.08 },
      note: 'Runtime uncertainty/consistency monitor.'
    },
    {
      name: 'STAC-Single', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 60.30, twa: 36.98 },
      random: { bacc: 59.40, twa: 35.84 },
      total: { bacc: 60.00, twa: 36.60, lat: 1792.96 },
      note: 'Single-sample STAC variant.'
    },
    {
      name: 'LogpZO', group: 'Policy-Signal Monitors', family: 'lightweight',
      clean: { bacc: 59.50, twa: 37.10 },
      random: { bacc: 49.20, twa: 28.27 },
      total: { bacc: 56.07, twa: 34.15, lat: 118.44 },
      note: 'Drops from 37.10 TWA (Clean) to 28.27 TWA (Random) under background shift.'
    },

    // Local Visual Monitors
    {
      name: 'LLaVA-OV-7B FS', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 81.40, twa: 74.16 },
      random: { bacc: 70.60, twa: 66.79 },
      total: { bacc: 77.80, twa: 71.70, lat: 222.20 },
      note: 'Highest Total TWA (71.70) across all 25 monitors; sensitive to background shifts (74.16 Clean → 66.79 Random).'
    },
    {
      name: 'Qwen3.5-0.8B FS†', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 78.70, twa: 71.21 },
      random: { bacc: 72.60, twa: 67.55 },
      total: { bacc: 76.67, twa: 69.99, lat: 114.25 },
      note: '† Qwen adaptation of FailSafe; rises from 45.98 (Base) to 69.99 TWA at 114.25 ms and ranks #1 on physical Franka.'
    },
    {
      name: 'Qwen3.5-4B FS†', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 77.60, twa: 72.03 },
      random: { bacc: 66.60, twa: 63.64 },
      total: { bacc: 73.93, twa: 69.24, lat: 167.00 },
      note: '† Qwen adaptation of FailSafe (69.24 Total TWA at 167.00 ms).'
    },
    {
      name: 'Robo-Dopamine', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 75.30, twa: 59.70 },
      random: { bacc: 75.20, twa: 59.37 },
      total: { bacc: 75.27, twa: 59.59, lat: 500.37 },
      note: 'General process reward model; robust to background shift (59.70 Clean → 59.37 Random).'
    },
    {
      name: 'RoboMeter', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 70.00, twa: 56.95 },
      random: { bacc: 70.00, twa: 58.19 },
      total: { bacc: 70.00, twa: 57.37, lat: 402.40 },
      note: 'General-purpose robotic reward model; changes by under two points under background shift.'
    },
    {
      name: 'Qwen3.5-4B Base', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 53.90, twa: 41.30 },
      random: { bacc: 56.40, twa: 43.54 },
      total: { bacc: 54.73, twa: 42.04, lat: 416.82 },
      note: 'Unadapted 4B multimodal backbone.'
    },
    {
      name: 'Qwen3.5-0.8B Base', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 58.80, twa: 45.43 },
      random: { bacc: 57.00, twa: 47.07 },
      total: { bacc: 58.20, twa: 45.98, lat: 472.35 },
      note: 'Unadapted 0.8B multimodal backbone.'
    },
    {
      name: 'Qwen3-VL', group: 'Local Visual Monitors', family: 'vlm',
      clean: { bacc: 62.10, twa: 46.48 },
      random: { bacc: 55.40, twa: 43.27 },
      total: { bacc: 59.87, twa: 45.41, lat: 484.95 },
      note: 'bACC drops from 64.07% (full-video) to 55.07% (prefix queries) on 1,500 trajectories.'
    },

    // API Monitors — Prefix-style
    {
      name: 'GPT 6.1 Sol (Prefix)', group: 'API Monitors · Prefix-style', family: 'api',
      clean: { bacc: 85.50, twa: 59.73 },
      random: { bacc: 85.00, twa: 60.80 },
      total: { bacc: 85.33, twa: 60.08, lat: 5461.77 },
      note: 'Leads in Total bACC (85.33%) yet reaches only 60.08 TWA at 5.46 s per query.'
    },
    {
      name: 'GPT-6 Astra (Prefix)', group: 'API Monitors · Prefix-style', family: 'api',
      clean: { bacc: 84.80, twa: 57.69 },
      random: { bacc: 83.80, twa: 56.21 },
      total: { bacc: 84.47, twa: 57.20, lat: 10755.61 },
      note: 'Prefix-style API monitor (84.47% bACC, 57.20 TWA).'
    },
    {
      name: 'Gemini 3.8 Flash (Prefix)', group: 'API Monitors · Prefix-style', family: 'api',
      clean: { bacc: 77.10, twa: 67.22 },
      random: { bacc: 76.40, twa: 65.31 },
      total: { bacc: 76.87, twa: 66.58, lat: 41169.71 },
      note: 'Highest API TWA (66.58) with 41.17 s per-query latency.'
    },
    {
      name: 'DeepSeek V4.1 Flash (Prefix)', group: 'API Monitors · Prefix-style', family: 'api',
      clean: { bacc: 79.40, twa: 51.48 },
      random: { bacc: 81.00, twa: 52.04 },
      total: { bacc: 79.93, twa: 51.67, lat: 6318.00 },
      note: 'Prefix-style API monitor (79.93% bACC, 51.67 TWA).'
    },

    // API Monitors — Window-style
    {
      name: 'GPT 6.1 Sol (Window)', group: 'API Monitors · Window-style', family: 'api',
      clean: { bacc: 55.90, twa: 51.92 },
      random: { bacc: 53.60, twa: 47.57 },
      total: { bacc: 55.13, twa: 50.47, lat: 9811.25 },
      note: 'Window queries raise false alarms on successes from 9.9% (prefix) to 89.3%.'
    },
    {
      name: 'GPT-6 Astra (Window)', group: 'API Monitors · Window-style', family: 'api',
      clean: { bacc: 55.70, twa: 50.24 },
      random: { bacc: 54.60, twa: 47.54 },
      total: { bacc: 55.33, twa: 49.34, lat: 19075.29 },
      note: 'Window-style API monitor.'
    },
    {
      name: 'Gemini 3.8 Flash (Window)', group: 'API Monitors · Window-style', family: 'api',
      clean: { bacc: 50.20, twa: 42.78 },
      random: { bacc: 50.80, twa: 41.09 },
      total: { bacc: 50.40, twa: 42.21, lat: 84443.93 },
      note: 'Window-style API monitor.'
    },
    {
      name: 'DeepSeek V4.1 Flash (Window)', group: 'API Monitors · Window-style', family: 'api',
      clean: { bacc: 51.90, twa: 38.73 },
      random: { bacc: 51.60, twa: 39.27 },
      total: { bacc: 51.80, twa: 38.91, lat: 5910.33 },
      note: 'Window-style API monitor.'
    }
  ];

  const TRACK2_DATA = [
    {
      name: 'Astra', overall: 33.1, ratio: '248/750',
      reorient: 36.5, precise: 25.8, large: 24.6, displaced: 25.5, reasoning: 28.0, bimanual: 14.8, timely: 0.0,
      note: 'GPT-6 Astra repairs 248/750 cases (33.1%) and leads in 6 of 7 capabilities. On 21 time-sensitive cases, repairs 8 when physics pauses and 0 under physical clock. Post-repair: 55 finish at handoff, 73/193 (37.8%) completed by source policy (128/248 overall).'
    },
    {
      name: 'SFT', overall: 15.2, ratio: '114/750',
      reorient: 16.8, precise: 11.7, large: 15.9, displaced: 12.1, reasoning: 9.3, bimanual: 8.2, timely: 14.3,
      note: 'Recovery-SFT leads on timely intervention (14.3%) under real physical time.'
    },
    {
      name: 'FailSafe', overall: 14.5, ratio: '109/750',
      reorient: 17.9, precise: 11.7, large: 9.7, displaced: 19.1, reasoning: 8.5, bimanual: 9.8, timely: 4.8,
      note: 'Anchored corrective policy; denominator on timely intervention includes eight technical holds.'
    },
    {
      name: 'Source cont.', overall: 13.3, ratio: '100/750',
      reorient: 15.3, precise: 9.4, large: 8.2, displaced: 19.7, reasoning: 7.6, bimanual: 8.2, timely: 0.0,
      note: 'Original source policy π_src continued directly from the reviewed failure state (100/750).'
    },
    {
      name: 'Retract & retry', overall: 11.7, ratio: '88/750',
      reorient: 13.6, precise: 7.0, large: 10.1, displaced: 16.6, reasoning: 13.6, bimanual: 1.6, timely: 0.0,
      note: 'Retract-and-retry baseline from the shared failure state (88/750).'
    },
    {
      name: 'AgentChord', overall: 9.7, ratio: '73/750',
      reorient: 10.5, precise: 3.1, large: 14.0, displaced: 3.2, reasoning: 6.8, bimanual: 3.3, timely: 0.0,
      note: 'Outperforms direct continuation and retract-and-retry on large-range motion (14.0%).'
    },
    {
      name: 'Phoenix', overall: 3.2, ratio: '24/750',
      reorient: 3.1, precise: 2.3, large: 3.9, displaced: 1.9, reasoning: 3.4, bimanual: 4.9, timely: 0.0,
      note: 'Motion-conditioned recovery baseline (24/750).'
    }
  ];

  const TRACK3_DATA = [
    {
      system: 'BGR', env: 'MS', n: 82, offOn: '34 → 16', rescue: 3, harm: 21, delta: -22.0,
      note: '3 rescues vs. 21 harms across 82 paired starts in ManiSkill (−22.0 pp).'
    },
    {
      system: 'BGR', env: 'RT', n: 172, offOn: '110 → 103', rescue: 4, harm: 11, delta: -4.1,
      note: '4 rescues vs. 11 harms across 172 paired starts in RoboTwin (−4.1 pp).'
    },
    {
      system: 'BGR', env: 'RL', n: 100, offOn: '47 → 47', rescue: 3, harm: 3, delta: 0.0,
      note: '3 rescues vs. 3 harms across 100 paired starts in RoboLab (0.0 pp).'
    },
    {
      system: 'VLA-Corrector', env: 'MS', n: 82, offOn: '29 → 33', rescue: 5, harm: 1, delta: 4.9,
      note: '5 rescues vs. 1 harm across 82 paired starts in ManiSkill (+4.9 pp).'
    },
    {
      system: 'VLA-Corrector', env: 'RT', n: 172, offOn: '108 → 103', rescue: 8, harm: 13, delta: -2.9,
      note: '8 rescues vs. 13 harms across 172 paired starts in RoboTwin (−2.9 pp).'
    },
    {
      system: 'CARE', env: 'MS', n: 82, offOn: '2 → 4', rescue: 3, harm: 1, delta: 2.4,
      note: '3 rescues vs. 1 harm across 82 paired starts in ManiSkill (+2.4 pp).'
    },
    {
      system: 'CycleVLA', env: 'MS', n: 82, offOn: '20 → 25', rescue: 6, harm: 1, delta: 6.1,
      note: '6 rescues vs. 1 harm across 82 paired starts in ManiSkill (+6.1 pp).'
    },
    {
      system: 'ReCoVLA', env: 'MS', n: 82, offOn: '35 → 31', rescue: 0, harm: 4, delta: -4.9,
      note: '0 rescues vs. 4 harms across 82 paired starts in ManiSkill (−4.9 pp).'
    },
    {
      system: 'RESETTLE', env: 'MS', n: 82, offOn: '34 → 32', rescue: 2, harm: 4, delta: -2.4,
      note: '2 rescues vs. 4 harms across 82 paired starts in ManiSkill (−2.4 pp).'
    },
    {
      system: 'Spotter + Astra', env: 'RT', n: 172, offOn: '98 → 102', rescue: 8, harm: 4, delta: 2.3,
      note: '8 rescues vs. 4 harms across 172 paired starts in RoboTwin (+2.3 pp).'
    }
  ];

  const fmt = (val, digits = 2) => (val === null || val === undefined ? '—' : Number(val).toFixed(digits));
  const fmtSigned = val => (val === null || val === undefined ? '—' : `${val > 0 ? '+' : val < 0 ? '−' : ''}${Math.abs(Number(val)).toFixed(2)}`);

  function makeScoreCell(val, mode = 'plain', baseline = 50, maxVal = 40) {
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
    num.textContent = fmt(val);

    if (mode === 'diverge') {
      const rail = document.createElement('span');
      rail.className = 'micro-diverge';
      rail.setAttribute('aria-hidden', 'true');
      rail.title = `Baseline: ${baseline}% (never-alarm)`;
      const delta = Number(val) - baseline;
      const pct = Math.min(50, Math.abs(delta) / 30 * 50);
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
      b.setAttribute('aria-pressed', String(val === current));
      b.addEventListener('click', () => {
        if (current === val) return;
        current = val;
        btns.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.val === current)));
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
        btn.innerHTML = `${col.label}<span class="sort-arrow" aria-hidden="true">${arrow}</span>`;
        btn.addEventListener('click', () => onSort(col.key, col.defaultDir || 'desc'));
        th.append(btn);
      }
      tr.append(th);
    });
    thead.append(tr);
  }

  function makeDeltaBadgeCell(val) {
    const td = document.createElement('td');
    td.className = 'board-delta';
    if (val === null || val === undefined) {
      td.textContent = '—';
      return td;
    }
    const badge = document.createElement('span');
    badge.className = `delta-badge ${val > 0 ? 'is-pos' : val < 0 ? 'is-neg' : 'is-zero'}`;
    badge.textContent = fmtSigned(val);
    td.append(badge);
    return td;
  }

  function fmtLatency(ms) {
    if (ms === null || ms === undefined) return '—';
    if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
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
    const intro = panel.querySelector('.board-intro');

    const controls = document.createElement('div');
    controls.className = 'board-controls';
    let sortKey = null;
    let sortDir = 'desc';

    const viewCtrl = makeSegGroup('View', [
      ['total', 'Total (1,500)'],
      ['clean', 'Clean (1,000)'],
      ['random', 'Random (500)']
    ], 'total', () => { sortKey = null; render(); });

    const familyCtrl = makeSegGroup('Family', [
      ['all', 'All (25)'],
      ['lightweight', 'Policy-Signal (9)'],
      ['vlm', 'Local Visual (8)'],
      ['api', 'API (8)']
    ], 'all', render);

    controls.append(viewCtrl.el, familyCtrl.el);
    intro.after(controls);

    const table = panel.querySelector('table');
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const protocol = document.createElement('details');
    protocol.className = 'board-protocol';
    protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>TWA evaluates causal onset alignment at τ = 15 s and λ = 0.25 across 1,000 clean sequences and 500 background-randomized replays (1,500 total). FS denotes FailSafe; † marks Qwen adaptations. Click any numeric column header to sort; click a third time to restore grouped order.</p>`;
    panel.append(protocol);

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
      return item.total[key];
    }

    function render() {
      const view = viewCtrl.value;
      const family = familyCtrl.value;
      let rows = TRACK1_DATA.filter(item => family === 'all' || item.family === family);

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

      if (sortKey) {
        const mult = sortDir === 'asc' ? 1 : -1;
        rows = [...rows].sort((a, b) => (getVal(a, view, sortKey) - getVal(b, view, sortKey)) * mult);
      }

      tbody.innerHTML = '';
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
          th.textContent = item.group;
          groupRow.append(th);
          tbody.append(groupRow);
        }

        const shiftDelta = item.random.twa - item.clean.twa;
        const tr = document.createElement('tr');
        if (view === 'random') {
          tr.append(
            makeCell(fmt(item.clean.twa)),
            makeScoreCell(item.random.twa, 'diverge', 50),
            makeDeltaBadgeCell(shiftDelta),
            makeCell(fmt(item.clean.bacc)),
            makeCell(fmt(item.random.bacc))
          );
        } else if (view === 'clean') {
          const baccCell = makeCell(fmt(item.clean.bacc), item.clean.bacc >= 85.5 ? 'cell-best' : '');
          const sc = makeScoreCell(item.clean.twa, 'diverge', 50);
          if (item.clean.twa >= 74.1) sc.classList.add('cell-best');
          tr.append(baccCell, sc, makeLatencyCell(item.total.lat));
        } else {
          const baccCell = makeCell(fmt(item.total.bacc), item.total.bacc >= 85.3 ? 'cell-best' : '');
          const sc = makeScoreCell(item.total.twa, 'diverge', 50);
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
          [['Clean → Random TWA', fmtSigned(shiftDelta)], ['Clean → Random bACC', fmtSigned(item.random.bacc - item.clean.bacc)]],
          item.note
        );
        const rankStr = sortKey ? String(idx + 1).padStart(2, '0') : '';
        attachDetailToggle(tr, tbody, `det-t1-${idx}`, rankStr, item.name, detail, colSpan);
      });
    }

    render();
  }

  // ---- Track 2: State-Conditioned Stage Recovery ----
  function initTrack2() {
    const panel = document.getElementById('board-recovery');
    if (!panel) return;
    const intro = panel.querySelector('.board-intro');

    let sortKey = 'overall';
    let sortDir = 'desc';

    const table = panel.querySelector('table');
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const protocol = document.createElement('details');
    protocol.className = 'board-protocol';
    protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>Stage SR (%) across 750 common cases (500 clean + 250 background-randomized) grouped by required recovery capability. Astra's timely-intervention cell uses the physical clock (8/21 when physics pauses during reasoning); FailSafe's denominator includes eight technical holds. Click any numeric column header to sort.</p>`;
    panel.append(protocol);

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
      { label: 'All (750)', key: 'overall' },
      { label: 'Reorient. (457)', key: 'reorient' },
      { label: 'Precise (128)', key: 'precise' },
      { label: 'Large-range (207)', key: 'large' },
      { label: 'Displaced (157)', key: 'displaced' },
      { label: 'Reasoning (118)', key: 'reasoning' },
      { label: 'Bimanual (61)', key: 'bimanual' },
      { label: 'Timely (21)', key: 'timely' }
    ];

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
        if (item.name === 'Source cont.') tr.classList.add('row-baseline');
        const sc = makeScoreCell(item.overall, 'threshold', 13.3, 40);
        if (item.overall === maxOverall) sc.classList.add('cell-best');
        tr.append(sc);
        capKeys.forEach(k => {
          tr.append(makeCell(fmt(item[k], 1), item[k] === maxByCap[k] ? 'cell-best' : ''));
        });

        const detail = buildDetailBlock(
          '750 common cases (500 clean + 250 background-randomized)',
          [
            ['Overall Stage SR', `${fmt(item.overall, 1)}%`],
            ['Success / cases', item.ratio],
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
    const intro = panel.querySelector('.board-intro');

    const controls = document.createElement('div');
    controls.className = 'board-controls';
    let sortKey = null;
    let sortDir = 'desc';

    const platCtrl = makeSegGroup('Env.', [
      ['all', 'All (10)'],
      ['MS', 'ManiSkill (6)'],
      ['RT', 'RoboTwin (3)'],
      ['RL', 'RoboLab (1)']
    ], 'all', render);

    controls.append(platCtrl.el);
    intro.after(controls);

    const table = panel.querySelector('table');
    const thead = table.tHead;
    const tbody = table.tBodies[0];

    const protocol = document.createElement('details');
    protocol.className = 'board-protocol';
    protocol.innerHTML = `<summary>Evaluation details &amp; footnotes</summary><p>Each system uses its own matched OFF baseline. OFF → ON counts task completions out of N paired starts; Rescue and Harm count pairs that flip in either direction; Δ = (R − H) / N in percentage points. Click any numeric column header to sort.</p>`;
    panel.append(protocol);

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
      { label: 'Env.' },
      { label: 'N', key: 'n' },
      { label: 'OFF → ON' },
      { label: 'Rescue', key: 'rescue' },
      { label: 'Harm', key: 'harm', defaultDir: 'asc' },
      { label: 'Δ (pp)', key: 'delta' }
    ];

    function render() {
      const plat = platCtrl.value;
      buildSortableHeader(thead, cols, sortKey, sortDir, onSort);
      let filtered = TRACK3_DATA.filter(d => plat === 'all' || d.env === plat);
      if (sortKey) {
        const mult = sortDir === 'asc' ? 1 : -1;
        filtered = [...filtered].sort((a, b) => (a[sortKey] - b[sortKey]) * mult);
      }
      tbody.innerHTML = '';
      const colSpan = cols.length;

      filtered.forEach((item, idx) => {
        const tr = document.createElement('tr');
        tr.append(
          makeTagCell(item.env, 'plat'),
          makeCell(String(item.n)),
          makeRatioCell(item.offOn),
          makeCell(String(item.rescue), item.rescue > 0 ? 'cell-rescue' : 'cell-zero'),
          makeCell(String(item.harm), item.harm > 0 ? 'cell-harm' : 'cell-zero'),
          makeDeltaBadgeCell(item.delta)
        );
        const detail = buildDetailBlock(
          `${item.system} · ${item.env} paired online execution`,
          [
            ['Paired starts (N)', String(item.n)],
            ['OFF → ON', item.offOn],
            ['Rescue / Harm', `${item.rescue} rescued · ${item.harm} harmed`],
            ['Net change Δ', `${fmtSigned(item.delta)} pp`]
          ],
          ['Summary', 'Detail'],
          [['Outcome', item.note]],
          item.note
        );
        attachDetailToggle(tr, tbody, `det-t3-${idx}`, '', item.system, detail, colSpan);
      });
    }

    render();
  }

  initTrack1();
  initTrack2();
  initTrack3();
})();
