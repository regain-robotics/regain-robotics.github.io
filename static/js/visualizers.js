/* REGAIN Extended Interactive Visualizers
 * 1. All-11 Real-RFM Failure Taxonomy Interactive Video Wall (Failure <-> Recovery toggle + Platform filter)
 * 2. Synchronized Video Variant Split-Wipe (Original vs. Background) + Embodiment Rollouts
 * 3. Track 2 Multi-Method Side-by-Side Arena (Astra vs. Recovery-SFT vs. Phoenix on identical failure states)
 */
(function () {
  "use strict";

  // Load the two long-page showcases only as they approach the viewport.
  // Scrolling away must not undo a pause the reader chose.
  function rolloutPlayer(video, button) {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = !("IntersectionObserver" in window);
    let paused = motion.matches;
    let source;
    function sync() {
      if (!source || !inView || document.hidden) {
        video.pause();
        return;
      }
      if (source !== video.getAttribute("src")) {
        video.src = source;
        video.load();
      }
      if (paused) video.pause();
      else video.play().catch(updateControl);
    }
    function updateControl() {
      if (!button) return;
      button.textContent = video.paused ? "▶" : "⏸";
      button.setAttribute("aria-label", video.paused ? "Play rollout" : "Pause rollout");
    }
    function toggle() {
      paused = !video.paused;
      sync();
    }
    if (!inView) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      }, { rootMargin: "120px 0px" });
      observer.observe(video);
    }
    video.addEventListener("click", toggle);
    video.addEventListener("play", updateControl);
    video.addEventListener("pause", updateControl);
    button?.addEventListener("click", toggle);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", () => {
      paused = motion.matches;
      sync();
    });
    return src => {
      source = src;
      sync();
      updateControl();
    };
  }

  function observeLazyVideos(container, isPausedFn) {
    const videos = Array.from(container.querySelectorAll("video[data-src]"));
    if (!videos.length) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const activate = (v) => {
      if (!v.getAttribute("src") && v.dataset.src) {
        v.src = v.dataset.src;
      }
      if (!motion.matches && !(isPausedFn && isPausedFn())) {
        v.play().catch(() => {});
      }
    };
    if (!("IntersectionObserver" in window)) {
      videos.forEach(activate);
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          activate(v);
        } else if (v.getAttribute("src")) {
          v.pause();
        }
      });
    }, { rootMargin: "200px 0px" });
    videos.forEach((v) => obs.observe(v));
    return obs;
  }

  /* =========================================================================
   * 1. ALL-11 FAILURE TAXONOMY — UNIFIED VIDEO SPOTLIGHT + DISTRIBUTION CHART
   * ========================================================================= */
  const FAIL11_ITEMS = [
    { key: "spatial_alignment",     label: "Spatial misalignment",  count: 4120, pct: 33.3, platform: "RoboTwin",  policy: "RDT" },
    { key: "stagnation",            label: "Stalled progress",      count: 3068, pct: 24.8, platform: "ManiSkill", policy: "π0-FAST" },
    { key: "contact_instability",   label: "Grasp slippage",        count: 1804, pct: 14.6, platform: "RoboTwin",  policy: "FastWAM" },
    { key: "gripper_control",       label: "Mistimed gripper",      count: 934,  pct: 7.6,  platform: "ManiSkill", policy: "π0.5" },
    { key: "grasp_miss",            label: "Insufficient motion",   count: 817,  pct: 6.6,  platform: "RoboTwin",  policy: "H-RDT" },
    { key: "target_selection",      label: "Wrong target",          count: 511,  pct: 4.1,  platform: "ManiSkill", policy: "LingBot-VA" },
    { key: "motion_path",           label: "Path collision",        count: 506,  pct: 4.1,  platform: "ManiSkill", policy: "π0-FAST" },
    { key: "orientation",           label: "Orientation error",     count: 386,  pct: 3.1,  platform: "ManiSkill", policy: "RDT" },
    { key: "overshoot",             label: "Excessive motion",      count: 99,   pct: 0.8,  platform: "ManiSkill", policy: "π0.5" },
    { key: "bimanual_coordination", label: "Bimanual coordination", count: 78,   pct: 0.6,  platform: "RoboTwin",  policy: "H-RDT" },
    { key: "task_sequence",         label: "Subtask misordering",   count: 45,   pct: 0.4,  platform: "RoboLab",   policy: "π0.5" }
  ];

  function initFail11Gallery() {
    const mount = document.getElementById("fail11-gallery-mount");
    if (!mount) return;

    let activeIdx = 0;
    let activeBranch = "fail"; // 'fail' | 'rec'

    mount.innerHTML = `
      <div class="f11-spot-layout f11-unified-layout">
        <div class="f11-spot-stage">
          <div class="f11-spot-media">
            <video data-f11-video muted loop playsinline preload="metadata" title="Click to pause / play"></video>
            <button type="button" class="rr-stage-pause" data-f11-pause aria-label="Play rollout">▶</button>
            <span class="fail11-branch-pill" data-f11-pill>Failure</span>
            <div class="f11-spot-branch-switch" role="group" aria-label="Switch branch">
              <button type="button" class="f11-b-btn is-active" data-f11-branch="fail">Failure</button>
              <button type="button" class="f11-b-btn" data-f11-branch="rec">Recovery ✓</button>
            </div>
          </div>
          <div class="f11-spot-bar">
            <div class="f11-spot-info">
              <strong data-f11-title></strong>
              <span data-f11-meta></span>
            </div>
            <div class="f11-spot-nav">
              <button type="button" class="f11-nav-btn" data-f11-prev aria-label="Previous failure type">←</button>
              <span class="f11-spot-count" data-f11-count>1 / 11</span>
              <button type="button" class="f11-nav-btn" data-f11-next aria-label="Next failure type">→</button>
            </div>
          </div>
        </div>

        <div id="fail11-chart-slot" class="f11-chart-slot" aria-label="Interactive 11-failure-type distribution chart"></div>
      </div>
    `;

    const video = mount.querySelector("[data-f11-video]");
    const setVideo = rolloutPlayer(video, mount.querySelector("[data-f11-pause]"));
    const pill = mount.querySelector("[data-f11-pill]");
    const titleEl = mount.querySelector("[data-f11-title]");
    const metaEl = mount.querySelector("[data-f11-meta]");
    const countEl = mount.querySelector("[data-f11-count]");
    const branchBtns = [...mount.querySelectorAll("[data-f11-branch]")];

    function renderActive(broadcast = true) {
      const it = FAIL11_ITEMS[activeIdx];
      const isRec = activeBranch === "rec";
      const src = `static/videos/failures/${it.key}_${activeBranch}.mp4?v=hd2`;
      setVideo(src);
      video.setAttribute("aria-label", `${it.label} ${isRec ? "recovery" : "failure"} rollout`);

      pill.textContent = isRec ? "Recovery ✓" : "Failure";
      pill.classList.toggle("is-rec", isRec);
      titleEl.textContent = it.label;
      metaEl.textContent = `${it.count.toLocaleString("en-US")} records (${it.pct.toFixed(1)}%) · ${it.platform} · ${it.policy}`;
      countEl.textContent = `${activeIdx + 1} / ${FAIL11_ITEMS.length}`;

      branchBtns.forEach((b) => {
        const active = b.dataset.f11Branch === activeBranch;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (broadcast) {
        window.dispatchEvent(new CustomEvent("regain:fail11-changed", { detail: { index: activeIdx } }));
      }
    }

    window.addEventListener("regain:fail11-select", (e) => {
      const idx = Number(e.detail && e.detail.index);
      if (Number.isInteger(idx) && idx >= 0 && idx < FAIL11_ITEMS.length && idx !== activeIdx) {
        activeIdx = idx;
        renderActive(false);
      }
    });

    branchBtns.forEach((b) => {
      b.addEventListener("click", () => {
        activeBranch = b.dataset.f11Branch;
        renderActive(false);
      });
    });

    mount.querySelector("[data-f11-prev]").addEventListener("click", () => {
      activeIdx = (activeIdx - 1 + FAIL11_ITEMS.length) % FAIL11_ITEMS.length;
      renderActive(true);
    });
    mount.querySelector("[data-f11-next]").addEventListener("click", () => {
      activeIdx = (activeIdx + 1) % FAIL11_ITEMS.length;
      renderActive(true);
    });

    renderActive(false);
  }

  /* =========================================================================
   * 1b. UNIFIED DATASET EXPLORER TABS
   * ========================================================================= */
  function initDataExplorerTabs() {
    const shell = document.getElementById("data-explorer-shell");
    if (!shell) return;
    const tabs = [...shell.querySelectorAll("[data-dx-tab]")];
    const panels = [...shell.querySelectorAll("[data-dx-panel]")];

    function setTab(key) {
      tabs.forEach((b) => {
        const active = b.dataset.dxTab === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const show = p.dataset.dxPanel === key;
        p.hidden = !show;
        p.querySelectorAll("video").forEach((v) => {
          if (show) v.play().catch(() => {});
          else v.pause();
        });
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.dataset.dxTab));
    });
  }

  /* =========================================================================
   * 2. SYNCHRONIZED VIDEO VARIANT SPLIT-WIPE + EMBODIMENT VIDEOS
   * ========================================================================= */
  const VWIPE_PAIRS = [
    {
      id: "ms",
      label: "ManiSkill · Pull cube",
      orig: "static/videos/variants/ms_orig.mp4",
      bg: "static/videos/variants/ms_bg.mp4"
    },
    {
      id: "rl",
      label: "RoboLab · Banana & cube",
      orig: "static/videos/variants/rl_orig.mp4",
      bg: "static/videos/variants/rl_bg.mp4"
    }
  ];

  function initVideoVariantWipe() {
    const mount = document.getElementById("variant-video-mount");
    if (!mount) return;

    mount.innerHTML = `
      <div class="viz-header">
        <div class="viz-pill-group" role="tablist" aria-label="Select synchronized video variant pair" data-vwipe-tabs>
          ${VWIPE_PAIRS.map((p, i) => `<button type="button" class="viz-pill ${i === 0 ? "is-active" : ""}" data-vw-idx="${i}">${p.label}</button>`).join("")}
        </div>
      </div>

      <div class="variant-video-grid">
        <div class="vwipe-stage" data-vw-stage style="--vwipe: 50%;">
          <video data-vw-after muted loop playsinline preload="none" data-src="${VWIPE_PAIRS[0].bg}"></video>
          <div class="vwipe-before">
            <video data-vw-before muted loop playsinline preload="none" data-src="${VWIPE_PAIRS[0].orig}"></video>
          </div>
          <span class="variant-wipe-badge is-left">Original</span>
          <span class="variant-wipe-badge is-right">Background</span>
          <div class="vwipe-divider" role="slider" tabindex="0" aria-label="Drag to compare Original and Background live video" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" data-vw-handle>
            <span class="vwipe-knob" aria-hidden="true">↔</span>
          </div>
        </div>

        <div class="vwipe-emb-stack">
          <figure class="vwipe-emb-card">
            <video muted loop playsinline preload="none" data-src="static/videos/variants/emb_xarm6.mp4" aria-label="xArm6 cross-embodiment rollout"></video>
            <figcaption><strong>xArm6</strong><span>Embodiment variant</span></figcaption>
          </figure>
          <figure class="vwipe-emb-card">
            <video muted loop playsinline preload="none" data-src="static/videos/variants/emb_ur10e.mp4" aria-label="UR10e cross-embodiment rollout"></video>
            <figcaption><strong>UR10e</strong><span>Embodiment variant</span></figcaption>
          </figure>
        </div>
      </div>
    `;

    const stage = mount.querySelector("[data-vw-stage]");
    const vBefore = mount.querySelector("[data-vw-before]");
    const vAfter = mount.querySelector("[data-vw-after]");
    const handle = mount.querySelector("[data-vw-handle]");

    // Keep videos tightly synchronized
    const syncVideos = () => {
      if (Math.abs(vBefore.currentTime - vAfter.currentTime) > 0.08) {
        vAfter.currentTime = vBefore.currentTime;
      }
    };
    vBefore.addEventListener("timeupdate", syncVideos);

    let dragging = false;
    const setPct = (pct) => {
      const clamped = Math.max(4, Math.min(96, pct));
      stage.style.setProperty("--vwipe", `${clamped.toFixed(1)}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(clamped)));
    };
    const updateFromClientX = (cx) => {
      const r = stage.getBoundingClientRect();
      setPct(((cx - r.left) / Math.max(1, r.width)) * 100);
    };
    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      updateFromClientX(e.clientX);
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    stage.addEventListener("pointerup", () => { dragging = false; });
    stage.addEventListener("pointercancel", () => { dragging = false; });

    mount.querySelectorAll("[data-vw-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.vwIdx);
        const pair = VWIPE_PAIRS[idx];
        mount.querySelectorAll("[data-vw-idx]").forEach((b, i) => b.classList.toggle("is-active", i === idx));
        vBefore.dataset.src = pair.orig;
        vAfter.dataset.src = pair.bg;
        vBefore.src = pair.orig;
        vAfter.src = pair.bg;
        vBefore.load();
        vAfter.load();
        vBefore.play().catch(() => {});
        vAfter.play().catch(() => {});
      });
    });

    observeLazyVideos(mount);
  }

  /* =========================================================================
   * 3. TRACK 2 MULTI-METHOD SIDE-BY-SIDE ARENA
   * ========================================================================= */
  const ARENA_CASES = [
    {
      id: "rw2",
      label: "RoboTwin 1 · Astra vs. SFT",
      cols: [
        { name: "Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/rw2_prefix.mp4" },
        { name: "GPT-6 Astra", tag: "World-model repair", cls: "is-pass", winner: true, src: "static/videos/arena/rw2_astra.mp4" },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-fail", src: "static/videos/arena/rw2_sft.mp4" }
      ]
    },
    {
      id: "rw3",
      label: "RoboTwin 2 · Astra vs. SFT",
      cols: [
        { name: "Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/rw3_prefix.mp4" },
        { name: "GPT-6 Astra", tag: "World-model repair", cls: "is-pass", winner: true, src: "static/videos/arena/rw3_astra.mp4" },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-fail", src: "static/videos/arena/rw3_sft.mp4" }
      ]
    },
    {
      id: "ms1",
      label: "ManiSkill 1 · Phoenix vs. SFT",
      cols: [
        { name: "Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/ms1_prefix.mp4" },
        { name: "Phoenix", tag: "Motion correction", cls: "is-pass", src: "static/videos/arena/ms1_phoenix.mp4" },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-pass", winner: true, src: "static/videos/arena/ms1_sft.mp4" }
      ]
    },
    {
      id: "ms2",
      label: "ManiSkill 2 · Phoenix vs. SFT",
      cols: [
        { name: "Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/ms2_prefix.mp4" },
        { name: "Phoenix", tag: "Motion correction", cls: "is-fail", src: "static/videos/arena/ms2_phoenix.mp4" },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-pass", winner: true, src: "static/videos/arena/ms2_sft.mp4" }
      ]
    }
  ];

  function initTrack2Arena() {
    const mount = document.getElementById("t2-arena-mount");
    if (!mount) return;

    let activeIdx = 0;

    mount.innerHTML = `
      <div class="arena-shell">
        <div class="viz-header">
          <div>
            <h3>Side-by-side recovery comparison</h3>
            <p class="viz-sub">All three panels start from the exact same physical failure state snapshot.</p>
          </div>
          <div class="viz-pill-group" role="tablist" aria-label="Select matched Track 2 comparison case" data-arena-tabs>
            ${ARENA_CASES.map((c, i) => `<button type="button" class="viz-pill ${i === 0 ? "is-active" : ""}" data-arena-idx="${i}">${c.label}</button>`).join("")}
          </div>
        </div>
        <div class="arena-grid" data-arena-grid></div>
        <div class="arena-footer">
          <span>Click any pair above to compare recovery paradigms from a shared onset anchor.</span>
          <div class="arena-tools">
            <button type="button" class="arena-tool-btn" data-arena-sync>Sync Restart</button>
            <button type="button" class="arena-tool-btn" data-arena-pause>Pause All</button>
          </div>
        </div>
      </div>
    `;

    const gridEl = mount.querySelector("[data-arena-grid]");
    const syncBtn = mount.querySelector("[data-arena-sync]");
    const pauseBtn = mount.querySelector("[data-arena-pause]");
    let paused = false;

    let arenaObserver = null;
    function renderCase(idx) {
      activeIdx = idx;
      const c = ARENA_CASES[idx];
      mount.querySelectorAll("[data-arena-idx]").forEach((b, i) => b.classList.toggle("is-active", i === idx));
      if (arenaObserver) arenaObserver.disconnect();

      gridEl.innerHTML = c.cols.map((col) => `
        <figure class="arena-card ${col.winner ? "is-winner" : ""}">
          <div class="arena-card-head">
            <strong>${col.name}</strong>
            <span class="arena-outcome ${col.cls}">${col.tag}</span>
          </div>
          <video muted loop playsinline preload="none" data-src="${col.src}" aria-label="${col.name} rollout"></video>
        </figure>
      `).join("");
      paused = false;
      pauseBtn.textContent = "Pause All";
      arenaObserver = observeLazyVideos(gridEl, () => paused);
    }

    mount.querySelectorAll("[data-arena-idx]").forEach((btn) => {
      btn.addEventListener("click", () => renderCase(Number(btn.dataset.arenaIdx)));
    });

    syncBtn.addEventListener("click", () => {
      gridEl.querySelectorAll("video").forEach((v) => {
        v.currentTime = 0;
        v.play().catch(() => {});
      });
      paused = false;
      pauseBtn.textContent = "Pause All";
    });

    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      gridEl.querySelectorAll("video").forEach((v) => {
        if (paused) v.pause();
        else v.play().catch(() => {});
      });
      pauseBtn.textContent = paused ? "Play All" : "Pause All";
    });

    renderCase(0);
  }

  function initVariantModeTabs() {
    const wrap = document.getElementById("variant-wipe-mount");
    if (!wrap) return;
    const tabs = wrap.querySelectorAll("[data-var-mode]");
    const panels = wrap.querySelectorAll("[data-var-panel]");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.varMode;
        tabs.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.varPanel !== mode;
        });
      });
    });
  }

  /* =========================================================================
   * 4. REAL-ROBOT FRANKA SINGLE-FOCUS ROLLOUT SHOWCASE
   * ========================================================================= */
  const RR_GROUPS = {
    single: {
      label: "Single-arm Franka",
      meanSummary: "60.0% Astra vs. 28.3% source",
      tasks: [
        {
          id: "press_button",
          title: "Press matching-color button",
          capability: "Precise manipulation",
          src: "static/videos/recovery/ax1_real_corr.mp4?v=1",
          desc: "Deepens the under-stroked press to click the matching button cleanly.",
          source: 66.7, sourceRatio: "10/15",
          astra: 73.3, astraRatio: "11/15",
          status: "success"
        },
        {
          id: "stack_cups",
          title: "Stack red cup on blue cup",
          capability: "Displaced-object handling",
          src: "static/videos/recovery/ax3_real_corr.mp4?v=1",
          desc: "Rights the toppled red cup and stacks it cleanly onto the blue cup.",
          source: 13.3, sourceRatio: "2/15",
          astra: 66.7, astraRatio: "10/15",
          status: "success"
        },
        {
          id: "move_puff_plate",
          title: "Move plate with puff",
          capability: "High-level reasoning",
          src: "static/videos/recovery/ax4_real_corr.mp4?v=1",
          desc: "Retrieves the fallen puff back onto the plate before moving it to the target zone.",
          source: 0.0, sourceRatio: "0/15",
          astra: 40.0, astraRatio: "6/15",
          status: "success"
        },
        {
          id: "pour_juice",
          title: "Pour juice",
          capability: "Reorientation · Precise",
          src: "static/videos/real-robot/single-pour-juice.mp4",
          desc: "Tilts the misaligned bottle spout to pour smoothly into the glass.",
          source: 33.3, sourceRatio: "5/15",
          astra: 60.0, astraRatio: "9/15",
          status: "success"
        }
      ]
    },
    dual: {
      label: "Dual-arm Franka",
      meanSummary: "26.7% Astra vs. 16.7% source",
      tasks: [
        {
          id: "lift_pot",
          title: "Lift pot",
          capability: "Bimanual coordination",
          src: "static/videos/real-robot/dual-lift-pot.mp4?v=2",
          desc: "Grips both pot handles sequentially and coordinates a level two-arm lift.",
          source: 0.0, sourceRatio: "0/15",
          astra: 86.7, astraRatio: "13/15",
          status: "success"
        },
        {
          id: "arrange_flowers",
          title: "Arrange flowers",
          capability: "Bimanual coordination",
          src: "static/videos/real-robot/dual-flower-arrangement.mp4?v=2",
          desc: "Aligns and inserts the flower into the vase, though misread states limit reliability.",
          source: 33.3, sourceRatio: "5/15",
          astra: 20.0, astraRatio: "3/15",
          status: "partial"
        },
        {
          id: "bottle_handoff",
          title: "Bottle handoff into box",
          capability: "Bimanual coordination",
          src: "static/videos/real-robot/dual-bottle-box.mp4?v=2",
          desc: "Attempts to secure and re-grasp the bottle during handoff, but drops it between grippers.",
          source: 33.3, sourceRatio: "5/15",
          astra: 0.0, astraRatio: "0/15",
          status: "fail"
        },
        {
          id: "bag_tennis_ball",
          title: "Bag tennis ball",
          capability: "Timely intervention",
          src: "static/videos/real-robot/dual-tennis-bag.mp4?v=2",
          desc: "Moving tennis ball escapes reach in 0.6 s before Astra finishes reasoning and actuation.",
          source: 0.0, sourceRatio: "0/15",
          astra: 0.0, astraRatio: "0/15",
          status: "fail"
        }
      ]
    }
  };

  function initRealRobotShowcase() {
    const mount = document.getElementById("rr-showcase-mount");
    if (!mount) return;

    let activeGroup = "single";
    let activeTaskIdx = 0;

    mount.innerHTML = `
      <div class="rr-stage-shell">
        <div class="rr-stage-topbar">
          <div class="viz-pill-group" role="tablist" aria-label="Select Franka arm setup" data-rr-group-tabs>
            <button type="button" class="viz-pill is-active" role="tab" aria-selected="true" data-rr-group="single">Single-arm Franka (4)</button>
            <button type="button" class="viz-pill" role="tab" aria-selected="false" data-rr-group="dual">Dual-arm Franka (4)</button>
          </div>
        </div>

        <div class="rr-stage-grid">
          <div class="rr-stage-left">
            <div class="rr-stage-media">
              <video data-rr-video muted loop playsinline preload="metadata" title="Click to pause / play"></video>
              <span class="rr-stage-pill" data-rr-pill>Single-arm Franka</span>
              <button type="button" class="rr-stage-pause" data-rr-pause aria-label="Pause or play video">⏸</button>
            </div>
            <div class="rr-task-strip" role="tablist" aria-label="Select Franka task" data-rr-thumbs></div>
          </div>

          <aside class="rr-stage-meta">
            <span class="rr-meta-cap" data-rr-cap></span>
            <h3 class="rr-meta-title" data-rr-title></h3>
            <p class="rr-meta-desc" data-rr-desc></p>

            <div class="rr-meta-bars">
              <div class="rr-bar-head">
                <span>Stage Success Rate</span>
                <span class="rr-meta-delta" data-rr-delta></span>
              </div>
              <div class="rr-bar-row">
                <span class="rr-bar-lbl">Source π<sub>0.5</sub></span>
                <div class="rr-bar-track"><i class="is-source" data-rr-src-bar></i></div>
                <span class="rr-bar-val" data-rr-src-val></span>
              </div>
              <div class="rr-bar-row">
                <span class="rr-bar-lbl is-strong">Astra</span>
                <div class="rr-bar-track"><i class="is-astra" data-rr-ast-bar></i></div>
                <span class="rr-bar-val is-strong" data-rr-ast-val></span>
              </div>
            </div>

            <div class="rr-meta-foot">Replay-linked physical reset · 15 trials per method</div>
          </aside>
        </div>
      </div>
    `;

    const video = mount.querySelector("[data-rr-video]");
    const pill = mount.querySelector("[data-rr-pill]");
    const pauseBtn = mount.querySelector("[data-rr-pause]");
    const setVideo = rolloutPlayer(video, pauseBtn);
    const meanEl = mount.querySelector("[data-rr-mean]");
    const thumbsEl = mount.querySelector("[data-rr-thumbs]");
    const capEl = mount.querySelector("[data-rr-cap]");
    const titleEl = mount.querySelector("[data-rr-title]");
    const descEl = mount.querySelector("[data-rr-desc]");
    const deltaEl = mount.querySelector("[data-rr-delta]");
    const srcBar = mount.querySelector("[data-rr-src-bar]");
    const srcVal = mount.querySelector("[data-rr-src-val]");
    const astBar = mount.querySelector("[data-rr-ast-bar]");
    const astVal = mount.querySelector("[data-rr-ast-val]");
    const groupBtns = [...mount.querySelectorAll("[data-rr-group]")];

    function renderGroup() {
      const grp = RR_GROUPS[activeGroup];
      if (meanEl) meanEl.textContent = '';
      pill.textContent = grp.label;
      groupBtns.forEach((b) => {
        const active = b.dataset.rrGroup === activeGroup;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      thumbsEl.innerHTML = grp.tasks.map((t, i) => `
        <button type="button" class="rr-task-chip ${i === activeTaskIdx ? "is-active" : ""}" role="tab" aria-selected="${i === activeTaskIdx}" data-rr-tidx="${i}">
          <span class="rr-chip-title">${t.title}</span>
          <span class="rr-chip-sr is-${t.status}">${t.astra.toFixed(1)}%</span>
        </button>
      `).join("");

      thumbsEl.querySelectorAll("[data-rr-tidx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTaskIdx = Number(btn.dataset.rrTidx);
          renderTask();
        });
      });

      renderTask();
    }

    function renderTask() {
      const grp = RR_GROUPS[activeGroup];
      const t = grp.tasks[activeTaskIdx];
      if (!t) return;

      setVideo(t.src);
      video.setAttribute("aria-label", `${grp.label} ${t.title} recovery rollout`);

      capEl.textContent = t.capability;
      titleEl.textContent = t.title;
      descEl.textContent = t.desc;

      const d = window.REGAIN_DATA.stageRecoveryGainPp(t);
      const dText = `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(1)} pp`;
      deltaEl.textContent = dText;
      deltaEl.className = `rr-meta-delta ${d > 0 ? "is-pos" : d < 0 ? "is-neg" : "is-flat"}`;

      srcBar.style.width = `${Math.max(t.source === 0 ? 1.5 : 0, t.source).toFixed(1)}%`;
      srcVal.textContent = `${t.source.toFixed(1)}% (${t.sourceRatio})`;
      astBar.style.width = `${Math.max(t.astra === 0 ? 1.5 : 0, t.astra).toFixed(1)}%`;
      astBar.className = t.astra === 0 ? "is-zero" : "is-astra";
      astVal.textContent = `${t.astra.toFixed(1)}% (${t.astraRatio})`;

      thumbsEl.querySelectorAll("[data-rr-tidx]").forEach((b, i) => {
        const active = i === activeTaskIdx;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
    }

    groupBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (activeGroup === btn.dataset.rrGroup) return;
        activeGroup = btn.dataset.rrGroup;
        activeTaskIdx = 0;
        renderGroup();
      });
    });

    renderGroup();
  }

  function boot() {
    initFail11Gallery();
    initDataExplorerTabs();
    initVideoVariantWipe();
    initVariantModeTabs();
    initTrack2Arena();
    initRealRobotShowcase();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
