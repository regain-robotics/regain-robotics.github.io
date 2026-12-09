/* REGAIN Interactive 3D Point Cloud + Multi-View + Y-Branch + EE Trajectory + Qpos Explorer
 * Pure native WebGL (zero external CDN dependencies).
 */
(function () {
  "use strict";

  const CASES = [
    {
      id: "robotwin_bread_skillet",
      label: "RoboTwin · Bread in Skillet",
      platform: "RoboTwin",
      policy: "FastWAM",
      failureType: "Contact instability",
      cams: ["head_camera", "front_camera", "left_camera", "right_camera"],
      jsonUrl: "static/data/pointclouds/robotwin_bread_skillet.json",
      mvFail: "static/videos/multiview/robotwin_bread_skillet_fail.mp4",
      mvRec: "static/videos/multiview/robotwin_bread_skillet_rec.mp4",
      initYaw: 0.55,
      initPitch: 0.48,
      initDist: 1.55
    },
    {
      id: "maniskill_peg_insertion",
      label: "ManiSkill · Peg Insertion",
      platform: "ManiSkill",
      policy: "FastWAM",
      failureType: "Spatial alignment",
      cams: ["base_camera", "capture_render_camera", "hand_camera"],
      jsonUrl: "static/data/pointclouds/maniskill_peg_insertion.json",
      mvFail: "static/videos/multiview/maniskill_peg_insertion_fail.mp4",
      mvRec: "static/videos/multiview/maniskill_peg_insertion_rec.mp4",
      initYaw: 0.72,
      initPitch: 0.42,
      initDist: 1.45
    },
    {
      id: "robolab_banana_cube",
      label: "RoboLab · Banana & Cube",
      platform: "RoboLab",
      policy: "Cosmos3-Edge",
      failureType: "Stagnation",
      cams: ["scene_camera", "shoulder", "wrist"],
      jsonUrl: "static/data/pointclouds/robolab_banana_cube.json",
      mvFail: "static/videos/multiview/robolab_banana_cube_fail.mp4",
      mvRec: "static/videos/multiview/robolab_banana_cube_rec.mp4",
      initYaw: -0.65,
      initPitch: 0.46,
      initDist: 1.65
    }
  ];

  // Minimal 4x4 matrix math (column-major for WebGL)
  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, center, up) {
    let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("WebGL shader error:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("WebGL link error:", gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function initPointCloudExplorer() {
    const mount = document.getElementById("pc-explorer-mount");
    if (!mount) return;

    mount.innerHTML = `
      <div class="pc-explorer">
        <div class="pc-topbar">
          <div class="pc-title-group">
            <span class="pc-kicker">Interactive 3D Point Cloud · Y-Shaped Branch &amp; Multi-View Sync</span>
            <h4 class="pc-title" data-pc-title>Place Bread in Skillet</h4>
            <span class="pc-prompt" data-pc-prompt>Loading metric 3D point cloud…</span>
          </div>
          <div class="viz-pill-group" role="tablist" aria-label="Select 3D point cloud episode" data-pc-tabs>
            ${CASES.map((c, i) => `<button type="button" class="viz-pill ${i === 0 ? "is-active" : ""}" role="tab" aria-selected="${i === 0}" data-pc-case="${i}">${c.label}</button>`).join("")}
          </div>
        </div>

        <div class="pc-stage-grid">
          <div class="pc-viewport-wrap">
            <canvas class="pc-canvas" data-pc-canvas aria-label="Interactive 3D colored point cloud viewport"></canvas>
            <div class="pc-hud-top">
              <div class="pc-badge-row">
                <span class="pc-badge is-fail" data-pc-branch-badge>Failure branch</span>
                <span class="pc-badge" data-pc-pts-badge>4,096 pts · metric XYZ</span>
                <span class="pc-badge is-anchor" data-pc-onset-badge>t* branch</span>
              </div>
              <div class="pc-hud-tools">
                <button type="button" class="pc-tool-btn is-active" data-pc-ee-toggle title="Toggle 3D sampled end-effector trajectory fan">EE Fan</button>
                <button type="button" class="pc-tool-btn" data-pc-orbit-toggle title="Toggle gentle auto-orbit">Auto-Orbit</button>
                <button type="button" class="pc-tool-btn" data-pc-reset title="Reset 3D camera">Reset</button>
              </div>
            </div>
            <div class="pc-hud-hint">Drag to orbit · Scroll to zoom · Double-click to reset</div>
            <div class="pc-loading" data-pc-loading>Loading 3D point cloud…</div>
          </div>

          <div class="pc-side-panel">
            <div class="pc-mv-wrap">
              <div class="pc-subhead">
                <span>Synchronized Multi-View Cameras</span>
                <span data-pc-mv-label>4 views · 2×2</span>
              </div>
              <video class="pc-mv-video" data-pc-video muted loop playsinline preload="metadata"></video>
              <div class="pc-mv-cams" data-pc-cams></div>
            </div>
            <div class="pc-qpos-wrap">
              <div class="pc-subhead">
                <span>Measured Joint State (qpos) &amp; Y-Divergence</span>
                <span data-pc-chunk-badge>Action chunk</span>
              </div>
              <svg class="pc-qpos-svg" data-pc-qpos viewBox="0 0 360 112" preserveAspectRatio="none" aria-label="Joint state divergence between failure and recovery branches"></svg>
            </div>
          </div>
        </div>

        <div class="pc-controls">
          <button type="button" class="pc-play-btn" data-pc-play>Pause</button>
          <div class="pc-branch-toggle" role="group" aria-label="Switch Y-shaped branch">
            <button type="button" class="pc-branch-btn is-fail is-active" data-pc-branch="fail">Failure branch</button>
            <button type="button" class="pc-branch-btn is-rec" data-pc-branch="rec">Recovery branch</button>
          </div>
          <div class="pc-scrubber-wrap">
            <input type="range" class="pc-scrubber" data-pc-scrub min="0" max="31" value="0" aria-label="Scrub 3D point cloud timeline">
            <span class="pc-time-readout" data-pc-time>0.00 s · f0</span>
          </div>
        </div>
      </div>
    `;

    const canvas = mount.querySelector("[data-pc-canvas]");
    const loadingEl = mount.querySelector("[data-pc-loading]");
    const titleEl = mount.querySelector("[data-pc-title]");
    const promptEl = mount.querySelector("[data-pc-prompt]");
    const branchBadge = mount.querySelector("[data-pc-branch-badge]");
    const ptsBadge = mount.querySelector("[data-pc-pts-badge]");
    const onsetBadge = mount.querySelector("[data-pc-onset-badge]");
    const videoEl = mount.querySelector("[data-pc-video]");
    const mvLabelEl = mount.querySelector("[data-pc-mv-label]");
    const camsEl = mount.querySelector("[data-pc-cams]");
    const qposSvg = mount.querySelector("[data-pc-qpos]");
    const chunkBadge = mount.querySelector("[data-pc-chunk-badge]");
    const playBtn = mount.querySelector("[data-pc-play]");
    const scrubEl = mount.querySelector("[data-pc-scrub]");
    const timeEl = mount.querySelector("[data-pc-time]");
    const eeBtn = mount.querySelector("[data-pc-ee-toggle]");
    const orbitBtn = mount.querySelector("[data-pc-orbit-toggle]");
    const resetBtn = mount.querySelector("[data-pc-reset]");

    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, preserveDrawingBuffer: false });
    if (!gl) {
      loadingEl.textContent = "WebGL is unavailable in this browser.";
      return;
    }

    const ptVS = `
      attribute vec3 aPos;
      attribute vec3 aCol;
      uniform mat4 uMVP;
      uniform float uPointSize;
      varying vec3 vCol;
      void main() {
        gl_Position = uMVP * vec4(aPos, 1.0);
        gl_PointSize = clamp(uPointSize / max(0.35, gl_Position.w), 2.0, 9.0);
        vCol = aCol;
      }
    `;
    const ptFS = `
      precision mediump float;
      varying vec3 vCol;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        if (dot(c, c) > 0.25) discard;
        gl_FragColor = vec4(vCol, 1.0);
      }
    `;
    const lineVS = `
      attribute vec3 aPos;
      uniform mat4 uMVP;
      void main() {
        gl_Position = uMVP * vec4(aPos, 1.0);
      }
    `;
    const lineFS = `
      precision mediump float;
      uniform vec4 uColor;
      void main() {
        gl_FragColor = uColor;
      }
    `;

    const ptProg = createProgram(gl, ptVS, ptFS);
    const lineProg = createProgram(gl, lineVS, lineFS);
    const posBuf = gl.createBuffer();
    const colBuf = gl.createBuffer();
    const lineBuf = gl.createBuffer();
    const gridBuf = gl.createBuffer();

    // Subtle ground grid on Z=0 (in centered coords, drawn at bottom of bbox)
    function buildGrid(yFloor) {
      const verts = [];
      const ext = 0.7;
      const step = 0.14;
      for (let v = -ext; v <= ext + 1e-4; v += step) {
        verts.push(-ext, v, yFloor, ext, v, yFloor);
        verts.push(v, -ext, yFloor, v, ext, yFloor);
      }
      return new Float32Array(verts);
    }

    const cache = new Map();
    const state = {
      caseIdx: 0,
      branch: "fail", // 'fail' | 'rec'
      frameIdx: 0,
      playing: true,
      showEE: true,
      autoOrbit: false,
      yaw: CASES[0].initYaw,
      pitch: CASES[0].initPitch,
      dist: CASES[0].initDist,
      data: null,
      gridCount: 0,
      lastTick: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      inView: true
    };

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, canvas.clientWidth);
      const h = Math.max(260, canvas.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
    }

    async function loadCase(idx) {
      state.caseIdx = idx;
      const spec = CASES[idx];
      state.yaw = spec.initYaw;
      state.pitch = spec.initPitch;
      state.dist = spec.initDist;
      state.branch = "fail";
      state.frameIdx = 0;

      mount.querySelectorAll("[data-pc-case]").forEach((b, i) => {
        b.classList.toggle("is-active", i === idx);
        b.setAttribute("aria-selected", String(i === idx));
      });
      mount.querySelectorAll("[data-pc-branch]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.pcBranch === "fail");
      });

      titleEl.textContent = `${spec.platform} · ${spec.label.split("·")[1]?.trim() || spec.label}`;
      mvLabelEl.textContent = `${spec.cams.length} views · ${spec.cams.length === 4 ? "2×2" : "1×3"}`;
      camsEl.innerHTML = spec.cams.map((c) => `<span class="pc-cam-chip">${c.replace(/_/g, " ")}</span>`).join("");

      loadingEl.hidden = false;
      loadingEl.textContent = `Loading ${spec.platform} 3D point cloud…`;

      let entry = cache.get(spec.id);
      if (!entry) {
        const meta = await fetch(spec.jsonUrl).then((r) => r.json());
        const buf = await fetch(meta.bin_file).then((r) => r.arrayBuffer());
        const nPts = meta.n_pts;
        const totalFrames = meta.n_fail_frames + meta.n_rec_frames;
        const bmin = meta.bbox_min;
        const bmax = meta.bbox_max;
        const center = [
          (bmin[0] + bmax[0]) * 0.5,
          (bmin[1] + bmax[1]) * 0.5,
          (bmin[2] + bmax[2]) * 0.5
        ];
        const span = [
          Math.max(1e-4, bmax[0] - bmin[0]),
          Math.max(1e-4, bmax[1] - bmin[1]),
          Math.max(1e-4, bmax[2] - bmin[2])
        ];
        const scale = 1.15 / Math.max(span[0], span[1], span[2]);

        const frameStride = nPts * 6 + nPts * 3;
        const framesPos = new Array(totalFrames);
        const framesCol = new Array(totalFrames);
        const bytes = new Uint8Array(buf);
        const dv = new DataView(buf);

        for (let fi = 0; fi < totalFrames; fi++) {
          const base = fi * frameStride;
          const pos = new Float32Array(nPts * 3);
          const col = new Float32Array(nPts * 3);
          const colBase = base + nPts * 6;
          for (let p = 0; p < nPts; p++) {
            const pOff = base + p * 6;
            const x = bmin[0] + (dv.getUint16(pOff, true) / 65535.0) * span[0];
            const y = bmin[1] + (dv.getUint16(pOff + 2, true) / 65535.0) * span[1];
            const z = bmin[2] + (dv.getUint16(pOff + 4, true) / 65535.0) * span[2];
            pos[p * 3] = (x - center[0]) * scale;
            pos[p * 3 + 1] = (y - center[1]) * scale;
            pos[p * 3 + 2] = (z - center[2]) * scale;

            const cOff = colBase + p * 3;
            col[p * 3] = bytes[cOff] / 255.0;
            col[p * 3 + 1] = bytes[cOff + 1] / 255.0;
            col[p * 3 + 2] = bytes[cOff + 2] / 255.0;
          }
          framesPos[fi] = pos;
          framesCol[fi] = col;
        }

        // Transform EE curves into same centered/scaled 3D coordinates
        const eeCurves = [];
        if (meta.ee_overlay && meta.ee_overlay.fail_curves) {
          for (const curve of meta.ee_overlay.fail_curves) {
            if (!curve || curve.length < 2) continue;
            const arr = new Float32Array(curve.length * 3);
            for (let k = 0; k < curve.length; k++) {
              arr[k * 3] = (curve[k][0] - center[0]) * scale;
              arr[k * 3 + 1] = (curve[k][1] - center[1]) * scale;
              arr[k * 3 + 2] = (curve[k][2] - center[2]) * scale;
            }
            eeCurves.push(arr);
          }
        }

        const zFloor = (bmin[2] - center[2]) * scale;
        entry = { meta, framesPos, framesCol, eeCurves, zFloor };
        cache.set(spec.id, entry);
      }

      state.data = entry;
      const gridVerts = buildGrid(entry.zFloor);
      state.gridCount = gridVerts.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf);
      gl.bufferData(gl.ARRAY_BUFFER, gridVerts, gl.STATIC_DRAW);

      const m = entry.meta;
      promptEl.textContent = `${m.policy} · ${m.failure_type} · "${m.prompt}"`;
      ptsBadge.textContent = `${m.n_pts.toLocaleString()} pts · metric XYZ`;
      onsetBadge.textContent = `t* = ${m.branch_time.toFixed(2)}s`;
      if (m.action_chunk_info && m.action_chunk_info.shape) {
        const s = m.action_chunk_info.shape;
        chunkBadge.textContent = `${s[0]} queries · H=${s[1]} chunk`;
      } else {
        chunkBadge.textContent = `qpos trajectories`;
      }

      setBranch("fail", true);
      renderQposChart();
      loadingEl.hidden = true;
    }

    function setBranch(branch, resetFrame) {
      state.branch = branch;
      if (resetFrame) state.frameIdx = 0;
      const spec = CASES[state.caseIdx];
      const m = state.data.meta;
      const maxF = branch === "fail" ? m.n_fail_frames - 1 : m.n_rec_frames - 1;
      scrubEl.max = String(Math.max(0, maxF));
      scrubEl.value = String(Math.min(state.frameIdx, maxF));

      mount.querySelectorAll("[data-pc-branch]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.pcBranch === branch);
      });
      branchBadge.textContent = branch === "fail" ? "Failure branch" : "Recovery branch ✓";
      branchBadge.classList.toggle("is-fail", branch === "fail");
      branchBadge.classList.toggle("is-rec", branch === "rec");

      const targetSrc = branch === "fail" ? spec.mvFail : spec.mvRec;
      if (videoEl.getAttribute("src") !== targetSrc) {
        videoEl.setAttribute("src", targetSrc);
        videoEl.load();
      }
      if (state.playing) {
        videoEl.play().catch(() => {});
      }
      uploadCurrentFrame();
    }

    function uploadCurrentFrame() {
      if (!state.data) return;
      const m = state.data.meta;
      const offset = state.branch === "fail" ? 0 : m.n_fail_frames;
      const maxIdx = (state.branch === "fail" ? m.n_fail_frames : m.n_rec_frames) - 1;
      const fi = Math.max(0, Math.min(state.frameIdx, maxIdx));
      const absIdx = offset + fi;

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, state.data.framesPos[absIdx], gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.bufferData(gl.ARRAY_BUFFER, state.data.framesCol[absIdx], gl.DYNAMIC_DRAW);

      scrubEl.value = String(fi);
      const tArr = state.branch === "fail" ? m.fail_times : m.rec_times;
      const tVal = tArr[fi] != null ? tArr[fi] : 0;
      timeEl.textContent = `${tVal.toFixed(2)} s · f${fi + 1}/${maxIdx + 1}`;

      // Update playhead marker in qpos SVG
      const needle = qposSvg.querySelector("[data-qpos-needle]");
      if (needle) {
        const frac = maxIdx > 0 ? fi / maxIdx : 0;
        const x = state.branch === "fail"
          ? 12 + frac * 336
          : 12 + (m.fail_branch_slot / Math.max(1, m.n_fail_frames - 1)) * 336 + frac * (1 - m.fail_branch_slot / Math.max(1, m.n_fail_frames - 1)) * 336;
        needle.setAttribute("x1", x.toFixed(1));
        needle.setAttribute("x2", x.toFixed(1));
      }
    }

    function renderQposChart() {
      if (!state.data) return;
      const m = state.data.meta;
      const qf = m.qpos_fail || [];
      const qr = m.qpos_rec || [];
      if (!qf.length) {
        qposSvg.innerHTML = "";
        return;
      }
      // Plot 3 primary joint dimensions (0, 1, 2) for failure (coral) vs recovery (mint)
      const dims = [0, 1, 2].filter((d) => d < qf[0].length);
      let vmin = Infinity, vmax = -Infinity;
      for (const row of qf) for (const d of dims) { vmin = Math.min(vmin, row[d]); vmax = Math.max(vmax, row[d]); }
      for (const row of qr) for (const d of dims) { vmin = Math.min(vmin, row[d]); vmax = Math.max(vmax, row[d]); }
      const span = Math.max(0.05, vmax - vmin);
      const W = 360, H = 112, padX = 12, padY = 12;
      const branchFrac = m.fail_branch_slot / Math.max(1, qf.length - 1);
      const branchX = padX + branchFrac * (W - padX * 2);

      const makePath = (rows, dim, x0, x1) =>
        rows.map((r, i) => {
          const x = x0 + (i / Math.max(1, rows.length - 1)) * (x1 - x0);
          const y = H - padY - ((r[dim] - vmin) / span) * (H - padY * 2);
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(" ");

      let svg = `
        <line x1="${branchX.toFixed(1)}" y1="6" x2="${branchX.toFixed(1)}" y2="${H - 6}" stroke="rgba(245,166,35,0.65)" stroke-dasharray="3,3" stroke-width="1.2"/>
        <text x="${Math.min(W - 44, branchX + 4).toFixed(1)}" y="14" fill="#ffd07a" font-size="9" font-family="JetBrains Mono, monospace">t* split</text>
      `;
      dims.forEach((d, idx) => {
        const op = idx === 0 ? 0.92 : idx === 1 ? 0.55 : 0.35;
        svg += `<path d="${makePath(qf, d, padX, W - padX)}" fill="none" stroke="rgba(255,94,87,${op})" stroke-width="${idx === 0 ? 1.8 : 1.1}"/>`;
        if (qr.length > 1) {
          svg += `<path d="${makePath(qr, d, branchX, W - padX)}" fill="none" stroke="rgba(42,212,170,${op})" stroke-width="${idx === 0 ? 1.9 : 1.15}"/>`;
        }
      });
      svg += `<line data-qpos-needle x1="${padX}" y1="6" x2="${padX}" y2="${H - 6}" stroke="rgba(255,255,255,0.75)" stroke-width="1.2"/>`;
      qposSvg.innerHTML = svg;
    }

    function renderGL(ts) {
      requestAnimationFrame(renderGL);
      if (!state.data || !state.inView) return;

      resizeCanvas();
      if (state.autoOrbit && !state.dragging) {
        state.yaw += 0.004;
      }

      // Advance frame at ~8 fps for crisp readable 3D motion
      if (state.playing && ts - state.lastTick > 125) {
        state.lastTick = ts;
        const m = state.data.meta;
        const nF = state.branch === "fail" ? m.n_fail_frames : m.n_rec_frames;
        state.frameIdx = (state.frameIdx + 1) % Math.max(1, nF);
        uploadCurrentFrame();
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);

      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = mat4Perspective(Math.PI / 4, aspect, 0.05, 20.0);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      const eye = [state.dist * cp * cy, state.dist * cp * sy, state.dist * sp];
      const view = mat4LookAt(eye, [0, 0, 0], [0, 0, 1]);
      const mvp = mat4Mul(proj, view);

      // 1. Draw subtle reference grid
      gl.useProgram(lineProg);
      const lPos = gl.getAttribLocation(lineProg, "aPos");
      const lMvp = gl.getUniformLocation(lineProg, "uMVP");
      const lCol = gl.getUniformLocation(lineProg, "uColor");
      gl.uniformMatrix4fv(lMvp, false, mvp);
      gl.uniform4f(lCol, 1.0, 1.0, 1.0, 0.09);
      gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf);
      gl.enableVertexAttribArray(lPos);
      gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, state.gridCount);

      // 2. Draw 3D point cloud
      gl.useProgram(ptProg);
      const pPos = gl.getAttribLocation(ptProg, "aPos");
      const pCol = gl.getAttribLocation(ptProg, "aCol");
      gl.uniformMatrix4fv(gl.getUniformLocation(ptProg, "uMVP"), false, mvp);
      gl.uniform1f(gl.getUniformLocation(ptProg, "uPointSize"), 5.4 * (window.devicePixelRatio || 1));

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(pPos);
      gl.vertexAttribPointer(pPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
      gl.enableVertexAttribArray(pCol);
      gl.vertexAttribPointer(pCol, 3, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, state.data.meta.n_pts);

      // 3. Draw 3D EE sampled trajectory fan overlay
      if (state.showEE && state.data.eeCurves.length) {
        gl.useProgram(lineProg);
        gl.uniformMatrix4fv(lMvp, false, mvp);
        if (state.branch === "fail") {
          gl.uniform4f(lCol, 1.0, 0.42, 0.36, 0.92);
        } else {
          gl.uniform4f(lCol, 0.18, 0.86, 0.68, 0.92);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
        gl.enableVertexAttribArray(lPos);
        gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 0, 0);
        for (const curve of state.data.eeCurves) {
          gl.bufferData(gl.ARRAY_BUFFER, curve, gl.STREAM_DRAW);
          gl.drawArrays(gl.LINE_STRIP, 0, curve.length / 3);
        }
      }
    }

    // Pointer orbit & wheel zoom
    canvas.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.classList.add("is-dragging");
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.yaw -= dx * 0.008;
      state.pitch = Math.max(-1.2, Math.min(1.42, state.pitch + dy * 0.007));
    });
    const endDrag = () => {
      state.dragging = false;
      canvas.classList.remove("is-dragging");
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      state.dist = Math.max(0.65, Math.min(3.2, state.dist * (1 + e.deltaY * 0.001)));
    }, { passive: false });
    canvas.addEventListener("dblclick", () => {
      const spec = CASES[state.caseIdx];
      state.yaw = spec.initYaw;
      state.pitch = spec.initPitch;
      state.dist = spec.initDist;
    });

    // UI Controls
    mount.querySelectorAll("[data-pc-case]").forEach((btn) => {
      btn.addEventListener("click", () => loadCase(Number(btn.dataset.pcCase)));
    });
    mount.querySelectorAll("[data-pc-branch]").forEach((btn) => {
      btn.addEventListener("click", () => setBranch(btn.dataset.pcBranch, true));
    });
    playBtn.addEventListener("click", () => {
      state.playing = !state.playing;
      playBtn.textContent = state.playing ? "Pause" : "Play";
      if (state.playing) videoEl.play().catch(() => {});
      else videoEl.pause();
    });
    scrubEl.addEventListener("input", () => {
      state.playing = false;
      playBtn.textContent = "Play";
      videoEl.pause();
      state.frameIdx = Number(scrubEl.value);
      uploadCurrentFrame();
      if (videoEl.duration && Number(scrubEl.max) > 0) {
        videoEl.currentTime = (state.frameIdx / Number(scrubEl.max)) * videoEl.duration;
      }
    });
    eeBtn.addEventListener("click", () => {
      state.showEE = !state.showEE;
      eeBtn.classList.toggle("is-active", state.showEE);
    });
    orbitBtn.addEventListener("click", () => {
      state.autoOrbit = !state.autoOrbit;
      orbitBtn.classList.toggle("is-active", state.autoOrbit);
    });
    resetBtn.addEventListener("click", () => {
      const spec = CASES[state.caseIdx];
      state.yaw = spec.initYaw;
      state.pitch = spec.initPitch;
      state.dist = spec.initDist;
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        state.inView = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(mount);
    }

    loadCase(0);
    requestAnimationFrame(renderGL);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPointCloudExplorer);
  } else {
    initPointCloudExplorer();
  }
})();
