// REGAIN Interactive Task Wall — 38 Simulation + 8 Physical Franka Tasks
(() => {
  const mount = document.getElementById('task-wall-mount');
  if (!mount) return;

  const PLATFORMS = [
    { id: 'all',      label: 'All Tasks',   count: 46, meta: '38 simulation tasks across 4 platforms + 8 physical Franka tasks' },
    { id: 'robotwin', label: 'RoboTwin',    count: 19, meta: '19 single & dual-arm tabletop tasks · Original + 9,000-pool variants' },
    { id: 'maniskill',label: 'ManiSkill',   count: 9,  meta: '9 single-arm Franka tasks · Original + visual & embodiment variants' },
    { id: 'robolab',  label: 'RoboLab',     count: 5,  meta: '5 tabletop tasks · Original + visual variants' },
    { id: 'robodojo', label: 'RoboDojo',    count: 5,  meta: '5 dual-arm ARX-X5 tasks · Original failures only' },
    { id: 'real',     label: 'Real Franka', count: 8,  meta: '8 physical Franka tasks (4 single-arm + 4 dual-arm) · π0.5 validation' }
  ];

  const TASKS = [
    // --- RoboTwin (19) ---
    { p: 'robotwin', name: 'Place Shoe', arm: 'Dual', img: 'rt-place_shoe.jpg', video: 'static/videos/recovery/ax0_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Hang Mug', arm: 'Dual', img: 'rt-hanging_mug.jpg', video: 'static/videos/recovery/ax1_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Open Laptop', arm: 'Dual', img: 'rt-open_laptop.jpg', video: 'static/videos/recovery/ax2_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Bread in Basket', arm: 'Dual', img: 'rt-place_bread_basket.jpg', video: 'static/videos/recovery/ax3_robotwin_corr.mp4' },
    { p: 'robotwin', name: 'Bread in Skillet', arm: 'Dual', img: 'rt-place_bread_skillet.jpg', video: 'static/videos/multiview/robotwin_bread_skillet_rec.mp4' },
    { p: 'robotwin', name: 'Stack Three Blocks', arm: 'Dual', img: 'rt-stack_blocks_three.jpg', video: 'static/videos/recovery/ax4_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Lift Pot', arm: 'Dual', img: 'rt-lift_pot.jpg', video: 'static/videos/recovery/ax5_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Handover Block', arm: 'Dual', img: 'rt-handover_block.jpg', video: 'static/videos/recovery/ax6_robotwin_corr.mp4', featured: true },
    { p: 'robotwin', name: 'Adjust Bottle', arm: 'Dual', img: 'rt-adjust_bottle.jpg' },
    { p: 'robotwin', name: 'Place A to B Left', arm: 'Dual', img: 'rt-place_a2b_left.jpg' },
    { p: 'robotwin', name: 'Place Mouse on Pad', arm: 'Dual', img: 'rt-place_mouse_pad.jpg' },
    { p: 'robotwin', name: 'Move Pill Bottle', arm: 'Dual', img: 'rt-move_pillbottle_pad.jpg' },
    { p: 'robotwin', name: 'Stack Two Blocks', arm: 'Dual', img: 'rt-stack_blocks_two.jpg' },
    { p: 'robotwin', name: 'Click Alarm Clock', arm: 'Dual', img: 'rt-click_alarmclock.jpg' },
    { p: 'robotwin', name: 'Turn Switch', arm: 'Dual', img: 'rt-turn_switch.jpg' },
    { p: 'robotwin', name: 'Open Microwave', arm: 'Dual', img: 'rt-open_microwave.jpg' },
    { p: 'robotwin', name: 'Beat Block w/ Hammer', arm: 'Dual', img: 'rt-beat_block_hammer.jpg' },
    { p: 'robotwin', name: 'Shake Bottle', arm: 'Dual', img: 'rt-shake_bottle.jpg' },
    { p: 'robotwin', name: 'Dump Small Bin', arm: 'Dual', img: 'rt-dump_bin_bigbin.jpg' },

    // --- ManiSkill (9) ---
    { p: 'maniskill', name: 'Lift Peg Upright', arm: 'Single', img: 'ms-LiftPegUpright-v1.jpg', video: 'static/videos/recovery/ax0_maniskill_corr.mp4', featured: true },
    { p: 'maniskill', name: 'Peg Insertion Side', arm: 'Single', img: 'ms-PegInsertionSide-v1.jpg', video: 'static/videos/recovery/ax1_maniskill_corr.mp4', featured: true },
    { p: 'maniskill', name: 'Pick Cube', arm: 'Single', img: 'ms-PickCube-v1.jpg', video: 'static/videos/tracks/t1_detection_demo.mp4' },
    { p: 'maniskill', name: 'Plug Charger', arm: 'Single', img: 'ms-PlugCharger-v1.jpg' },
    { p: 'maniskill', name: 'Poke Cube', arm: 'Single', img: 'ms-PokeCube-v1.jpg', video: 'static/videos/recovery/ax3_maniskill_corr.mp4' },
    { p: 'maniskill', name: 'Pull Cube Tool', arm: 'Single', img: 'ms-PullCubeTool-v1.jpg', video: 'static/videos/recovery/ax4_maniskill_corr.mp4' },
    { p: 'maniskill', name: 'Push Cube', arm: 'Single', img: 'ms-PushCube-v1.jpg', video: 'static/videos/recovery/ax2_maniskill_corr.mp4' },
    { p: 'maniskill', name: 'Stack Cube', arm: 'Single', img: 'ms-StackCube-v1.jpg', video: 'static/videos/tracks/t3_rescue_on.mp4', featured: true },
    { p: 'maniskill', name: 'Stack Pyramid', arm: 'Single', img: 'ms-StackPyramid-v1.jpg' },

    // --- RoboLab (5) ---
    { p: 'robolab', name: 'Red Dishes in Bin', arm: 'Single', img: 'rl-red-dishes.jpg', video: 'static/videos/recovery/ax0_robolab_corr.mp4', featured: true },
    { p: 'robolab', name: 'Food Packing (1 Can)', arm: 'Single', img: 'rl-food-packing.jpg', video: 'static/videos/recovery/ax1_robolab_corr.mp4' },
    { p: 'robolab', name: 'Clamp in Right Bin', arm: 'Single', img: 'rl-clamp-bin.jpg', video: 'static/videos/recovery/ax2_robolab_corr.mp4', featured: true },
    { p: 'robolab', name: 'Mustard in Right Bin', arm: 'Single', img: 'rl-mustard-bin.jpg', video: 'static/videos/recovery/ax3_robolab_corr.mp4' },
    { p: 'robolab', name: 'Banana then Cube', arm: 'Single', img: 'rl-banana-cube.jpg', video: 'static/videos/multiview/robolab_banana_cube_rec.mp4' },

    // --- RoboDojo (5) ---
    { p: 'robodojo', name: 'Stack Bowls', arm: 'Dual', img: 'rd-stack-bowls.jpg', video: 'static/videos/simulators/robodojo-demo.mp4', featured: true },
    { p: 'robodojo', name: 'Pick Conveyor (Image)', arm: 'Dual', img: 'rd-conveyor-image.jpg', video: 'static/videos/recovery/ax5_robodojo_corr.mp4', featured: true },
    { p: 'robodojo', name: 'Pick Conveyor (Memory)', arm: 'Dual', img: 'rd-conveyor-memory.jpg' },
    { p: 'robodojo', name: 'Pour Liquid into Cup', arm: 'Dual', img: 'rd-pour-liquid.jpg' },
    { p: 'robodojo', name: 'Operate Toaster', arm: 'Dual', img: 'rd-make-toast.jpg' },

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

  mount.innerHTML = `
    <div class="tw-shell">
      <div class="tw-bar">
        <div class="tw-legend" aria-label="Task counts by platform">
          ${PLATFORMS.slice(1).map((p) => `
            <span class="tw-legend-item is-${p.id}"><i></i><strong>${p.label}</strong> ${p.count}</span>
          `).join('')}
        </div>
      </div>
      <div class="tw-grid" data-tw-grid></div>
    </div>
  `;

  const gridEl = mount.querySelector('[data-tw-grid]');

  function attachHoverVideo(card, videoSrc) {
    const media = card.querySelector('.tw-media');
    let vid = null;
    let playing = false;

    function start() {
      if (playing) return;
      playing = true;
      card.classList.add('is-playing');
      if (!vid) {
        vid = document.createElement('video');
        vid.className = 'tw-video';
        vid.src = videoSrc;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = 'auto';
        media.appendChild(vid);
      }
      vid.play().catch(() => {});
    }

    function stop() {
      if (!playing) return;
      playing = false;
      card.classList.remove('is-playing');
      if (vid) vid.pause();
    }

    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('click', () => {
      if (playing) stop();
      else start();
    });
  }

  function render() {
    gridEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    TASKS.forEach((task) => {
      const card = document.createElement('figure');
      card.className = 'tw-card' + (task.video ? ' has-video' : '');
      card.innerHTML = `
        <div class="tw-media">
          <img src="static/images/tasks/${task.img}" alt="${task.name} (${PLATFORM_LABEL[task.p]})" loading="lazy" width="480" height="300">
          ${task.video ? '<span class="tw-play" aria-label="Hover or click to play rollout">▶</span>' : ''}
          <span class="tw-plat-badge is-${task.p}">${PLATFORM_LABEL[task.p]}</span>
        </div>
        <figcaption class="tw-cap">
          <strong>${task.name}</strong>
          <span>${task.arm}-arm</span>
        </figcaption>
      `;
      if (task.video) attachHoverVideo(card, task.video);
      frag.appendChild(card);
    });

    gridEl.appendChild(frag);
  }

  render();
})();
