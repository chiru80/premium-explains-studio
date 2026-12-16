/**
 * PREMIUM EXPLAINS — Smart Visual Template Selector (Isomorphic Browser + Node ESM)
 * Recommends visual template, documentary role preset, camera, lighting, transition,
 * and supporting infographic overlay based strictly on what the scene actually explains
 * (narration semantics, physical subject, action, environment, educational purpose, tone).
 */

export const SCENE_ROLE_PRESETS = {
  opening_hook: {
    preferredLighting: 'studio_product',
    camera: { preset: 'dolly_in', fovFrom: 42, fovTo: 36, driftAmp: 0.015 },
    transition: { mode: 'obsidian', duration: 0.24 },
    typeBudget: 'One crisp corner pill + dynamic caption hook; unobstructed physical mystery subject.',
  },
  main_documentary_scene: {
    preferredLighting: 'golden_industrial_daylight',
    camera: { preset: 'wide_establishing', fovFrom: 38, fovTo: 34, driftAmp: 0.02 },
    transition: { mode: 'shutter', duration: 0.28 },
    typeBudget: 'Small location stamp pill top-left; zero center dashboard clutter.',
  },
  '3d_object_explanation': {
    preferredLighting: 'studio_softbox_engineering',
    camera: { preset: 'product_orbit', fovFrom: 34, fovTo: 30, driftAmp: 0.012 },
    transition: { mode: 'flash', duration: 0.22 },
    typeBudget: 'Short object title + single key technical value cleanly clear of caption band.',
  },
  technical_cutaway: {
    preferredLighting: 'studio_softbox_engineering',
    camera: { preset: 'macro_telephoto', fovFrom: 28, fovTo: 24, driftAmp: 0.008 },
    transition: { mode: 'shutter', duration: 0.26 },
    typeBudget: 'Minimal projected callouts or tabular numeric pill; highlight internal physical motion.',
  },
  geographic_visualization: {
    preferredLighting: 'cool_datacenter',
    camera: { preset: 'aerial_tracking', fovFrom: 40, fovTo: 35, driftAmp: 0.015 },
    transition: { mode: 'iris', duration: 0.28 },
    typeBudget: 'Accurate geographic silhouette + minimal hub labels + smooth conduit energy flow.',
  },
  data_visualization: {
    preferredLighting: 'studio_product',
    camera: { preset: 'locked_editorial', fovFrom: 35, fovTo: 35, driftAmp: 0.004 },
    transition: { mode: 'shutter', duration: 0.24 },
    typeBudget: 'Tabular numeric hierarchy (1-4 key callouts) using InfographicSystem.',
  },
  comparison_scene: {
    preferredLighting: 'studio_softbox_engineering',
    camera: { preset: 'split_pan', fovFrom: 39, fovTo: 37, driftAmp: 0.01 },
    transition: { mode: 'flash', duration: 0.22 },
    typeBudget: 'Symmetric two-column contrast or animated comparison wipe line.',
  },
  dramatic_transition: {
    preferredLighting: 'warm_shop',
    camera: { preset: 'punch_in', fovFrom: 40, fovTo: 34, driftAmp: 0.025 },
    transition: { mode: 'flash', duration: 0.20 },
    typeBudget: 'Amber/crimson risk highlight + masked privacy tags (zero real PII).',
  },
  conclusion: {
    preferredLighting: 'golden_industrial_daylight',
    camera: { preset: 'slow_pullback', fovFrom: 36, fovTo: 42, driftAmp: 0.015 },
    transition: { mode: 'obsidian', duration: 0.30 },
    typeBudget: 'Focused Telugu takeaway or YES/NO poll cleanly centered above caption band.',
  },
  brand_outro: {
    preferredLighting: 'studio_softbox_engineering',
    camera: { preset: 'locked_editorial', fovFrom: 40, fovTo: 40, driftAmp: 0 },
    transition: { mode: 'obsidian', duration: 0.35 },
    typeBudget: 'Circular PE emblem, gold hairline, PREMIUM EXPLAINS, UNDERSTAND BEYOND HEADLINES.',
  },
};

