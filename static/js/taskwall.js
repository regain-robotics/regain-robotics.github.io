// REGAIN Interactive Task Wall — 38 Simulation + 8 Physical Franka Tasks
(() => {
  const mount = document.getElementById('task-wall-mount');
  if (!mount) return;

  const TASKS = [
    // --- RoboTwin (19) ---
    { p: 'robotwin', name: 'Place Shoe', arm: 'Dual', img: 'rt-place_shoe.jpg', video: 'static/videos/failures/orientation_rec.mp4', featured: true },
    { p: 'robotwin', name: 'Hang Mug', arm: 'Dual', img: 'rt-hanging_mug.jpg', video: 'static/videos/recovery/ax1_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Open Laptop', arm: 'Dual', img: 'rt-open_laptop.jpg', video: 'static/videos/recovery/ax2_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Bread in Basket', arm: 'Dual', img: 'rt-place_bread_basket.jpg', video: 'static/videos/tasks/rt-place_bread_basket.mp4' },
    { p: 'robotwin', name: 'Bread in Skillet', arm: 'Dual', img: 'rt-place_bread_skillet.jpg', video: 'static/videos/tasks/rt-place_bread_skillet.mp4' },
    { p: 'robotwin', name: 'Stack Three Blocks', arm: 'Dual', img: 'rt-stack_blocks_three.jpg', video: 'static/videos/failures/motion_path_rec.mp4', featured: true },
    { p: 'robotwin', name: 'Lift Pot', arm: 'Dual', img: 'rt-lift_pot.jpg', video: 'static/videos/recovery/ax5_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Handover Block', arm: 'Dual', img: 'rt-handover_block.jpg', video: 'static/videos/failures/bimanual_coordination_rec.mp4', featured: true },
    { p: 'robotwin', name: 'Adjust Bottle', arm: 'Dual', img: 'rt-adjust_bottle.jpg', video: 'static/videos/tasks/rt-adjust_bottle.mp4' },
    { p: 'robotwin', name: 'Place A to B Left', arm: 'Dual', img: 'rt-place_a2b_left.jpg', video: 'static/videos/tasks/rt-place_a2b_left.mp4' },
    { p: 'robotwin', name: 'Place Mouse on Pad', arm: 'Dual', img: 'rt-place_mouse_pad.jpg', video: 'static/videos/tasks/rt-place_mouse_pad.mp4' },
    { p: 'robotwin', name: 'Move Pill Bottle', arm: 'Dual', img: 'rt-move_pillbottle_pad.jpg', video: 'static/videos/tasks/rt-move_pillbottle_pad.mp4' },
    { p: 'robotwin', name: 'Stack Two Blocks', arm: 'Dual', img: 'rt-stack_blocks_two.jpg', video: 'static/videos/tasks/rt-stack_blocks_two.mp4' },
    { p: 'robotwin', name: 'Click Alarm Clock', arm: 'Dual', img: 'rt-click_alarmclock.jpg', video: 'static/videos/tasks/rt-click_alarmclock.mp4' },
    { p: 'robotwin', name: 'Turn Switch', arm: 'Dual', img: 'rt-turn_switch.jpg', video: 'static/videos/tasks/rt-turn_switch.mp4' },
    { p: 'robotwin', name: 'Open Microwave', arm: 'Dual', img: 'rt-open_microwave.jpg', video: 'static/videos/tasks/rt-open_microwave.mp4' },
    { p: 'robotwin', name: 'Beat Block w/ Hammer', arm: 'Dual', img: 'rt-beat_block_hammer.jpg', video: 'static/videos/tasks/rt-beat_block_hammer.mp4' },
    { p: 'robotwin', name: 'Shake Bottle', arm: 'Dual', img: 'rt-shake_bottle.jpg', video: 'static/videos/tasks/rt-shake_bottle.mp4' },
    { p: 'robotwin', name: 'Dump Small Bin', arm: 'Dual', img: 'rt-dump_bin_bigbin.jpg', video: 'static/videos/tasks/rt-dump_bin_bigbin.mp4' },

    // --- ManiSkill (9) ---
    { p: 'maniskill', name: 'Lift Peg Upright', arm: 'Single', img: 'ms-LiftPegUpright-v1.jpg', video: 'static/videos/tasks/ms-LiftPegUpright-v1.mp4', featured: true },
    { p: 'maniskill', name: 'Peg Insertion Side', arm: 'Single', img: 'ms-PegInsertionSide-v1.jpg', video: 'static/videos/failures/spatial_alignment_rec.mp4', featured: true },
    { p: 'maniskill', name: 'Pick Cube', arm: 'Single', img: 'ms-PickCube-v1.jpg', video: 'static/videos/failures/stagnation_rec.mp4' },
    { p: 'maniskill', name: 'Plug Charger', arm: 'Single', img: 'ms-PlugCharger-v1.jpg', video: 'static/videos/tasks/ms-PlugCharger-v1.mp4' },
    { p: 'maniskill', name: 'Poke Cube', arm: 'Single', img: 'ms-PokeCube-v1.jpg', video: 'static/videos/failures/overshoot_rec.mp4' },
    { p: 'maniskill', name: 'Pull Cube Tool', arm: 'Single', img: 'ms-PullCubeTool-v1.jpg', video: 'static/videos/tasks/ms-PullCubeTool-v1.mp4' },
    { p: 'maniskill', name: 'Push Cube', arm: 'Single', img: 'ms-PushCube-v1.jpg', video: 'static/videos/failures/grasp_miss_rec.mp4' },
    { p: 'maniskill', name: 'Stack Cube', arm: 'Single', img: 'ms-StackCube-v1.jpg', video: 'static/videos/failures/gripper_control_rec.mp4', featured: true },
    { p: 'maniskill', name: 'Stack Pyramid', arm: 'Single', img: 'ms-StackPyramid-v1.jpg', video: 'static/videos/tasks/ms-StackPyramid-v1.mp4' },

    // --- RoboLab (5) ---
    { p: 'robolab', name: 'Red Dishes in Bin', arm: 'Single', img: 'rl-red-dishes.jpg', video: 'static/videos/recovery/ax0_robolab_corr.mp4', featured: true },
    { p: 'robolab', name: 'Food Packing (1 Can)', arm: 'Single', img: 'rl-food-packing.jpg', video: 'static/videos/recovery/ax1_robolab_corr.mp4' },
    { p: 'robolab', name: 'Clamp in Right Bin', arm: 'Single', img: 'rl-clamp-bin.jpg', video: 'static/videos/failures/target_selection_rec.mp4', featured: true },
    { p: 'robolab', name: 'Mustard in Right Bin', arm: 'Single', img: 'rl-mustard-bin.jpg', video: 'static/videos/failures/contact_instability_rec.mp4' },
    { p: 'robolab', name: 'Banana then Cube', arm: 'Single', img: 'rl-banana-cube.jpg', video: 'static/videos/failures/task_sequence_rec.mp4' },

    // --- RoboDojo (5) ---
    { p: 'robodojo', name: 'Stack Bowls', arm: 'Dual', img: 'rd-stack-bowls.jpg', video: 'static/videos/simulators/robodojo-demo.mp4', featured: true },
    { p: 'robodojo', name: 'Pick Conveyor (Image)', arm: 'Dual', img: 'rd-conveyor-image.jpg', video: 'static/videos/recovery/ax5_robodojo_corr.mp4', featured: true },
    { p: 'robodojo', name: 'Pick Conveyor (Memory)', arm: 'Dual', img: 'rd-conveyor-memory.jpg', video: 'static/videos/tasks/rd-conveyor-memory.mp4' },
    { p: 'robodojo', name: 'Pour Liquid into Cup', arm: 'Dual', img: 'rd-pour-liquid.jpg', video: 'static/videos/tasks/rd-pour-liquid.mp4' },
    { p: 'robodojo', name: 'Operate Toaster', arm: 'Dual', img: 'rd-make-toast.jpg', video: 'static/videos/tasks/rd-make-toast.mp4' },

    // --- Real Franka (8) ---
    { p: 'real', name: 'Pour Juice', arm: 'Single', img: 'real-pour-juice.jpg', video: 'static/videos/real-robot/single-pour-juice.mp4', featured: true },
    { p: 'real', name: 'Press Button', arm: 'Single', img: 'real-press-button.jpg', video: 'static/videos/recovery/ax1_real_corr.mp4' },
    { p: 'real', name: 'Stack Cups', arm: 'Single', img: 'real-stack-cups.jpg', video: 'static/videos/recovery/ax2_real_corr.mp4', featured: true },
    { p: 'real', name: 'Move Puff Plate', arm: 'Single', img: 'real-puff-plate.jpg', video: 'static/videos/recovery/ax0_real_corr.mp4' },
    { p: 'real', name: 'Bottle Handoff', arm: 'Dual', img: 'real-bottle-handoff.jpg', video: 'static/videos/real-robot/dual-bottle-box.mp4' },
    { p: 'real', name: 'Arrange Flowers', arm: 'Dual', img: 'real-arrange-flowers.jpg', video: 'static/videos/real-robot/dual-flower-arrangement.mp4' },
    { p: 'real', name: 'Lift Pot (Real)', arm: 'Dual', img: 'real-lift-pot.jpg', video: 'static/videos/real-robot/dual-lift-pot.mp4', featured: true },
    { p: 'real', name: 'Bag Tennis Ball', arm: 'Dual', img: 'real-tennis-bag.jpg', video: 'static/videos/real-robot/dual-tennis-bag.mp4' }
  ];

  const PLATFORM_LABEL = {
    robotwin: 'RoboTwin',
    maniskill: 'ManiSkill',
    robolab: 'RoboLab',
    robodojo: 'RoboDojo',
    real: 'Real Franka'
  };

  const platforms = Object.entries(PLATFORM_LABEL).map(([id, label]) => ({
    id, label, tasks: TASKS.filter(task => task.p === id)
  }));
  const filtersById = new Map([['all', TASKS], ...platforms.map(p => [p.id, p.tasks])]);

  mount.innerHTML = `
    <div class="tw-shell">
      <div class="tw-bar">
        <div class="tw-tabs" role="group" aria-label="Filter tasks by platform">
          ${[{ id: 'all', label: 'All tasks', tasks: TASKS }, ...platforms].map(p => `
            <button type="button" class="tw-tab" data-tw-platform="${p.id}" aria-controls="task-grid">
              ${p.label} <span>${p.tasks.length}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="tw-grid" id="task-grid" data-tw-grid></div>
      <button type="button" class="tw-expand-btn" aria-controls="task-grid" hidden></button>
    </div>
  `;

  const gridEl = mount.querySelector('[data-tw-grid]');
  const filters = [...mount.querySelectorAll('[data-tw-platform]')];
  const expand = mount.querySelector('.tw-expand-btn');
  const compact = matchMedia('(max-width: 960px)');
  let platform = 'all';
  let expanded = false;
  let stopPreview;
  const previews = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting && target.getAttribute('aria-pressed') === 'true') stopPreview?.();
    }
  }) : null;

  function attachHoverVideo(card, task) {
    const media = card.querySelector('.tw-media');
    let vid = null;
    let hovering = false;
    let playRequest = 0;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${task.name} · ${PLATFORM_LABEL[task.p]} · ${task.arm}-arm rollout`);
    card.setAttribute('aria-pressed', 'false');

    function start() {
      if (stopPreview === stop) return;
      stopPreview?.();
      stopPreview = stop;
      card.setAttribute('aria-pressed', 'true');
      previews?.observe(card);
      if (!vid) {
        vid = document.createElement('video');
        vid.className = 'tw-video';
        vid.src = task.video + '?v=20261220';
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.addEventListener('playing', () => {
          if (stopPreview === stop) card.classList.add('is-playing');
        });
        media.appendChild(vid);
      }
      const request = ++playRequest;
      vid.play().catch(() => {
        if (playRequest === request) stop();
      });
    }

    function stop() {
      if (stopPreview !== stop) return;
      stopPreview = null;
      hovering = false;
      playRequest++;
      previews?.unobserve(card);
      card.setAttribute('aria-pressed', 'false');
      card.classList.remove('is-playing');
      vid.pause();
      if (vid.readyState >= 1) vid.currentTime = 0;
    }

    // A touch can synthesize mouseenter just before click. Only hover with a mouse.
    card.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && stopPreview !== stop) {
        hovering = true;
        start();
      }
    });
    card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stop(); });
    card.addEventListener('click', e => {
      // The first click after hover should still show the clip.
      if (hovering && e.detail) {
        hovering = false;
        return;
      }
      if (stopPreview === stop) stop();
      else start();
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  }

  const cards = new Map(TASKS.map(task => {
    const card = document.createElement('figure');
    card.className = 'tw-card has-video';
    card.innerHTML = `
      <div class="tw-media">
        <img src="static/images/tasks/${task.img}?v=20261220" alt="${task.name} (${PLATFORM_LABEL[task.p]})" loading="lazy" width="480" height="300">
        <span class="tw-play" aria-hidden="true">▶</span>
        <span class="tw-plat-badge is-${task.p}">${PLATFORM_LABEL[task.p]}</span>
      </div>
      <figcaption class="tw-cap">
        <strong>${task.name}</strong>
        <span>${task.arm}-arm</span>
      </figcaption>
    `;
    attachHoverVideo(card, task);
    return [task, card];
  }));

  // Keep the same first row when the gallery expands or the viewport changes.
  const samples = platforms.flatMap(({ id, tasks }) =>
    tasks.filter(task => task.featured).slice(0, id === 'real' ? 2 : 1)
  );
  const more = platforms.flatMap(({ tasks }) =>
    tasks.filter(task => task.featured && !samples.includes(task)).slice(0, 2)
  ).slice(0, 6);
  const allTasks = [...new Set([...samples, ...more, ...TASKS])];

  function render() {
    stopPreview?.();
    const shown = compact.matches ? samples.length : samples.length + more.length;
    const visible = platform === 'all'
      ? (expanded ? allTasks : allTasks.slice(0, shown))
      : filtersById.get(platform);
    gridEl.replaceChildren(...visible.map(task => cards.get(task)));
    filters.forEach(btn => {
      const active = btn.dataset.twPlatform === platform;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-active', active);
    });
    expand.hidden = platform !== 'all';
    expand.setAttribute('aria-expanded', String(expanded));
    expand.textContent = expanded ? 'Show fewer tasks' : `Show all ${TASKS.length} tasks`;
  }

  filters.forEach(btn => btn.addEventListener('click', () => {
    platform = btn.dataset.twPlatform;
    expanded = false;
    render();
  }));
  expand.addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded) mount.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  compact.addEventListener('change', render);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPreview?.(); });
  render();
})();
