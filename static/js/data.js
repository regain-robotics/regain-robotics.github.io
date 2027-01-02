// Frozen single source of truth for all paper-verified REGAIN metrics and datasets.
(() => {
  const TRACK1_META = {
    tau: 15,
    lambda: 0.25,
    cleanCount: 1000,
    randomCount: 500,
    totalCount: 1500,
    sweetSpotLatencyMs: 500,
    sweetSpotTwa: 65,
    qwen3vlOfflineBacc: 64.07,
    qwen3vlOnlineBacc: 55.07,
    gpt61WindowFprShift: { prefix: 9.9, window: 89.3 }
  };

  const TRACK1_MONITORS = [
    // Policy-Signal Monitors (9)
    {
      name: 'Hide-and-Seek', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 74.40, twa: 53.41 },
      random: { bacc: 70.00, twa: 52.05 },
      total: { bacc: 72.93, twa: 52.96, lat: 6.31 },
      note: 'Policy-signal monitor; responds in 6.31 ms but misses subtle slips and bumps.'
    },
    {
      name: 'FailureSpot', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 66.80, twa: 47.63 },
      random: { bacc: 66.60, twa: 46.40 },
      total: { bacc: 66.73, twa: 47.22, lat: 1.08 },
      note: 'Fastest query latency (1.08 ms) among all evaluated monitors.'
    },
    {
      name: 'ActProbe', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 70.70, twa: 43.46 },
      random: { bacc: 68.80, twa: 43.34 },
      total: { bacc: 70.07, twa: 43.42, lat: 1.37 },
      note: 'Action-space probe (1.37 ms latency).'
    },
    {
      name: 'SAFE-LSTM', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 62.80, twa: 38.97 },
      random: { bacc: 60.80, twa: 37.99 },
      total: { bacc: 62.13, twa: 38.65, lat: 12.91 },
      note: 'Policy-signal LSTM monitor.'
    },
    {
      name: 'SAFE-MLP', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 70.00, twa: 39.70 },
      random: { bacc: 66.00, twa: 37.08 },
      total: { bacc: 68.67, twa: 38.83, lat: 9.96 },
      note: 'Policy-signal MLP monitor.'
    },
    {
      name: 'STAC', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 71.40, twa: 38.25 },
      random: { bacc: 69.00, twa: 37.51 },
      total: { bacc: 70.60, twa: 38.00, lat: 12728.80 },
      note: 'Action-consistency monitor with multi-second sampling latency.'
    },
    {
      name: 'FIPER', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 66.90, twa: 43.27 },
      random: { bacc: 60.60, twa: 43.11 },
      total: { bacc: 64.80, twa: 43.22, lat: 17255.08 },
      note: 'Runtime uncertainty/consistency monitor.'
    },
    {
      name: 'STAC-Single', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 60.30, twa: 36.98 },
      random: { bacc: 59.40, twa: 35.84 },
      total: { bacc: 60.00, twa: 36.60, lat: 1792.96 },
      note: 'Single-sample STAC variant.'
    },
    {
      name: 'LogpZO', group: 'Policy-Signal Monitors', family: 'lightweight', style: 'signal',
      clean: { bacc: 59.50, twa: 37.10 },
      random: { bacc: 49.20, twa: 28.27 },
      total: { bacc: 56.07, twa: 34.15, lat: 118.44 },
      note: 'Drops from 37.10 TWA (Clean) to 28.27 TWA (Random) under background shift.'
    },

    // Local Visual Monitors (8)
    {
      name: 'LLaVA-OV-7B FS', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 81.40, twa: 74.16 },
      random: { bacc: 70.60, twa: 66.79 },
      total: { bacc: 77.80, twa: 71.70, lat: 222.20 },
      note: 'Highest Total TWA (71.70) across all 25 monitors; sensitive to background shifts (74.16 Clean → 66.79 Random).'
    },
    {
      name: 'Qwen3.5-0.8B FS†', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 78.70, twa: 71.21 },
      random: { bacc: 72.60, twa: 67.55 },
      total: { bacc: 76.67, twa: 69.99, lat: 114.25 },
      note: '† Qwen adaptation of FailSafe; rises from 45.98 (Base) to 69.99 TWA at 114.25 ms and ranks #1 on physical Franka.'
    },
    {
      name: 'Qwen3.5-4B FS†', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 77.60, twa: 72.03 },
      random: { bacc: 66.60, twa: 63.64 },
      total: { bacc: 73.93, twa: 69.24, lat: 167.00 },
      note: '† Qwen adaptation of FailSafe (69.24 Total TWA at 167.00 ms).'
    },
    {
      name: 'Robo-Dopamine', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 75.30, twa: 59.70 },
      random: { bacc: 75.20, twa: 59.37 },
      total: { bacc: 75.27, twa: 59.59, lat: 500.37 },
      note: 'General process reward model; robust to background shift (59.70 Clean → 59.37 Random).'
    },
    {
      name: 'RoboMeter', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 70.00, twa: 56.95 },
      random: { bacc: 70.00, twa: 58.19 },
      total: { bacc: 70.00, twa: 57.37, lat: 402.40 },
      note: 'General-purpose robotic reward model; changes by under two points under background shift.'
    },
    {
      name: 'Qwen3.5-4B Base', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 53.90, twa: 41.30 },
      random: { bacc: 56.40, twa: 43.54 },
      total: { bacc: 54.73, twa: 42.04, lat: 416.82 },
      note: 'Unadapted 4B multimodal backbone.'
    },
    {
      name: 'Qwen3.5-0.8B Base', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 58.80, twa: 45.43 },
      random: { bacc: 57.00, twa: 47.07 },
      total: { bacc: 58.20, twa: 45.98, lat: 472.35 },
      note: 'Unadapted 0.8B multimodal backbone.'
    },
    {
      name: 'Qwen3-VL', group: 'Local Visual Monitors', family: 'vlm', style: 'visual',
      clean: { bacc: 62.10, twa: 46.48 },
      random: { bacc: 55.40, twa: 43.27 },
      total: { bacc: 59.87, twa: 45.41, lat: 484.95 },
      note: 'bACC drops from 64.07% (full-video) to 55.07% (prefix queries) on 1,500 trajectories.'
    },

    // API Monitors — Prefix-style (4)
    {
      name: 'GPT 6.1 Sol (Prefix)', group: 'API Monitors · Prefix-style', family: 'api', style: 'prefix',
      clean: { bacc: 85.50, twa: 59.73 },
      random: { bacc: 85.00, twa: 60.80 },
      total: { bacc: 85.33, twa: 60.08, lat: 5461.77 },
      note: 'Leads in Total bACC (85.33%) yet reaches only 60.08 TWA at 5.46 s per query.'
    },
    {
      name: 'GPT-6 Astra (Prefix)', group: 'API Monitors · Prefix-style', family: 'api', style: 'prefix',
      clean: { bacc: 84.80, twa: 57.69 },
      random: { bacc: 83.80, twa: 56.21 },
      total: { bacc: 84.47, twa: 57.20, lat: 10755.61 },
      note: 'Prefix-style API monitor (84.47% bACC, 57.20 TWA).'
    },
    {
      name: 'Gemini 3.8 Flash (Prefix)', group: 'API Monitors · Prefix-style', family: 'api', style: 'prefix',
      clean: { bacc: 77.10, twa: 67.22 },
      random: { bacc: 76.40, twa: 65.31 },
      total: { bacc: 76.87, twa: 66.58, lat: 41169.71 },
      note: 'Highest API TWA (66.58) with 41.17 s per-query latency.'
    },
    {
      name: 'DeepSeek V4.1 Flash (Prefix)', group: 'API Monitors · Prefix-style', family: 'api', style: 'prefix',
      clean: { bacc: 79.40, twa: 51.48 },
      random: { bacc: 81.00, twa: 52.04 },
      total: { bacc: 79.93, twa: 51.67, lat: 6318.00 },
      note: 'Prefix-style API monitor (79.93% bACC, 51.67 TWA).'
    },

    // API Monitors — Window-style (4)
    {
      name: 'GPT 6.1 Sol (Window)', group: 'API Monitors · Window-style', family: 'api', style: 'window',
      clean: { bacc: 55.90, twa: 51.92 },
      random: { bacc: 53.60, twa: 47.57 },
      total: { bacc: 55.13, twa: 50.47, lat: 9811.25 },
      note: 'Window queries raise false alarms on successes from 9.9% (prefix) to 89.3%.'
    },
    {
      name: 'GPT-6 Astra (Window)', group: 'API Monitors · Window-style', family: 'api', style: 'window',
      clean: { bacc: 55.70, twa: 50.24 },
      random: { bacc: 54.60, twa: 47.54 },
      total: { bacc: 55.33, twa: 49.34, lat: 19075.29 },
      note: 'Window-style API monitor.'
    },
    {
      name: 'Gemini 3.8 Flash (Window)', group: 'API Monitors · Window-style', family: 'api', style: 'window',
      clean: { bacc: 50.20, twa: 42.78 },
      random: { bacc: 50.80, twa: 41.09 },
      total: { bacc: 50.40, twa: 42.21, lat: 84443.93 },
      note: 'Window-style API monitor.'
    },
    {
      name: 'DeepSeek V4.1 Flash (Window)', group: 'API Monitors · Window-style', family: 'api', style: 'window',
      clean: { bacc: 51.90, twa: 38.73 },
      random: { bacc: 51.60, twa: 39.27 },
      total: { bacc: 51.80, twa: 38.91, lat: 5910.33 },
      note: 'Window-style API monitor.'
    }
  ];

  const TRACK2_CAPABILITIES = [
    { key: 'reorient', label: 'Reorientation', shortLabel: 'Reorient.', n: 457 },
    { key: 'precise', label: 'Precise manipulation', shortLabel: 'Precise', n: 128 },
    { key: 'large', label: 'Large-range motion', shortLabel: 'Large-range', n: 207 },
    { key: 'displaced', label: 'Displaced-object handling', shortLabel: 'Displaced', n: 157 },
    { key: 'reasoning', label: 'High-level reasoning', shortLabel: 'Reasoning', n: 118 },
    { key: 'bimanual', label: 'Bimanual coordination', shortLabel: 'Bimanual', n: 61 },
    { key: 'timely', label: 'Timely intervention', shortLabel: 'Timely', n: 21 }
  ];

  const TRACK2_METHODS = [
    {
      id: 'astra', name: 'Astra', displayName: 'Astra', colorVar: '--ser-astra',
      overall: 33.1, ratio: '248/750',
      reorient: 36.5, precise: 25.8, large: 24.6, displaced: 25.5, reasoning: 28.0, bimanual: 14.8, timely: 0.0,
      timelyPaused: 38.1, timelyPausedRatio: '8/21', bimanualRatio: '9/61',
      note: 'GPT-6 Astra repairs 248/750 cases (33.1%) and leads in 6 of 7 capabilities. On 21 time-sensitive cases, repairs 8 (38.1%) when physics pauses and 0 under physical clock. Post-repair: 55 finish at handoff, 73/193 (37.8%) completed by source policy (128/248 overall).'
    },
    {
      id: 'sft', name: 'SFT', displayName: 'Recovery-SFT', colorVar: '--ser-sft',
      overall: 15.2,
      reorient: 16.8, precise: 11.7, large: 15.9, displaced: 12.1, reasoning: 9.3, bimanual: 8.2, timely: 14.3,
      note: 'Recovery-SFT leads on timely intervention (14.3%) under real physical time.'
    },
    {
      id: 'failsafe', name: 'FailSafe', displayName: 'FailSafe', colorVar: '--ser-failsafe',
      overall: 14.5,
      reorient: 17.9, precise: 11.7, large: 9.7, displaced: 19.1, reasoning: 8.5, bimanual: 9.8, timely: 4.8,
      note: 'The FailSafe denominator includes eight technical holds.'
    },
    {
      id: 'baseline', name: 'Source cont.', displayName: 'Source cont.', colorVar: '--ser-source',
      overall: 13.3, ratio: '100/750',
      reorient: 15.3, precise: 9.4, large: 8.2, displaced: 19.7, reasoning: 7.6, bimanual: 8.2, timely: 0.0,
      note: 'Original source policy continued directly from the reviewed failure state (100/750).'
    },
    {
      id: 'retract', name: 'Retract & retry', displayName: 'Retract-and-Retry', colorVar: '--ser-retract',
      overall: 11.7, ratio: '88/750',
      reorient: 13.6, precise: 7.0, large: 10.1, displaced: 16.6, reasoning: 13.6, bimanual: 1.6, timely: 0.0,
      note: 'Retract-and-retry baseline from the shared failure state (88/750).'
    },
    {
      id: 'agentchord', name: 'AgentChord', displayName: 'AgentChord', colorVar: '--ser-chord',
      overall: 9.7, ratio: '73/750',
      reorient: 10.5, precise: 3.1, large: 14.0, displaced: 3.2, reasoning: 6.8, bimanual: 3.3, timely: 0.0,
      note: 'Outperforms direct continuation and retract-and-retry on large-range motion (14.0%).'
    },
    {
      id: 'phoenix', name: 'Phoenix', displayName: 'Phoenix', colorVar: '--ser-phoenix',
      overall: 3.2, ratio: '24/750',
      reorient: 3.1, precise: 2.3, large: 3.9, displaced: 1.9, reasoning: 3.4, bimanual: 4.9, timely: 0.0,
      note: 'Motion-conditioned recovery baseline (24/750).'
    }
  ];

  const TRACK3_RESCUE = [
    { system: 'BGR', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '34 → 16', rescue: 3, harm: 21, delta: -22.0, note: '3 rescues vs. 21 harms across 82 paired starts in ManiSkill (−22.0 pp).' },
    { system: 'BGR', env: 'RT', envLabel: 'RoboTwin', n: 172, offOn: '110 → 103', rescue: 4, harm: 11, delta: -4.1, note: '4 rescues vs. 11 harms across 172 paired starts in RoboTwin (−4.1 pp).' },
    { system: 'BGR', env: 'RL', envLabel: 'RoboLab', n: 100, offOn: '47 → 47', rescue: 3, harm: 3, delta: 0.0, note: '3 rescues vs. 3 harms across 100 paired starts in RoboLab (0.0 pp).' },
    { system: 'VLA-Corrector', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '29 → 33', rescue: 5, harm: 1, delta: 4.9, note: '5 rescues vs. 1 harm across 82 paired starts in ManiSkill (+4.9 pp).' },
    { system: 'VLA-Corrector', env: 'RT', envLabel: 'RoboTwin', n: 172, offOn: '108 → 103', rescue: 8, harm: 13, delta: -2.9, note: '8 rescues vs. 13 harms across 172 paired starts in RoboTwin (−2.9 pp).' },
    { system: 'CARE', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '2 → 4', rescue: 3, harm: 1, delta: 2.4, note: '3 rescues vs. 1 harm across 82 paired starts in ManiSkill (+2.4 pp).' },
    { system: 'CycleVLA', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '20 → 25', rescue: 6, harm: 1, delta: 6.1, note: '6 rescues vs. 1 harm across 82 paired starts in ManiSkill (+6.1 pp).' },
    { system: 'ReCoVLA', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '35 → 31', rescue: 0, harm: 4, delta: -4.9, note: '0 rescues vs. 4 harms across 82 paired starts in ManiSkill (−4.9 pp).' },
    { system: 'RESETTLE', env: 'MS', envLabel: 'ManiSkill', n: 82, offOn: '34 → 32', rescue: 2, harm: 4, delta: -2.4, note: '2 rescues vs. 4 harms across 82 paired starts in ManiSkill (−2.4 pp).' },
    { system: 'Spotter + Astra', env: 'RT', envLabel: 'RoboTwin', n: 172, offOn: '98 → 102', rescue: 8, harm: 4, delta: 2.3, note: '8 rescues vs. 4 harms across 172 paired starts in RoboTwin (+2.3 pp).' }
  ];

  const FAILURE_TAXONOMY = [
    {
      id: 'spatial_misalignment', label: 'Spatial misalignment', count: 4120, pct: 33.3, tier: 'top4',
      key: 'spatial_alignment', platform: 'ManiSkill', policy: 'FastWAM',
      failure: 'The peg catches on the edge of the opening.',
      recovery: 'The gripper lines up the peg and slides it into the opening.'
    },
    {
      id: 'stalled_progress', label: 'Stalled progress', count: 3068, pct: 24.8, tier: 'top4',
      key: 'stagnation', platform: 'ManiSkill', policy: 'π0-FAST',
      failure: 'The gripper holds the cube next to the green goal and stalls.',
      recovery: 'The gripper moves the cube into the green goal.'
    },
    {
      id: 'grasp_slippage', label: 'Grasp slippage', count: 1804, pct: 14.6, tier: 'top4',
      key: 'contact_instability', platform: 'RoboLab', policy: 'Cosmos3-Edge',
      failure: 'The bottle slips out of the gripper on the way to the bin.',
      recovery: 'The gripper picks up the fallen bottle and puts it in the bin.'
    },
    {
      id: 'mistimed_gripper', label: 'Mistimed gripper', count: 934, pct: 7.6, tier: 'top4',
      key: 'gripper_control', platform: 'ManiSkill', policy: 'RDT',
      failure: 'The gripper opens before the red cube is over the green one.',
      recovery: 'The gripper releases the red cube on top of the green one.'
    },
    {
      id: 'insufficient_motion', label: 'Insufficient motion', count: 817, pct: 6.6, tier: 'longtail',
      key: 'grasp_miss', platform: 'ManiSkill', policy: 'LingBot-VA',
      failure: 'The push leaves the blue cube short of the target.',
      recovery: 'A longer push brings the cube to the outer ring.'
    },
    {
      id: 'wrong_target', label: 'Wrong target', count: 511, pct: 4.1, tier: 'longtail',
      key: 'target_selection', platform: 'RoboLab', policy: 'Cosmos3-Edge',
      failure: 'The gripper reaches for the hammer instead of the black clamp.',
      recovery: 'The gripper picks up the black clamp and puts it in the bin.'
    },
    {
      id: 'path_collision', label: 'Path collision', count: 506, pct: 4.1, tier: 'longtail',
      key: 'motion_path', platform: 'RoboTwin', policy: 'FastWAM',
      failure: 'The gripper knocks the green cube off the stack as it moves away.',
      recovery: 'The gripper clears the stack before reaching for the blue cube.'
    },
    {
      id: 'orientation_error', label: 'Orientation error', count: 386, pct: 3.1, tier: 'longtail',
      key: 'orientation', platform: 'RoboTwin', policy: 'FastWAM',
      failure: 'The shoe lands on the mat with its toe pointing right.',
      recovery: 'The gripper turns the shoe so the toe points left.'
    },
    {
      id: 'excessive_motion', label: 'Excessive motion', count: 99, pct: 0.8, tier: 'longtail',
      key: 'overshoot', platform: 'ManiSkill', policy: 'π0.5',
      failure: 'The blue tool pushes the red cube past the target.',
      recovery: 'The tool nudges the red cube back onto the target.'
    },
    {
      id: 'bimanual_coordination', label: 'Bimanual coordination', count: 78, pct: 0.6, tier: 'longtail',
      key: 'bimanual_coordination', platform: 'RoboTwin', policy: 'FastWAM',
      failure: 'The block falls between the grippers during the handoff.',
      recovery: 'The second gripper secures the block and carries it to the blue pad.'
    },
    {
      id: 'subtask_misordering', label: 'Subtask misordering', count: 45, pct: 0.4, tier: 'longtail',
      key: 'task_sequence', platform: 'RoboLab', policy: 'π0.5',
      failure: 'The cube goes into the bowl before the banana.',
      recovery: 'The gripper sets the cube aside and puts the banana in first.'
    }
  ];

  const PLATFORMS = [
    { id: 'robotwin', name: 'RoboTwin', tasks: 19, arm: 'S+B', hasVariants: true },
    { id: 'maniskill', name: 'ManiSkill', tasks: 9, arm: 'S', hasVariants: true },
    { id: 'robolab', name: 'RoboLab', tasks: 5, arm: 'S', hasVariants: true },
    { id: 'robodojo', name: 'RoboDojo', tasks: 5, arm: 'B', hasVariants: false }
  ];

  const AUGMENTATIONS = [
    { id: 'original', label: 'Original', count: 3368, pct: 27.2, scope: 'All 4 simulators' },
    { id: 'background', label: 'Background', count: 6000, pct: 48.5, scope: 'First 3 simulators (RoboTwin, ManiSkill, RoboLab)' },
    { id: 'embodiment', label: 'Embodiment', count: 1000, pct: 8.1, scope: 'First 3 simulators' },
    { id: 'combined', label: 'Combined', count: 2000, pct: 16.2, scope: 'First 3 simulators' }
  ];

  const RFM_FAMILIES = [
    { id: 'vla', label: 'VLA', fullLabel: 'Vision-Language-Action', count: 6207, pct: 50.2, colorVar: '--fam-vla' },
    { id: 'wam', label: 'WAM', fullLabel: 'World-Action Models', count: 3334, pct: 27.0, colorVar: '--fam-wam' },
    { id: 'rdt', label: 'RDT', fullLabel: 'Robotics Diffusion Transformers', count: 2827, pct: 22.9, colorVar: '--fam-rdt' }
  ];

  const CORPUS_META = {
    totalRecords: 12368,
    totalTasks: 38,
    totalSimulators: 4,
    totalSourcePolicies: 9,
    armCoverage: 'S+B',
    top4Count: 9926,
    top4Pct: 80.3,
    longTailCount: 2442,
    longTailPct: 19.7
  };

  const QNA_OFFSET = {
    sft: {
      label: 'Recovery-SFT',
      trialsPerOffset: 300,
      completionsAtNeg2: 31,
      completionsAtOnset: 37,
      points: [
        { offset: -2, sr: 13.3 },
        { offset: -1, sr: 14.0 },
        { offset: 0, sr: 16.0 },
        { offset: 1, sr: 15.7 },
        { offset: 2, sr: 15.0 }
      ]
    },
    astra: {
      label: 'Astra',
      trialsPerOffset: 150,
      points: [
        { offset: -1, sr: 12.7 },
        { offset: -0.5, sr: 11.3 },
        { offset: 0, sr: 13.3 },
        { offset: 0.5, sr: 12.0 },
        { offset: 1, sr: 10.7 }
      ]
    },
    chunkTruncation: {
      matchedAlarms: 40,
      env: 'RoboTwin',
      detector: 'BGR',
      separateRecovererRescued: 4,
      truncationRescued: 2,
      summary: 'Across 40 matched BGR alarms in RoboTwin, 2 of 4 failures rescued by a separate recoverer also succeed simply by truncating the current action chunk and re-querying the source policy.'
    }
  };

  const HANDOFF_FUNNEL = {
    totalCases: 750,
    repaired: 248,
    repairedPct: 33.1,
    unrepaired: 502,
    unrepairedPct: 66.9,
    finishAtHandoff: 55,
    finishAtHandoffPctOfTotal: 7.3,
    finishAtHandoffPctOfRepaired: 22.2,
    handedBack: 193,
    handedBackPctOfTotal: 25.7,
    sourceCompletes: 73,
    sourceCompletesPctOfTotal: 9.7,
    sourceCompletesPctOfHandedBack: 37.8,
    postHandoffFail: 120,
    postHandoffFailPctOfTotal: 16.0,
    postHandoffFailPctOfHandedBack: 62.2,
    totalCompletions: 128,
    totalCompletionsPctOfTotal: 17.1,
    totalCompletionsPctOfRepaired: 51.6
  };

  const REAL_ROBOT_TASKS = {
    meta: {
      trialsPerMethod: 15,
      sourcePolicy: 'π₀.₅',
      monitoringRho: 0.755,
      monitoringMonitors: 12,
      monitoringRollouts: 100,
      capabilityRho: 0.775,
      singleMean: { source: 28.3, astra: 60.0 },
      dualMean: { source: 16.7, astra: 26.7 }
    },
    singleArm: [
      { id: 'pour_juice', task: 'Pour juice', source: 33.3, sourceRatio: '5/15', astra: 60.0, astraRatio: '9/15', capability: 'Reorientation / Precise', video: null },
      { id: 'press_button', task: 'Press button', source: 66.7, sourceRatio: '10/15', astra: 73.3, astraRatio: '11/15', capability: 'Precise manipulation', video: 'static/videos/recovery/ax1_real_corr.mp4?v=1' },
      { id: 'stack_cups', task: 'Stack cups', source: 13.3, sourceRatio: '2/15', astra: 66.7, astraRatio: '10/15', capability: 'Displaced-object handling', video: 'static/videos/recovery/ax3_real_corr.mp4?v=1' },
      { id: 'move_puff_plate', task: 'Move puff plate', source: 0.0, sourceRatio: '0/15', astra: 40.0, astraRatio: '6/15', capability: 'High-level reasoning', video: 'static/videos/recovery/ax4_real_corr.mp4?v=1' }
    ],
    dualArm: [
      { id: 'bottle_handoff', task: 'Bottle handoff', source: 33.3, sourceRatio: '5/15', astra: 0.0, astraRatio: '0/15', capability: 'Bimanual coordination', video: 'static/videos/real-robot/dual-bottle-box.mp4?v=2' },
      { id: 'arrange_flowers', task: 'Arrange flowers', source: 33.3, sourceRatio: '5/15', astra: 20.0, astraRatio: '3/15', capability: 'Bimanual coordination', video: 'static/videos/real-robot/dual-flower-arrangement.mp4?v=2' },
      { id: 'lift_pot', task: 'Lift pot', source: 0.0, sourceRatio: '0/15', astra: 86.7, astraRatio: '13/15', capability: 'Bimanual coordination', video: 'static/videos/real-robot/dual-lift-pot.mp4?v=2' },
      { id: 'bag_tennis_ball', task: 'Bag tennis ball', source: 0.0, sourceRatio: '0/15', astra: 0.0, astraRatio: '0/15', capability: 'Timely intervention', video: 'static/videos/real-robot/dual-tennis-bag.mp4?v=2' }
    ]
  };

  function stageRecoveryGainPp(task) {
    const [sourceSuccesses, sourceTrials] = task.sourceRatio.split('/').map(Number);
    const [astraSuccesses, astraTrials] = task.astraRatio.split('/').map(Number);
    return 100 * (astraSuccesses / astraTrials - sourceSuccesses / sourceTrials);
  }

  function deepFreeze(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    Object.freeze(obj);
    Object.keys(obj).forEach(key => deepFreeze(obj[key]));
    return obj;
  }

  window.REGAIN_DATA = deepFreeze({
    stageRecoveryGainPp,
    TRACK1_META,
    TRACK1_MONITORS,
    TRACK2_CAPABILITIES,
    TRACK2_METHODS,
    TRACK3_RESCUE,
    FAILURE_TAXONOMY,
    PLATFORMS,
    AUGMENTATIONS,
    RFM_FAMILIES,
    CORPUS_META,
    QNA_OFFSET,
    HANDOFF_FUNNEL,
    REAL_ROBOT_TASKS
  });
})();