const DOMAIN_CATALOG = [
  {
    id: 'engineering-cutaway',
    label: 'Machined 3D Engineering Cutaway',
    when: ['turbine', 'generator', 'transformer', 'engine', 'winding', 'voltage', 'circuit', 'motor', 'machinery', 'టర్బైన్', 'జనరేటర్', 'ట్రాన్స్', 'వోల్టేజ్'],
    environment: 'Studio softbox bay or industrial cutaway bay',
    technique: 'Three.js bevel/helical geometry + telephoto 24°-28° macro framing',
    lighting: 'studio_softbox_engineering',
    camera: 'macro_telephoto',
    transition: 'shutter',
    infographic: 'callout_metric_pill',
    assets: ['machined-geometry.js', 'electron-flow.js', 'cinema-shaders.js'],
  },
  {
    id: 'isometric-infrastructure',
    label: 'Isometric & Grid Infrastructure',
    when: ['station', 'substation', 'pylon', 'tower', 'railway', 'track', 'signal', 'factory', 'plant', 'grid', 'విద్యుత్ కేంద్ర', 'సబ్‌స్టేషన్', 'టవర్', 'రైల్వే'],
    environment: 'Continuous sunlit coastal/regional terrain + InstancedMesh structures',
    technique: 'Architectural 3D corridor + spline camera tracking + ElectronStreamTube flows',
    lighting: 'golden_industrial_daylight',
    camera: 'aerial_tracking',
    transition: 'shutter',
    infographic: 'minimal_corner_pill',
    assets: ['coastal-terrain-builder.js', 'power-grid-v3.js', 'continuous-rig.js'],
  },
  {
    id: 'technology',
    label: 'Computer / AI Agent Workstation & Optical Silicon Core',
    when: ['ai', 'agent', 'computer', 'browser', 'mouse', 'click', 'screen', 'chip', 'processor', 'silicon', 'neural', 'server', 'data', 'code', 'ఏఐ', 'కంప్యూటర్', 'స్క్రీన్', 'చిప్'],
    environment: 'Walnut executive studio workstation or titanium compute core bay',
    technique: 'Three.js desk + deterministic 2K CanvasTexture UI + off-axis neural/processor core',
    lighting: 'studio_product',
    camera: 'product_orbit',
    transition: 'flash',
    infographic: 'comparison_or_pipeline_card',
    assets: ['tech-neural-v3.js', 'classic_laptop GLTF', 'infographic-system.js'],
  },
  {
    id: 'map-network-documentary',
    label: 'Geographic Network & Route Documentary',
    when: ['india', 'country', 'city', 'state', 'region', 'network', 'route', 'national', 'globe', 'corridor', 'map', 'దేశ', 'నగర', 'రాష్ట్ర', 'గ్రిడ్', 'మ్యాప్', 'రూట్'],
    environment: 'Elevated geographic contour plate + illuminated regional nodes',
    technique: 'Accurate border silhouette + helical conduit routes + smooth flyover camera',
    lighting: 'cool_datacenter',
    camera: 'aerial_tracking',
    transition: 'iris',
    infographic: 'node_label_tags',
    assets: ['india-map-data.js', 'electron-flow.js', 'cinema-shaders.js'],
  },
  {
    id: 'finance',
    label: 'Fintech, Banking & Cash-Flow Architecture',
    when: ['upi', 'bank', 'payment', 'rupee', 'settlement', 'rbi', 'npci', 'account', 'balance', 'money', 'debit', 'credit', 'డబ్బు', 'బ్యాంక్', 'చెల్లింపు', 'ఖాతా'],
    environment: 'Retail merchant counter, bank vault branch, or RBI clearing hall',
    technique: 'Physical 3D shop/bank bays + verified tabular ledger + cashflow conduits',
    lighting: 'warm_shop',
    camera: 'dolly_in',
    transition: 'shutter',
    infographic: 'ledger_balance_card',
    assets: ['shop-env-v2.js', 'bank-env-v2.js', 'rbi-env-v2.js', 'infographic-system.js'],
  },
  {
    id: 'kinetic-data-editorial',
    label: 'Editorial Infographic, Chart Race & Split Comparison',
    when: ['compare', 'comparison', 'versus', 'vs', 'chart', 'stat', 'percent', 'growth', 'timeline', 'history', 'poll', 'yes', 'no', 'తేడా', 'శాతం', 'పోల్', 'కామెంట్'],
    environment: 'Clean Obsidian/Navy editorial studio or seamless studio cove',
    technique: 'Deterministic Canvas2D chart race / growth curve / split comparison slider',
    lighting: 'studio_product',
    camera: 'locked_editorial',
    transition: 'flash',
    infographic: 'ranked_bar_race_or_split',
    assets: ['infographic-system.js', 'cinema-shaders.js'],
  },
];

