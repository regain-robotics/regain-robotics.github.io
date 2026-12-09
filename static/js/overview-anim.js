/* REGAIN Animated Paper Overview Diagram
 * Brings the paper's Overview figure (Part A: Data Generation + Part B: Three-Track Evaluation Protocol)
 * to life with real videos, flowing SVG signal pulses, animated TWA curve, and zero scroll-hijacking.
 */
(function () {
  "use strict";

  function initOverviewAnimation() {
    const mount = document.getElementById("overview-anim-mount");
    if (!mount) return;

    mount.innerHTML = `
      <div class="ov-board" data-ov-stage="0">
        <!-- Top Bar -->
        <div class="ov-head">
          <div class="ov-head-left">
            <span class="ov-kicker">Animated Paper Overview</span>
            <h3>From Y-shaped data collection to closed-loop three-track evaluation</h3>
          </div>
          <div class="ov-controls">
            <div class="viz-pill-group" role="tablist" aria-label="Highlight overview stage" data-ov-tabs>
              <button type="button" class="viz-pill is-active" data-ov-tab="0">A · Data Pipeline</button>
              <button type="button" class="viz-pill" data-ov-tab="1">Track 1 · Detection</button>
              <button type="button" class="viz-pill" data-ov-tab="2">Track 2 · Recovery</button>
              <button type="button" class="viz-pill" data-ov-tab="3">Track 3 · Rescue</button>
            </div>
            <button type="button" class="ov-play-toggle" data-ov-play aria-pressed="true" title="Pause or resume storyboard cycle">Auto-cycle: ON</button>
          </div>
        </div>

        <!-- ==================== BAND A: DATA GENERATION ==================== -->
        <div class="ov-band ov-band-a" data-ov-panel="0">
          <div class="ov-band-label">
            <span class="ov-band-pill">A · Data Generation</span>
            <span class="ov-band-hint">Real source rollout → onset annotation → reset to failure state → verified recovery → augmentation</span>
          </div>

          <div class="ov-pipe-flow">
            <!-- Step 1: Source Policy + Prompt -->
            <div class="ov-node ov-node-src">
              <div class="ov-chip-dark">Source Policy</div>
              <div class="ov-prompt-box">
                <span class="ov-micro">TASK PROMPT</span>
                <em>“place the <b>bread</b> in the <b>skillet</b>”</em>
              </div>
            </div>

            <div class="ov-arrow-h" aria-hidden="true">
              <svg viewBox="0 0 46 24"><line x1="2" y1="12" x2="36" y2="12" class="ov-flow-line"/><polyline points="30,6 38,12 30,18" class="ov-flow-head"/></svg>
            </div>

            <!-- Step 2: Source Rollout Filmstrip (Pre-failure -> Onset -> Post-failure) -->
            <div class="ov-strip-card ov-strip-fail">
              <div class="ov-strip-tabs">
                <span class="ov-st-pre">Pre-failure prefix</span>
                <span class="ov-st-onset">Onset</span>
                <span class="ov-st-post">Post-failure continuation</span>
              </div>
              <div class="ov-strip-video-wrap">
                <video autoplay muted loop playsinline preload="metadata" src="static/videos/failures/contact_instability_fail.mp4" aria-label="Source policy failure rollout on place bread in skillet"></video>
                <span class="ov-onset-marker" aria-hidden="true"><i>Failure onset</i></span>
              </div>
              <div class="ov-annotator-bar">
                <span class="ov-annot-badge">Human Review</span>
                <span><strong>Grasp slippage</strong> · Displaced-object handling</span>
              </div>
            </div>

            <!-- Reset Arrow -->
            <div class="ov-arrow-h is-emerald" aria-hidden="true">
              <svg viewBox="0 0 58 34">
                <path d="M 4 24 C 18 24, 24 10, 48 10" class="ov-flow-line is-rec"/>
                <polyline points="42,5 50,10 42,15" class="ov-flow-head is-rec"/>
              </svg>
              <span class="ov-arrow-cap">reset to onset</span>
            </div>

            <!-- Step 3: Corrective Recovery -->
            <div class="ov-strip-card ov-strip-rec">
              <div class="ov-strip-tabs">
                <span class="ov-st-rec">Corrective recovery rollout</span>
              </div>
              <div class="ov-strip-video-wrap">
                <video autoplay muted loop playsinline preload="metadata" src="static/videos/failures/contact_instability_rec.mp4" aria-label="Corrective recovery rollout on place bread in skillet"></video>
                <span class="ov-pass-badge">✓ Verified repair</span>
              </div>
              <div class="ov-annotator-bar is-rec">
                <span><strong>✓ Success</strong> · satisfies stage &amp; full task</span>
              </div>
            </div>

            <div class="ov-arrow-h is-cobalt" aria-hidden="true">
              <svg viewBox="0 0 46 24"><line x1="2" y1="12" x2="36" y2="12" class="ov-flow-line is-accent"/><polyline points="30,6 38,12 30,18" class="ov-flow-head is-accent"/></svg>
            </div>

            <!-- Step 4: Augmentation 2x2 + Dataset -->
            <div class="ov-aug-col">
              <div class="ov-aug-box">
                <span class="ov-aug-title">Data Augmentation</span>
                <div class="ov-aug-grid">
                  <img src="static/images/variants/original.jpg" alt="Original clean scene" loading="lazy">
                  <img src="static/images/variants/background.jpg" alt="Background variant" loading="lazy">
                  <img src="static/images/variants/embodiment.jpg" alt="Embodiment variant" loading="lazy">
                  <img src="static/images/variants/combined.jpg" alt="Combined variant" loading="lazy">
                </div>
                <span class="ov-aug-cap">Embodiments × Backgrounds</span>
              </div>
              <div class="ov-dataset-pill">
                <strong>REGAIN Dataset</strong>
                <span>12,368 Y-records</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Divider -->
        <div class="ov-divider">
          <span>▲ A · Data Generation</span>
          <i></i>
          <span>B · Evaluation Protocol ▼</span>
        </div>

        <!-- ==================== BAND B: THREE-TRACK PROTOCOL ==================== -->
        <div class="ov-tracks-row">
          <!-- TRACK 1: Failure Detection -->
          <article class="ov-track-panel" data-ov-panel="1">
            <div class="ov-tp-head">
              <span class="ov-tp-badge">TRACK 1</span>
              <h4>Failure Detection</h4>
              <span class="ov-tp-q">On time?</span>
            </div>

            <div class="ov-t1-svg-wrap">
              <svg class="ov-t1-svg" viewBox="0 0 360 225" role="img" aria-label="Animated Track 1 monitor timelines and Lorentzian TWA timing weight curve">
                <!-- Timeline rails -->
                <text x="64" y="20" class="ov-svg-lbl is-bold" text-anchor="end">Human (GT)</text>
                <line x1="72" y1="16" x2="338" y2="16" class="ov-svg-axis"/>
                <text x="64" y="38" class="ov-svg-lbl" text-anchor="end">Detector A</text>
                <line x1="72" y1="34" x2="338" y2="34" class="ov-svg-grid"/>
                <text x="64" y="56" class="ov-svg-lbl" text-anchor="end">Detector B</text>
                <line x1="72" y1="52" x2="338" y2="52" class="ov-svg-grid"/>
                <text x="64" y="74" class="ov-svg-lbl" text-anchor="end">Detector C</text>
                <line x1="72" y1="70" x2="338" y2="70" class="ov-svg-grid"/>

                <!-- Drop lines -->
                <line x1="176" y1="16" x2="176" y2="196" class="ov-drop is-amber"/>
                <line x1="126" y1="34" x2="126" y2="148" class="ov-drop is-violet" data-ov-t1-drop="a"/>
                <line x1="258" y1="52" x2="258" y2="177" class="ov-drop is-mint" data-ov-t1-drop="b"/>
                <line x1="322" y1="70" x2="322" y2="196" class="ov-drop is-muted" data-ov-t1-drop="c"/>

                <!-- Markers on rails -->
                <circle cx="176" cy="16" r="4.2" fill="#c4760a"/>
                <polygon points="126,29 131,34 126,39 121,34" fill="#6d4aff" data-ov-t1-mark="a"/>
                <polygon points="258,47 263,56 253,56" fill="#0a8268" data-ov-t1-mark="b"/>
                <circle cx="322" cy="70" r="4" fill="#ffffff" stroke="#828996" stroke-width="1.6" data-ov-t1-mark="c"/>
                <text x="316" y="64" class="ov-svg-micro" text-anchor="end">no alarm</text>

                <!-- Animated scan playhead -->
                <line x1="72" y1="8" x2="72" y2="82" class="ov-scanline" data-ov-t1-scan/>

                <!-- Lorentzian Bell Curve -->
                <path d="M 72 196 L 72 184 Q 112 174 126 148 Q 152 100 176 100 L 176 196 Z" fill="rgba(109, 74, 255, 0.11)"/>
                <path d="M 176 196 L 176 100 Q 204 100 226 148 Q 246 172 288 186 L 288 196 Z" fill="rgba(10, 130, 104, 0.11)"/>
                <path d="M 72 184 Q 112 174 126 148 Q 152 100 176 100 Q 204 100 226 148 Q 246 172 288 186" fill="none" stroke="#111318" stroke-width="2"/>

                <!-- Axes -->
                <line x1="72" y1="96" x2="72" y2="196" class="ov-svg-axis"/>
                <line x1="72" y1="196" x2="294" y2="196" class="ov-svg-axis"/>
                <line x1="306" y1="196" x2="338" y2="196" class="ov-svg-axis"/>
                <path d="M 296 201 L 301 191 M 301 201 L 306 191" stroke="#828996" stroke-width="1.2"/>

                <!-- Curve value dots -->
                <circle cx="176" cy="100" r="4.2" fill="#ffffff" stroke="#c4760a" stroke-width="2"/>
                <text x="184" y="102" class="ov-svg-val is-amber">1.0</text>
                <circle cx="126" cy="148" r="4" fill="#ffffff" stroke="#6d4aff" stroke-width="2" data-ov-t1-dot="a"/>
                <text x="114" y="148" class="ov-svg-val is-violet" text-anchor="end">0.5</text>
                <circle cx="258" cy="177" r="4" fill="#ffffff" stroke="#0a8268" stroke-width="2" data-ov-t1-dot="b"/>
                <text x="266" y="175" class="ov-svg-val is-mint">0.2</text>
                <circle cx="322" cy="196" r="4" fill="#ffffff" stroke="#828996" stroke-width="1.8" data-ov-t1-dot="c"/>
                <text x="322" y="187" class="ov-svg-val is-muted" text-anchor="middle">0.0</text>

                <!-- Early / Late labels & X ticks -->
                <text x="148" y="188" class="ov-svg-zone is-violet" text-anchor="middle">Early</text>
                <text x="210" y="188" class="ov-svg-zone is-mint" text-anchor="middle">Late</text>
                <text x="64" y="104" class="ov-svg-micro" text-anchor="end">1.0</text>
                <text x="64" y="152" class="ov-svg-micro" text-anchor="end">0.5</text>
                <text x="64" y="198" class="ov-svg-micro" text-anchor="end">0.0</text>
                <text x="126" y="212" class="ov-svg-micro" text-anchor="middle">−15s</text>
                <text x="176" y="212" class="ov-svg-micro is-amber" text-anchor="middle">Onset</text>
                <text x="258" y="212" class="ov-svg-micro" text-anchor="middle">+30s</text>
                <text x="322" y="212" class="ov-svg-micro" text-anchor="middle">Miss</text>
              </svg>
            </div>
            <p class="ov-tp-desc">Causal monitors are scored by timing-weighted accuracy (TWA) — rewarding alarms near onset and penalizing late triggers or false alarms.</p>
          </article>

          <!-- TRACK 2: Stage Recovery -->
          <article class="ov-track-panel" data-ov-panel="2">
            <div class="ov-tp-head">
              <span class="ov-tp-badge">TRACK 2</span>
              <h4>Stage Recovery</h4>
              <span class="ov-tp-q">Repair stage?</span>
            </div>

            <div class="ov-t2-flow">
              <div class="ov-t2-top">
                <div class="ov-t2-anchor">
                  <video autoplay muted loop playsinline preload="metadata" src="static/videos/recovery/ax0_robotwin_prefix.mp4" aria-label="Shared failure anchor state"></video>
                  <span class="ov-mini-pill is-amber">Start · failure anchor</span>
                </div>
                <div class="ov-t2-goal">
                  <span class="ov-micro">STAGE GOAL</span>
                  <strong>Recover failed stage within shared time budget</strong>
                  <span class="ov-chip-blue">Recovery Policy</span>
                </div>
              </div>

              <div class="ov-t2-branch-svg" aria-hidden="true">
                <svg viewBox="0 0 320 28">
                  <path d="M 160 2 V 14 H 80 V 26" class="ov-flow-line is-rec"/>
                  <path d="M 160 2 V 14 H 240 V 26" class="ov-flow-line is-fail"/>
                </svg>
              </div>

              <div class="ov-t2-outcomes">
                <div class="ov-t2-out is-pass">
                  <video autoplay muted loop playsinline preload="metadata" src="static/videos/recovery/ax0_robotwin_corr.mp4" aria-label="Successful stage recovery"></video>
                  <span><strong>✓ Success</strong> · stage repaired</span>
                </div>
                <div class="ov-t2-out is-fail">
                  <video autoplay muted loop playsinline preload="metadata" src="static/videos/arena/rw2_sft.mp4" aria-label="Failed recovery attempt"></video>
                  <span><strong>✗ Failed again</strong> · still unresolved</span>
                </div>
              </div>
            </div>
            <p class="ov-tp-desc">Every recovery method starts from the identical physical failure snapshot under a common stage goal and budget.</p>
          </article>

          <!-- TRACK 3: Online Rescue -->
          <article class="ov-track-panel" data-ov-panel="3">
            <div class="ov-tp-head">
              <span class="ov-tp-badge">TRACK 3</span>
              <h4>Online Rescue</h4>
              <span class="ov-tp-q">Net gain?</span>
            </div>

            <div class="ov-t3-flow">
              <div class="ov-t3-pair">
                <div class="ov-t3-branch is-fail">
                  <div class="ov-t3-bhead"><span>Rescue OFF</span><b>× Fail</b></div>
                  <video autoplay muted loop playsinline preload="metadata" src="static/videos/tracks/t3_rescue_off.mp4" aria-label="Rescue OFF baseline fails"></video>
                </div>
                <div class="ov-t3-branch is-pass">
                  <div class="ov-t3-bhead"><span>Rescue ON (on alarm)</span><b>✓ Pass</b></div>
                  <video autoplay muted loop playsinline preload="metadata" src="static/videos/tracks/t3_rescue_on.mp4" aria-label="Rescue ON intervention succeeds"></video>
                </div>
              </div>

              <!-- 2x2 Rescue / Harm Contingency Matrix -->
              <table class="ov-matrix" aria-label="Track 3 Rescue and Harm contingency table">
                <thead>
                  <tr>
                    <th>Matched starts</th>
                    <th>OFF: × Fail</th>
                    <th>OFF: ✓ Pass</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>ON: × Fail</th>
                    <td class="is-neutral">Unresolved</td>
                    <td class="is-harm" data-ov-cell="harm">Harm (−)</td>
                  </tr>
                  <tr>
                    <th>ON: ✓ Pass</th>
                    <td class="is-rescue" data-ov-cell="rescue">Rescue (+)</td>
                    <td class="is-neutral">Preserved</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="ov-tp-desc">Matched seeds run OFF vs. ON end-to-end — measuring net task gain (Rescue minus Harm) after handing back to the source policy.</p>
          </article>
        </div>
      </div>
    `;

    const board = mount.querySelector(".ov-board");
    const tabs = [...mount.querySelectorAll("[data-ov-tab]")];
    const panels = [...mount.querySelectorAll("[data-ov-panel]")];
    const playBtn = mount.querySelector("[data-ov-play]");
    const scanLine = mount.querySelector("[data-ov-t1-scan]");

    let activeStage = 0;
    let autoCycle = true;
    let cycleTimer = null;

    function setStage(idx) {
      activeStage = idx;
      board.dataset.ovStage = String(idx);
      tabs.forEach((t, i) => t.classList.toggle("is-active", i === idx));
      panels.forEach((p) => {
        p.classList.toggle("is-focused", Number(p.dataset.ovPanel) === idx);
      });
    }

    function startCycle() {
      clearInterval(cycleTimer);
      cycleTimer = setInterval(() => {
        if (!autoCycle) return;
        setStage((activeStage + 1) % 4);
      }, 4200);
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        autoCycle = false;
        playBtn.textContent = "Auto-cycle: OFF";
        playBtn.setAttribute("aria-pressed", "false");
        setStage(Number(btn.dataset.ovTab));
      });
    });

    panels.forEach((p) => {
      p.addEventListener("mouseenter", () => {
        if (autoCycle) setStage(Number(p.dataset.ovPanel));
      });
    });

    playBtn.addEventListener("click", () => {
      autoCycle = !autoCycle;
      playBtn.textContent = autoCycle ? "Auto-cycle: ON" : "Auto-cycle: OFF";
      playBtn.setAttribute("aria-pressed", String(autoCycle));
    });

    // Smooth Track 1 scanline sweep animation
    let scanStart = null;
    function animateScan(ts) {
      if (!scanStart) scanStart = ts;
      const t = ((ts - scanStart) % 4800) / 4800; // 0..1 every 4.8s
      const x = 72 + t * (338 - 72);
      if (scanLine) {
        scanLine.setAttribute("x1", x.toFixed(1));
        scanLine.setAttribute("x2", x.toFixed(1));
      }
      requestAnimationFrame(animateScan);
    }

    setStage(0);
    startCycle();
    requestAnimationFrame(animateScan);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initOverviewAnimation);
  } else {
    initOverviewAnimation();
  }
})();
