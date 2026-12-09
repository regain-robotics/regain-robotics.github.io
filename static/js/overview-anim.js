/* REGAIN Overview Figure Animation
 * A clean, faithful animated walkthrough directly over the paper's Overview figure
 * (static/images/regain-overview.png), using an SVG spotlight mask, flowing signal traces,
 * and click-to-focus regions. Fixed aspect ratio — never breaks on portrait or desktop.
 */
(function () {
  "use strict";

  // Normalized coordinates in 1000 x 376 viewBox matching regain_overview.png
  const STEPS = [
    {
      id: "full",
      label: "Full Overview",
      caption: "Click any region on the figure to inspect it, or watch the guided walkthrough.",
      rect: null,
      color: "#2452d6",
      paths: []
    },
    {
      id: "collection",
      label: "1 · Collection",
      caption: "A source policy rolls out until failure onset, is reviewed and reset to the exact onset state, repaired, and augmented into 12,368 Y-shaped records.",
      rect: { x: 4, y: 4, w: 640, h: 138, rx: 8 },
      color: "#0a8268",
      paths: [
        { d: "M 32 54 H 98", color: "#2452d6" },
        { d: "M 102 54 H 386", color: "#d13b34" },
        { d: "M 232 82 C 258 98, 368 96, 398 54", color: "#0a8268" },
        { d: "M 402 54 H 548", color: "#0a8268" },
        { d: "M 596 86 V 104", color: "#2452d6" }
      ],
      pulse: { cx: 214, cy: 54, r: 10, color: "#c4760a" }
    },
    {
      id: "capabilities",
      label: "2 · Capabilities",
      caption: "Each failure is annotated across 7 overlapping recovery capabilities, from reorientation and displaced objects to bimanual coordination.",
      rect: { x: 648, y: 4, w: 348, h: 138, rx: 8 },
      color: "#2452d6",
      paths: [
        { d: "M 692 48 H 952", color: "#2452d6" },
        { d: "M 728 98 H 916", color: "#2452d6" }
      ]
    },
    {
      id: "track1",
      label: "3 · Track 1",
      caption: "Track 1 (Failure Detection): causal monitors are swept along the rollout timeline and scored on timing-weighted accuracy (TWA) around onset.",
      rect: { x: 4, y: 162, w: 320, h: 210, rx: 8 },
      color: "#6d4aff",
      scan: { x0: 96, x1: 304, y0: 196, y1: 356 },
      paths: []
    },
    {
      id: "track2",
      label: "4 · Track 2",
      caption: "Track 2 (Stage Recovery): methods intervene from the identical failure anchor state under a shared stage goal and budget.",
      rect: { x: 328, y: 162, w: 316, h: 210, rx: 8 },
      color: "#0a8268",
      paths: [
        { d: "M 484 268 V 280 H 412 V 292", color: "#0a8268" },
        { d: "M 484 268 V 280 H 558 V 292", color: "#d13b34" }
      ],
      pulse: { cx: 422, cy: 216, r: 11, color: "#c4760a" }
    },
    {
      id: "track3",
      label: "5 · Track 3",
      caption: "Track 3 (Online Rescue): matched seeds run Rescue OFF vs. Rescue ON end-to-end, quantifying rescued failures minus disrupted baseline successes.",
      rect: { x: 648, y: 162, w: 348, h: 210, rx: 8 },
      color: "#c4760a",
      paths: [
        { d: "M 672 246 H 808", color: "#2452d6" },
        { d: "M 808 246 C 824 246, 824 218, 864 218", color: "#d13b34" },
        { d: "M 808 246 C 824 246, 824 274, 864 274", color: "#0a8268" }
      ]
    }
  ];

  function initOverviewAnimation() {
    const mount = document.getElementById("overview-anim-mount");
    if (!mount) return;

    mount.innerHTML = `
      <figure class="ov-fig">
        <div class="ov-fig-stage" data-ov-stage>
          <img class="ov-fig-img" src="static/images/regain-overview.png" alt="REGAIN overview: Data generation pipeline, 7 recovery capabilities, and three-track evaluation protocol" loading="eager">
          <svg class="ov-fig-svg" viewBox="0 0 1000 376" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <mask id="ov-spot-mask">
                <rect x="0" y="0" width="1000" height="376" fill="#ffffff"/>
                <rect data-ov-hole x="0" y="0" width="1000" height="376" rx="8" fill="#000000"/>
              </mask>
            </defs>
            <!-- Soft dim veil outside active spotlight -->
            <rect class="ov-fig-veil" data-ov-veil x="0" y="0" width="1000" height="376" mask="url(#ov-spot-mask)"/>
            <!-- Crisp glowing frame around active spotlight -->
            <rect class="ov-fig-ring" data-ov-ring x="4" y="4" width="640" height="138" rx="8"/>
            <!-- Dynamic animated traces / scanline -->
            <g data-ov-fx></g>
            <!-- Clickable hit zones matching the 5 figure panels -->
            ${STEPS.slice(1).map((s, idx) => `
              <rect class="ov-fig-hit" data-ov-hit="${idx + 1}" x="${s.rect.x}" y="${s.rect.y}" width="${s.rect.w}" height="${s.rect.h}" rx="${s.rect.rx}">
                <title>Focus ${s.label}</title>
              </rect>
            `).join("")}
          </svg>
        </div>

        <figcaption class="ov-fig-bar">
          <div class="ov-fig-controls">
            <div class="viz-pill-group" role="tablist" aria-label="Overview figure walkthrough steps" data-ov-tabs>
              ${STEPS.map((s, i) => `<button type="button" class="viz-pill ${i === 1 ? "is-active" : ""}" role="tab" aria-selected="${i === 1}" data-ov-step="${i}">${s.label}</button>`).join("")}
            </div>
            <button type="button" class="ov-play-toggle" data-ov-play aria-pressed="true">Pause</button>
          </div>
          <p class="ov-fig-caption" data-ov-caption></p>
        </figcaption>
      </figure>
    `;

    const veil = mount.querySelector("[data-ov-veil]");
    const hole = mount.querySelector("[data-ov-hole]");
    const ring = mount.querySelector("[data-ov-ring]");
    const fxGroup = mount.querySelector("[data-ov-fx]");
    const captionEl = mount.querySelector("[data-ov-caption]");
    const playBtn = mount.querySelector("[data-ov-play]");
    const tabs = [...mount.querySelectorAll("[data-ov-step]")];

    let stepIdx = 1; // Start on 1 · Collection so animation is immediately visible
    let playing = true;
    let timer = null;
    let scanRaf = null;

    function renderStep(idx) {
      stepIdx = idx;
      const step = STEPS[idx];
      tabs.forEach((b, i) => {
        b.classList.toggle("is-active", i === idx);
        b.setAttribute("aria-selected", String(i === idx));
      });
      captionEl.textContent = step.caption;

      if (scanRaf) {
        cancelAnimationFrame(scanRaf);
        scanRaf = null;
      }

      if (!step.rect) {
        // Full overview: hide veil & ring
        veil.style.opacity = "0";
        ring.style.opacity = "0";
        fxGroup.innerHTML = "";
        return;
      }

      veil.style.opacity = "1";
      hole.setAttribute("x", step.rect.x);
      hole.setAttribute("y", step.rect.y);
      hole.setAttribute("width", step.rect.w);
      hole.setAttribute("height", step.rect.h);
      hole.setAttribute("rx", step.rect.rx);

      ring.setAttribute("x", step.rect.x);
      ring.setAttribute("y", step.rect.y);
      ring.setAttribute("width", step.rect.w);
      ring.setAttribute("height", step.rect.h);
      ring.setAttribute("rx", step.rect.rx);
      ring.style.stroke = step.color;
      ring.style.opacity = "1";

      let fx = "";
      if (step.paths && step.paths.length) {
        step.paths.forEach((p, i) => {
          fx += `<path d="${p.d}" class="ov-fx-trace" style="stroke:${p.color};animation-delay:${i * 120}ms"/>`;
        });
      }
      if (step.pulse) {
        fx += `<circle cx="${step.pulse.cx}" cy="${step.pulse.cy}" r="${step.pulse.r}" class="ov-fx-pulse" style="stroke:${step.pulse.color}"/>`;
      }
      if (step.scan) {
        fx += `<line data-ov-scan x1="${step.scan.x0}" y1="${step.scan.y0}" x2="${step.scan.x0}" y2="${step.scan.y1}" class="ov-fx-scan"/>`;
      }
      fxGroup.innerHTML = fx;

      if (step.scan) {
        const line = fxGroup.querySelector("[data-ov-scan]");
        const { x0, x1 } = step.scan;
        let t0 = null;
        const tick = (ts) => {
          if (!t0) t0 = ts;
          const frac = ((ts - t0) % 3400) / 3400;
          const x = x0 + frac * (x1 - x0);
          line.setAttribute("x1", x.toFixed(1));
          line.setAttribute("x2", x.toFixed(1));
          scanRaf = requestAnimationFrame(tick);
        };
        scanRaf = requestAnimationFrame(tick);
      }
    }

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (!playing) return;
        // Cycle 1 -> 2 -> 3 -> 4 -> 5 -> 0 (Full) -> 1 ...
        renderStep((stepIdx + 1) % STEPS.length);
      }, 4200);
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        playing = false;
        playBtn.textContent = "Play";
        playBtn.setAttribute("aria-pressed", "false");
        renderStep(Number(btn.dataset.ovStep));
      });
    });

    mount.querySelectorAll("[data-ov-hit]").forEach((hit) => {
      hit.addEventListener("click", () => {
        const target = Number(hit.dataset.ovHit);
        playing = false;
        playBtn.textContent = "Play";
        playBtn.setAttribute("aria-pressed", "false");
        renderStep(stepIdx === target ? 0 : target);
      });
    });

    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      playBtn.setAttribute("aria-pressed", String(playing));
    });

    renderStep(1);
    resetTimer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initOverviewAnimation);
  } else {
    initOverviewAnimation();
  }
})();