const ROLE_OVERRIDES = {
  hook: 'opening_hook',
  establishing: 'main_documentary_scene',
  object: '3d_object_explanation',
  cutaway: 'technical_cutaway',
  map: 'geographic_visualization',
  data: 'data_visualization',
  comparison: 'comparison_scene',
  risk: 'dramatic_transition',
  warning: 'dramatic_transition',
  conclusion: 'conclusion',
  poll: 'conclusion',
  outro: 'brand_outro',
};

export function selectVisualTemplate(sceneInput = {}) {
  const {
    sceneId = '01',
    narration = '',
    subject = '',
    action = '',
    environment = '',
    educationalPurpose = '',
    emotionalTone = 'informative',
    durationSec = 6.0,
    onScreenText = '',
    roleHint = '',
  } = sceneInput;

  const corpus = `${narration} ${subject} ${action} ${environment} ${educationalPurpose} ${onScreenText}`.toLowerCase();

  let bestDomain = DOMAIN_CATALOG[0];
  let bestScore = -1;
  for (const cand of DOMAIN_CATALOG) {
    let score = 0;
    for (const kw of cand.when) {
      if (corpus.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestDomain = cand;
    }
  }

  let roleKey = ROLE_OVERRIDES[(roleHint || '').toLowerCase()] || null;
  if (!roleKey) {
    const toneLow = `${emotionalTone} ${educationalPurpose} ${narration}`.toLowerCase();
    if (toneLow.includes('outro') || toneLow.includes('brand') || toneLow.includes('follow') || toneLow.includes('ఫాలో')) {
      roleKey = 'brand_outro';
    } else if (toneLow.includes('risk') || toneLow.includes('danger') || toneLow.includes('warning') || toneLow.includes('ప్రమాదం') || toneLow.includes('తాకకండి')) {
      roleKey = 'dramatic_transition';
    } else if (toneLow.includes('compare') || toneLow.includes('versus') || toneLow.includes('vs') || toneLow.includes('బదులుగా')) {
      roleKey = 'comparison_scene';
    } else if (toneLow.includes('stat') || toneLow.includes('percent') || toneLow.includes('chart') || toneLow.includes('230') || toneLow.includes('growth')) {
      roleKey = 'data_visualization';
    } else if (toneLow.includes('poll') || toneLow.includes('comment') || toneLow.includes('కామెంట్') || toneLow.includes('conclusion')) {
      roleKey = 'conclusion';
    } else if (bestDomain.id === 'map-network-documentary') {
      roleKey = 'geographic_visualization';
    } else if (bestDomain.id === 'engineering-cutaway') {
      roleKey = 'technical_cutaway';
    } else if (sceneId === '01' || toneLow.includes('hook') || toneLow.includes('ఎలా ఉంటుంది')) {
      roleKey = 'opening_hook';
    } else {
      roleKey = 'main_documentary_scene';
    }
  }

  const presetCfg = SCENE_ROLE_PRESETS[roleKey] || {};

  return {
    sceneId,
    recommendedTemplate: bestDomain.id,
    templateLabel: bestDomain.label,
    rolePreset: roleKey,
    matchScore: bestScore,
    visualPlan: {
      subject: subject || bestDomain.label,
      action: action || 'Visualize spoken clause state deterministically',
      environment: environment || bestDomain.environment,
      technique: bestDomain.technique,
      lightingPreset: presetCfg.preferredLighting || bestDomain.lighting,
      cameraPreset: presetCfg.camera || { preset: bestDomain.camera, fovFrom: 38, fovTo: 34 },
      transitionPreset: presetCfg.transition || { mode: bestDomain.transition, duration: 0.26 },
      supportingInfographic: bestDomain.infographic,
      recommendedAssets: bestDomain.assets,
      onScreenTextBudget: presetCfg.typeBudget || '1 concise phrase cleanly clear of caption band',
      durationSec,
    },
    validationRule: 'Visual action MUST explain narrationText verbatim; never substitute decorative orbs or dashboard boxes.',
  };
}

export function selectStoryboardTemplates(scenes = []) {
  return scenes.map((sc) => selectVisualTemplate(sc));
}
