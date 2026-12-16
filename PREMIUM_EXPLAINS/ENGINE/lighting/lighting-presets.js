/**
 * Engine 3.0: HDRI IBL + Studio Softbox + 3-Point Documentary Lighting System
 * Preserves all V2 presets and adds engineering cutaway & golden industrial presets.
 */
export const LIGHTING_V2_PRESETS = {
  warm_shop: {
    hdri: 'artist_workshop',
    envInt: 0.85,
    envRotY: 0.4,
    bg: 0x241d17,
    fogColor: 0x261e18,
    fogDensity: 0.012,
    keyColor: 0xffe4c4,
    keyInt: 2.8,
    keyPos: [2.2, 4.5, 3.2],
    fillColor: 0xcbe4ff,
    fillInt: 0.9,
    rimColor: 0x93c5fd,
    rimInt: 1.1,
    rimPos: [-3.2, 3.0, -2.5],
  },
  studio_product: {
    hdri: 'blue_photo_studio',
    envInt: 0.95,
    envRotY: 0.2,
    bg: 0x131a26,
    fogColor: 0x131a26,
    fogDensity: 0.01,
    keyColor: 0xf8fafc,
    keyInt: 2.5,
    keyPos: [2.5, 3.8, 3.5],
    fillColor: 0x93c5fd,
    fillInt: 1.0,
    rimColor: 0xd6b779,
    rimInt: 1.4,
    rimPos: [-3.0, 2.5, -2.5],
  },
  studio_softbox_engineering: {
    hdri: 'studio_softbox',
    envInt: 0.95,
    envRotY: 0.0,
    bg: 0x101216,
    fogColor: 0x141e2e,
    fogDensity: 0.011,
    keyColor: 0xfffaf0,
    keyInt: 2.15,
    keyPos: [-4.0, 7.0, 8.0],
    fillColor: 0xe2e8f0,
    fillInt: 0.78,
    rimColor: 0x60a5fa,
    rimInt: 1.45,
    rimPos: [6.0, 3.0, -6.0],
  },
  cool_datacenter: {
    hdri: 'blue_photo_studio',
    envInt: 0.8,
    envRotY: 1.1,
    bg: 0x0e1624,
    fogColor: 0x0e1624,
    fogDensity: 0.014,
    keyColor: 0xe2e8f0,
    keyInt: 2.2,
    keyPos: [2.0, 5.2, 3.0],
    fillColor: 0x3b82f6,
    fillInt: 1.1,
    rimColor: 0x38bdf8,
    rimInt: 1.5,
    rimPos: [-3.5, 3.0, -4.0],
  },
  bank_vault_branch: {
    hdri: 'bank_vault',
    envInt: 0.9,
    envRotY: 0.0,
    bg: 0x18202c,
    fogColor: 0x18202c,
    fogDensity: 0.01,
    keyColor: 0xfff3e0,
    keyInt: 2.6,
    keyPos: [2.8, 4.8, 3.6],
    fillColor: 0xcbd5e1,
    fillInt: 0.95,
    rimColor: 0xd6b779,
    rimInt: 1.25,
    rimPos: [-3.2, 3.2, -3.0],
  },
  outdoor_daylight: {
    hdri: 'outdoor_daylight',
    envInt: 1.0,
    envRotY: 0.3,
    bg: 0x385270,
    fogColor: 0x526b88,
    fogDensity: 0.008,
    keyColor: 0xfff1d6,
    keyInt: 3.1,
    keyPos: [8.0, 12.0, 6.0],
    fillColor: 0xbad7ff,
    fillInt: 1.15,
    rimColor: 0xfde68a,
    rimInt: 0.95,
    rimPos: [-7.0, 5.0, -8.0],
  },
  golden_industrial_daylight: {
    hdri: 'outdoor_daylight',
    envInt: 0.92,
    envRotY: 0.25,
    bg: 0x142238,
    fogColor: 0x526b85,
    fogDensity: 0.0072,
    keyColor: 0xfff0d4,
    keyInt: 3.0,
    keyPos: [12.0, 16.0, 9.0],
    fillColor: 0xdbeafe,
    fillInt: 0.94,
    rimColor: 0xd6b779,
    rimInt: 1.05,
    rimPos: [-9.0, 6.0, -10.0],
  },
  noir_maquette: {
    hdri: 'studio_softbox',
    envInt: 0.48,
    envRotY: 0.0,
    bg: 0x101216,
    fogColor: 0x121822,
    fogDensity: 0.015,
    keyColor: 0xfff1d6,
    keyInt: 2.9,
    keyPos: [7.0, 13.0, 8.0],
    fillColor: 0x94a3b8,
    fillInt: 0.55,
    rimColor: 0x3b82f6,
    rimInt: 1.35,
    rimPos: [-10.0, 6.0, -9.0],
  },
  dark_interior: {
    hdri: 'artist_workshop',
    envInt: 0.35,
    envRotY: 0.2,
    bg: 0x11151d,
    fogColor: 0x11151d,
    fogDensity: 0.015,
    keyColor: 0x93c5fd,
    keyInt: 0.75,
    keyPos: [1.5, 3.0, 2.5],
    fillColor: 0x334155,
    fillInt: 0.55,
    rimColor: 0xd6b779,
    rimInt: 0.65,
    rimPos: [-2.2, 2.5, -2.0],
  },
  engine25_coastal_daylight: {
    hdri: 'outdoor_daylight',
    envInt: 0.96,
    envRotY: 0.28,
    bg: 0x62809e,
    fogColor: 0x708ba6,
    fogDensity: 0.0048,
    keyColor: 0xfff3de,
    keyInt: 3.15,
    keyPos: [22.0, 32.0, 18.0],
    fillColor: 0xcbe4ff,
    fillInt: 1.15,
    rimColor: 0xfde68a,
    rimInt: 0.92,
    rimPos: [-20.0, 14.0, -18.0],
  },
};

