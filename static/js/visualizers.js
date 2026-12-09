/* REGAIN Extended Interactive Visualizers
 * 1. All-11 Real-RFM Failure Taxonomy Interactive Video Wall (Failure <-> Recovery toggle + Platform filter)
 * 2. Synchronized Video Variant Split-Wipe (Original vs. Background) + Embodiment Rollouts
 * 3. Track 2 Multi-Method Side-by-Side Arena (Astra vs. Recovery-SFT vs. Phoenix on identical failure states)
 */
(function () {
  "use strict";

  /* =========================================================================
   * 1. ALL-11 FAILURE TAXONOMY INTERACTIVE VIDEO WALL
   * ========================================================================= */
  const FAIL11_ITEMS = [
    { key: "spatial_alignment",     label: "Spatial misalignment",  pct: "33.3%", platform: "RoboTwin",  task: "turn_switch",              policy: "RDT",        onset: "f93" },
    { key: "stagnation",            label: "Stalled progress",      pct: "24.8%", platform: "ManiSkill", task: "StackPyramid-v1",          policy: "π0-FAST",    onset: "f189" },
    { key: "contact_instability",   label: "Grasp slippage",        pct: "14.6%", platform: "RoboTwin",  task: "place_bread_skillet",      policy: "FastWAM",    onset: "f136" },
    { key: "gripper_control",       label: "Mistimed gripper",      pct: "7.6%",  platform: "ManiSkill", task: "StackCube-v1",             policy: "π0.5",       onset: "f194" },
    { key: "motion_path",           label: "Motion path error",     pct: "5.9%",  platform: "ManiSkill", task: "PlugCharger-v1",           policy: "π0-FAST",    onset: "f217" },
    { key: "grasp_miss",            label: "Grasp miss",            pct: "5.2%",  platform: "RoboTwin",  task: "click_alarmclock",         policy: "H-RDT",      onset: "f15" },
    { key: "orientation",           label: "Orientation error",     pct: "3.8%",  platform: "ManiSkill", task: "PegInsertionSide-v1",      policy: "RDT",        onset: "f76" },
    { key: "target_selection",      label: "Wrong target",          pct: "2.8%",  platform: "ManiSkill", task: "PlugCharger-v1",           policy: "LingBot-VA", onset: "f108" },
    { key: "overshoot",             label: "Overshoot / collision", pct: "1.2%",  platform: "ManiSkill", task: "LiftPegUpright-v1",        policy: "π0.5",       onset: "f18" },
    { key: "bimanual_coordination", label: "Bimanual coordination", pct: "1.0%",  platform: "RoboTwin",  task: "place_bread_skillet",      policy: "H-RDT",      onset: "f26" },
    { key: "task_sequence",         label: "Task sequence error",   pct: "0.4%",  platform: "RoboLab",   task: "BananaThenRubiksCube",     policy: "π0.5",       onset: "f174" }
  ];

  function initFail11Gallery() {
    const mount = document.getElementById("fail11-gallery-mount");
    if (!mount) return;

    let activePlatform = "All";
    let globalMode = "fail"; // 'fail' | 'rec'

    mount.innerHTML = `
      <div class="fail11-bar">
        <div class="viz-pill-group" role="tablist" aria-label="Filter failure taxonomy by platform" data-f11-filter>
          <button type="button" class="viz-pill is-active" data-plat="All">All 11 types</button>
          <button type="button" class="viz-pill" data-plat="RoboTwin">RoboTwin</button>
          <button type="button" class="viz-pill" data-plat="ManiSkill">ManiSkill</button>
          <button type="button" class="viz-pill" data-plat="RoboLab">RoboLab</button>
        </div>
        <div class="viz-pill-group" role="group" aria-label="Toggle all cards between Failure and Recovery branch" data-f11-global>
          <button type="button" class="viz-pill is-active" data-mode="fail">Show failures</button>
          <button type="button" class="viz-pill" data-mode="rec">Show recoveries ✓</button>
        </div>
      </div>
      <div class="fail11-grid" data-f11-grid></div>
    `;

    const grid = mount.querySelector("[data-f11-grid]");

    function renderGrid() {
      const items = activePlatform === "All"
        ? FAIL11_ITEMS
        : FAIL11_ITEMS.filter((it) => it.platform === activePlatform);

      grid.innerHTML = items.map((it) => {
        const isRec = globalMode === "rec";
        const src = `static/videos/failures/${it.key}_${isRec ? "rec" : "fail"}.mp4`;
        return `
          <article class="fail11-card ${isRec ? "is-rec" : ""}" data-f11-card="${it.key}" data-branch="${isRec ? "rec" : "fail"}">
            <div class="fail11-media">
              <video autoplay muted loop playsinline preload="metadata" src="${src}" aria-label="${it.label} ${isRec ? "recovery" : "failure"} rollout on ${it.task}"></video>
              <span class="fail11-branch-pill" data-pill>${isRec ? "Recovery ✓" : "Failure · " + it.onset}</span>
              <button type="button" class="fail11-switch-btn" data-toggle>${isRec ? "View Failure" : "View Recovery →"}</button>
            </div>
            <div class="fail11-body">
              <div class="fail11-top">
                <span class="fail11-name">${it.label}</span>
                <span class="fail11-pct">${it.pct}</span>
              </div>
              <span class="fail11-meta">${it.platform} · ${it.policy} · ${it.task}</span>
            </div>
          </article>
        `;
      }).join("");

      grid.querySelectorAll("[data-f11-card]").forEach((card) => {
        const key = card.dataset.f11Card;
        const item = FAIL11_ITEMS.find((x) => x.key === key);
        const video = card.querySelector("video");
        const pill = card.querySelector("[data-pill]");
        const btn = card.querySelector("[data-toggle]");

        btn.addEventListener("click", () => {
          const next = card.dataset.branch === "fail" ? "rec" : "fail";
          card.dataset.branch = next;
          card.classList.toggle("is-rec", next === "rec");
          video.src = `static/videos/failures/${key}_${next}.mp4`;
          video.load();
          video.play().catch(() => {});
          pill.textContent = next === "rec" ? "Recovery ✓" : `Failure · ${item.onset}`;
          btn.textContent = next === "rec" ? "View Failure" : "View Recovery →";
        });

        video.addEventListener("click", () => {
          if (video.paused) video.play().catch(() => {});
          else video.pause();
        });
      });
    }

    mount.querySelectorAll("[data-f11-filter] .viz-pill").forEach((b) => {
      b.addEventListener("click", () => {
        activePlatform = b.dataset.plat;
        mount.querySelectorAll("[data-f11-filter] .viz-pill").forEach((x) => x.classList.toggle("is-active", x === b));
        renderGrid();
      });
    });

    mount.querySelectorAll("[data-f11-global] .viz-pill").forEach((b) => {
      b.addEventListener("click", () => {
        globalMode = b.dataset.mode;
        mount.querySelectorAll("[data-f11-global] .viz-pill").forEach((x) => x.classList.toggle("is-active", x === b));
        renderGrid();
      });
    });

    renderGrid();
  }

  /* =========================================================================
   * 2. SYNCHRONIZED VIDEO VARIANT SPLIT-WIPE + EMBODIMENT VIDEOS
   * ========================================================================= */
  const VWIPE_PAIRS = [
    {
      id: "ms",
      label: "ManiSkill · PullCubeTool-v1",
      orig: "static/videos/variants/ms_orig.mp4",
      bg: "static/videos/variants/ms_bg.mp4"
    },
    {
      id: "rl",
      label: "RoboLab · BananaThenRubiksCube",
      orig: "static/videos/variants/rl_orig.mp4",
      bg: "static/videos/variants/rl_bg.mp4"
    }
  ];

  function initVideoVariantWipe() {
    const mount = document.getElementById("variant-video-mount");
    if (!mount) return;

    mount.innerHTML = `
      <div class="viz-header">
        <div>
          <h3>Live synchronized variant playback</h3>
          <p class="viz-sub">Drag the divider while both videos play in lockstep (Original vs. Background randomization), alongside cross-embodiment rollouts.</p>
        </div>
        <div class="viz-pill-group" role="tablist" aria-label="Select synchronized video variant pair" data-vwipe-tabs>
          ${VWIPE_PAIRS.map((p, i) => `<button type="button" class="viz-pill ${i === 0 ? "is-active" : ""}" data-vw-idx="${i}">${p.label}</button>`).join("")}
        </div>
      </div>

      <div class="variant-video-grid">
        <div class="vwipe-stage" data-vw-stage style="--vwipe: 50%;">
          <video data-vw-after autoplay muted loop playsinline preload="metadata" src="${VWIPE_PAIRS[0].bg}"></video>
          <div class="vwipe-before">
            <video data-vw-before autoplay muted loop playsinline preload="metadata" src="${VWIPE_PAIRS[0].orig}"></video>
          </div>
          <span class="variant-wipe-badge is-left">Original · Live</span>
          <span class="variant-wipe-badge is-right">Background Variant · Live</span>
          <div class="vwipe-divider" role="slider" tabindex="0" aria-label="Drag to compare Original and Background live video" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" data-vw-handle>
            <span class="vwipe-knob" aria-hidden="true">↔</span>
          </div>
        </div>

        <div class="vwipe-emb-stack">
          <figure class="vwipe-emb-card">
            <video autoplay muted loop playsinline preload="metadata" src="static/videos/variants/emb_xarm6.mp4" aria-label="xArm6 cross-embodiment rollout on PickCube"></video>
            <figcaption><strong>xArm6</strong><span>Embodiment · PickCube</span></figcaption>
          </figure>
          <figure class="vwipe-emb-card">
            <video autoplay muted loop playsinline preload="metadata" src="static/videos/variants/emb_ur10e.mp4" aria-label="UR10e cross-embodiment rollout on PickCube"></video>
            <figcaption><strong>UR10e</strong><span>Embodiment · PickCube</span></figcaption>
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
        vBefore.src = pair.orig;
        vAfter.src = pair.bg;
        vBefore.load();
        vAfter.load();
        vBefore.play().catch(() => {});
        vAfter.play().catch(() => {});
      });
    });
  }

  /* =========================================================================
   * 3. TRACK 2 MULTI-METHOD SIDE-BY-SIDE ARENA
   * ========================================================================= */
  const ARENA_CASES = [
    {
      id: "rw2",
      label: "RoboTwin Case A · Astra vs. SFT",
      summary: "Identical RoboTwin failure branch: both Astra (world-model planner) and Recovery-SFT execute from the exact same physical takeover state.",
      cols: [
        { name: "Original Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/rw2_prefix.mp4", note: "Source RFM reaches failure onset and hands off state." },
        { name: "GPT-6 Astra", tag: "World-model repair", cls: "is-pass", winner: true, src: "static/videos/arena/rw2_astra.mp4", note: "Plans multi-step corrective re-grasp from branch state." },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-fail", src: "static/videos/arena/rw2_sft.mp4", note: "Direct visuomotor policy rollout from the same state." }
      ]
    },
    {
      id: "rw3",
      label: "RoboTwin Case B · Astra vs. SFT",
      summary: "Side-by-side Track 2 comparison on a second matched RoboTwin branch state showing paradigm-level behavioral differences.",
      cols: [
        { name: "Original Failure Prefix", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/rw3_prefix.mp4", note: "Recorded source failure prefix up to takeover." },
        { name: "GPT-6 Astra", tag: "World-model repair", cls: "is-pass", winner: true, src: "static/videos/arena/rw3_astra.mp4", note: "Deliberative corrective trajectory." },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-fail", src: "static/videos/arena/rw3_sft.mp4", note: "Reactive SFT rollout under the same initial contact." }
      ]
    },
    {
      id: "ms1",
      label: "ManiSkill · LiftPegUpright (Phoenix vs. SFT)",
      summary: "Matched ManiSkill LiftPegUpright-v1 failure state comparing Phoenix (semantic motion correction) against Recovery-SFT.",
      cols: [
        { name: "Source Failure (π0-FAST)", tag: "Gripper control", cls: "is-prefix", src: "static/videos/arena/ms1_prefix.mp4", note: "Original π0-FAST failure on LiftPegUpright-v1." },
        { name: "Phoenix", tag: "Motion correction", cls: "is-pass", src: "static/videos/arena/ms1_phoenix.mp4", note: "Semantic corrective primitives executed from branch state." },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-pass", winner: true, src: "static/videos/arena/ms1_sft.mp4", note: "Fine-tuned recovery policy from identical state." }
      ]
    },
    {
      id: "ms2",
      label: "ManiSkill · Case B (Phoenix vs. SFT)",
      summary: "Second matched ManiSkill branch comparing Phoenix and Recovery-SFT side by side.",
      cols: [
        { name: "Source Failure", tag: "Branch state", cls: "is-prefix", src: "static/videos/arena/ms2_prefix.mp4", note: "Source policy failure trajectory." },
        { name: "Phoenix", tag: "Motion correction", cls: "is-fail", src: "static/videos/arena/ms2_phoenix.mp4", note: "Phoenix rollout from the exact same simulator snapshot." },
        { name: "Recovery-SFT", tag: "Imitation baseline", cls: "is-pass", winner: true, src: "static/videos/arena/ms2_sft.mp4", note: "Recovery-SFT rollout from the same snapshot." }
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
            <h3>Track 2 multi-method side-by-side arena</h3>
            <p class="viz-sub" data-arena-summary></p>
          </div>
          <div class="viz-pill-group" role="tablist" aria-label="Select matched Track 2 comparison case" data-arena-tabs>
            ${ARENA_CASES.map((c, i) => `<button type="button" class="viz-pill ${i === 0 ? "is-active" : ""}" data-arena-idx="${i}">${c.label}</button>`).join("")}
          </div>
        </div>
        <div class="arena-grid" data-arena-grid></div>
        <div class="arena-footer">
          <span>All three panels start from the exact same physical simulator state snapshot at failure onset.</span>
          <div class="pc-hud-tools">
            <button type="button" class="pc-tool-btn" data-arena-sync>Sync Restart</button>
            <button type="button" class="pc-tool-btn" data-arena-pause>Pause All</button>
          </div>
        </div>
      </div>
    `;

    const summaryEl = mount.querySelector("[data-arena-summary]");
    const gridEl = mount.querySelector("[data-arena-grid]");
    const syncBtn = mount.querySelector("[data-arena-sync]");
    const pauseBtn = mount.querySelector("[data-arena-pause]");
    let paused = false;

    function renderCase(idx) {
      activeIdx = idx;
      const c = ARENA_CASES[idx];
      summaryEl.textContent = c.summary;
      mount.querySelectorAll("[data-arena-idx]").forEach((b, i) => b.classList.toggle("is-active", i === idx));

      gridEl.innerHTML = c.cols.map((col) => `
        <figure class="arena-card ${col.winner ? "is-winner" : ""}">
          <div class="arena-card-head">
            <strong>${col.name}</strong>
            <span class="arena-outcome ${col.cls}">${col.tag}</span>
          </div>
          <video autoplay muted loop playsinline preload="metadata" src="${col.src}" aria-label="${col.name} rollout"></video>
          <figcaption>${col.note}</figcaption>
        </figure>
      `).join("");
      paused = false;
      pauseBtn.textContent = "Pause All";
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

  function boot() {
    initFail11Gallery();
    initVideoVariantWipe();
    initVariantModeTabs();
    initTrack2Arena();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
