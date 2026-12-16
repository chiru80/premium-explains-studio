/**
 * Engine 2.0: Real CC0 PBR Texture-Backed Materials
 */
export async function createPbrMaterials(THREE, texLoader, baseTexPath = './assets/pe/assets/textures', { industrial = false } = {}) {
  async function loadPbrSet(folder, repeat = [2, 2]) {
    const loadMap = async (file, isColor = false) => {
      const tex = await texLoader.loadAsync(`${baseTexPath}/${folder}/${file}`);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
      tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      return tex;
    };
    const [map, normalMap, roughnessMap] = await Promise.all([
      loadMap('diff.jpg', true),
      loadMap('nor.jpg', false),
      loadMap('rough.jpg', false),
    ]);
    return { map, normalMap, roughnessMap };
  }

  const [woodSet, tileSet, plasterSet, marbleSet, metalSet, concreteSet, ironSet] = await Promise.all([
    loadPbrSet('fine_grained_wood', [2, 1.5]),
    loadPbrSet('floor_tiles_06', [4, 4]),
    loadPbrSet('clay_plaster', [2.5, 1.5]),
    loadPbrSet('marble_01', [3, 3]),
    loadPbrSet('blue_metal_plate', [2, 2]),
    industrial ? loadPbrSet('concrete_floor_worn_001', [3, 3]) : Promise.resolve(null),
    industrial ? loadPbrSet('corrugated_iron_02', [4, 2]) : Promise.resolve(null),
  ]);

  return {
    walnutWood: new THREE.MeshStandardMaterial({
      ...woodSet,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.7,
    }),
    shopTile: new THREE.MeshStandardMaterial({
      ...tileSet,
      roughness: 0.52,
      metalness: 0.05,
      envMapIntensity: 0.8,
    }),
    shopPlaster: new THREE.MeshStandardMaterial({
      ...plasterSet,
      color: 0xf4ede1,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.55,
    }),
    bankMarble: new THREE.MeshStandardMaterial({
      ...marbleSet,
      roughness: 0.35,
      metalness: 0.06,
      envMapIntensity: 0.95,
    }),
    brushedDarkMetal: new THREE.MeshStandardMaterial({
      ...metalSet,
      color: 0x2a323d,
      roughness: 0.42,
      metalness: 0.82,
      envMapIntensity: 0.9,
    }),
    titaniumFrame: new THREE.MeshStandardMaterial({
      color: 0x262930,
      metalness: 0.88,
      roughness: 0.32,
      envMapIntensity: 1.0,
    }),
    champagneBrass: new THREE.MeshStandardMaterial({
      color: 0xd6b779,
      metalness: 0.88,
      roughness: 0.28,
      envMapIntensity: 1.05,
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xeef6ff,
      metalness: 0.0,
      roughness: 0.06,
      transmission: 0.82,
      transparent: true,
      opacity: 0.9,
      ior: 1.5,
      thickness: 0.04,
      envMapIntensity: 1.1,
    }),
    screenCoverGlass: new THREE.MeshPhysicalMaterial({
      color: 0x1a1f28,
      metalness: 0.0,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.06,
      envMapIntensity: 1.15,
    }),
    mattePolymer: new THREE.MeshStandardMaterial({
      color: 0x1b2029,
      metalness: 0.12,
      roughness: 0.52,
      envMapIntensity: 0.7,
    }),
    electricGlow: new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
    goldGlow: new THREE.MeshStandardMaterial({
      color: 0xf7dca1,
      emissive: 0xd6b779,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    emeraldGlow: new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: 0x22c55e,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
    successGlow: new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
    wornConcrete: new THREE.MeshStandardMaterial({
      ...(concreteSet || plasterSet),
      color: 0xc2beb6,
      roughness: 0.88,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
    corrugatedIron: new THREE.MeshStandardMaterial({
      ...(ironSet || metalSet),
      color: 0x5c6878,
      roughness: 0.48,
      metalness: 0.72,
      envMapIntensity: 0.95,
    }),
    copperWinding: new THREE.MeshStandardMaterial({
      color: 0xc87533,
      metalness: 0.92,
      roughness: 0.26,
      envMapIntensity: 1.1,
    }),
    hvCeramic: new THREE.MeshPhysicalMaterial({
      color: 0x6b2d1b,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.0,
    }),
    galvanizedSteel: new THREE.MeshStandardMaterial({
      ...(ironSet || metalSet),
      color: 0x9aa4b2,
      metalness: 0.82,
      roughness: 0.36,
      envMapIntensity: 1.0,
    }),
    transformerOilGrey: new THREE.MeshStandardMaterial({
      color: 0x3b4859,
      metalness: 0.58,
      roughness: 0.44,
      envMapIntensity: 0.85,
    }),
    dangerYellow: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.42,
      metalness: 0.12,
      envMapIntensity: 0.75,
    }),
  };
}