export function createLightingV2(THREE, cinematic) {
  const { scene } = cinematic;
  const hemi = new THREE.HemisphereLight(0xffe8cc, 0x26201a, 0.95);
  const key = new THREE.DirectionalLight(0xffe4c4, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -12;
  key.shadow.camera.right = 12;
  key.shadow.camera.top = 12;
  key.shadow.camera.bottom = -12;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.014;

  const rim = new THREE.DirectionalLight(0x93c5fd, 1.1);
  scene.add(hemi, key, key.target, rim);

  const bg = new THREE.Color(0x241d17);
  scene.background = bg;
  scene.fog = new THREE.FogExp2(0x261e18, 0.012);
  let lastSunOffset = [22, 32, 18];

  function apply(name, envRotOffset = 0) {
    const p = LIGHTING_V2_PRESETS[name] || LIGHTING_V2_PRESETS.warm_shop;
    cinematic.setEnvironment(p.hdri, p.envInt, p.envRotY + envRotOffset);
    bg.setHex(p.bg);
    scene.fog.color.setHex(p.fogColor);
    scene.fog.density = p.fogDensity;
    key.color.setHex(p.keyColor);
    key.intensity = p.keyInt;
    lastSunOffset = [...p.keyPos];
    key.position.set(...p.keyPos);
    key.target.position.set(0, 0, 0);
    hemi.color.setHex(p.fillColor);
    hemi.intensity = p.fillInt;
    rim.color.setHex(p.rimColor);
    rim.intensity = p.rimInt;
    rim.position.set(...p.rimPos);
  }

  /**
   * Dynamically centers the directional shadow frustum on the active camera subject
   * during continuous open-world spline flights.
   */
  function setShadowFocus(x = 0, y = 0, z = 0, halfExtent = 14) {
    key.target.position.set(x, y, z);
    key.target.updateMatrixWorld();
    key.position.set(x + lastSunOffset[0], y + lastSunOffset[1], z + lastSunOffset[2]);
    const c = key.shadow.camera;
    c.left = -halfExtent;
    c.right = halfExtent;
    c.top = halfExtent;
    c.bottom = -halfExtent;
    c.far = 140;
    c.updateProjectionMatrix();
  }

  return { apply, setShadowFocus, key, hemi, rim };
}
