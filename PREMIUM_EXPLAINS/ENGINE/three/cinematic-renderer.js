/**
 * PREMIUM EXPLAINS — Engine 3.0 Cinematic Three.js Core
 * Supports Dual-Aspect (1080x1920 & 1920x1080), HDRLoader IBL, Studio Softbox IBL,
 * Infinite Sky Cyclorama, ACES Filmic, Selective Bloom, and GLTF Loader.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function buildStudioSoftboxEnv(renderer, { warm = false } = {}) {
  const w = 512;
  const h = 256;
  const rgb = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      let r = 0.08 + 0.36 * v;
      let g = 0.10 + 0.40 * v;
      let b = 0.14 + 0.48 * v;

      if (v > 0.74) {
        r = warm ? 1.35 : 1.18;
        g = warm ? 1.24 : 1.22;
        b = warm ? 1.05 : 1.30;
      } else if (v < 0.28) {
        r = 0.16; g = 0.18; b = 0.22;
      }
      if (v > 0.36 && v < 0.46) {
        r = 0.02; g = 0.025; b = 0.035;
      }
      if (v > 0.34 && v < 0.84 && ((u > 0.14 && u < 0.22) || (u > 0.52 && u < 0.62) || (u > 0.80 && u < 0.86))) {
        r = warm ? 3.5 : 3.2;
        g = warm ? 3.25 : 3.3;
        b = warm ? 2.85 : 3.55;
      }
      if (v > 0.48 && v < 0.58 && u > 0.32 && u < 0.44) {
        r = 1.9; g = 1.55; b = 0.95;
      }
      rgb.set([r, g, b, 1], 4 * (x + y * w));
    }
  }
  const dataTex = new THREE.DataTexture(rgb, w, h, THREE.RGBAFormat, THREE.FloatType);
  dataTex.mapping = THREE.EquirectangularReflectionMapping;
  dataTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(dataTex);
  dataTex.dispose();
  pmrem.dispose();
  return rt.texture;
}

export function createSkyCyclorama({
  zenith = '#142238',
  horizon = '#486a92',
  ground = '#1b2029',
  sunDir = [0.6, 0.25, -0.75],
  sunGlow = '#D6B779',
} = {}) {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uZenith: { value: new THREE.Color(zenith) },
      uHorizon: { value: new THREE.Color(horizon) },
      uGround: { value: new THREE.Color(ground) },
      uSunCol: { value: new THREE.Color(sunGlow) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
    },
    vertexShader: `
      varying vec3 vRay;
      void main() {
        vec2 slope = position.xy / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
        vRay = vec3(slope, -1.0) * mat3(viewMatrix);
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunCol;
      uniform vec3 uSunDir;
      varying vec3 vRay;
      void main() {
        vec3 d = normalize(vRay);
        vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.55, max(0.0, d.y)));
        col = mix(col, uGround, smoothstep(0.0, -0.18, d.y));
        float sunAmt = pow(max(0.0, dot(d, normalize(uSunDir))), 14.0);
        float halo = pow(max(0.0, dot(d, normalize(uSunDir))), 3.5);
        col += uSunCol * (sunAmt * 0.42 + halo * 0.14);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    setColors({ zenith: z, horizon: h, ground: g, sunGlow: sg, sunDir: sdir } = {}) {
      if (z) mat.uniforms.uZenith.value.set(z);
      if (h) mat.uniforms.uHorizon.value.set(h);
      if (g) mat.uniforms.uGround.value.set(g);
      if (sg) mat.uniforms.uSunCol.value.set(sg);
      if (sdir) mat.uniforms.uSunDir.value.set(...sdir).normalize();
    },
  };
}

export function createCinematicRenderer(canvas, { width = 1080, height = 1920, bloomThreshold = 1.05, bloomStrength = 0.12 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 220);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const hdrLoader = new HDRLoader();
  const gltfLoader = new GLTFLoader();
  const texLoader = new THREE.TextureLoader();

  const envCache = new Map();
  const defaultRoomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = defaultRoomEnv;
  scene.environmentIntensity = 0.72;

  const composer = new EffectComposer(renderer);
  composer.setSize(width, height);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), bloomStrength, 0.26, bloomThreshold);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  async function loadHDRI(key, url) {
    if (envCache.has(key)) return envCache.get(key);
    const tex = await hdrLoader.loadAsync(url);
    const envRT = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    envCache.set(key, envRT);
    return envRT;
  }

  function registerStudioSoftbox(key = 'studio_softbox', opts = {}) {
    if (envCache.has(key)) return envCache.get(key);
    const tex = buildStudioSoftboxEnv(renderer, opts);
    envCache.set(key, tex);
    return tex;
  }

  function setEnvironment(key, intensity = 0.75, rotationY = 0) {
    scene.environment = envCache.get(key) || defaultRoomEnv;
    scene.environmentIntensity = intensity;
    if (scene.environmentRotation) {
      scene.environmentRotation.y = rotationY;
    }
  }

  function resize(w, h) {
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  async function loadGLTF(url, { targetHeight = null, castShadow = true, receiveShadow = true } = {}) {
    const gltf = await gltfLoader.loadAsync(url);
    const root = gltf.scene;
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
        if (obj.material && obj.material.roughness !== undefined) {
          obj.material.envMapIntensity = 0.85;
        }
      }
    });
    if (targetHeight !== null) {
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      if (size.y > 0.0001) {
        const s = targetHeight / size.y;
        root.scale.multiplyScalar(s);
        root.updateMatrixWorld(true);
        const box2 = new THREE.Box3().setFromObject(root);
        root.position.y -= box2.min.y;
      }
    }
    return root;
  }

  function renderFrame() {
    composer.render();
  }

  function dispose() {
    composer.dispose();
    pmrem.dispose();
    defaultRoomEnv.dispose();
    for (const env of envCache.values()) env.dispose();
    renderer.dispose();
  }

  return {
    THREE,
    renderer,
    scene,
    camera,
    texLoader,
    loadHDRI,
    registerStudioSoftbox,
    setEnvironment,
    resize,
    loadGLTF,
    renderFrame,
    dispose,
    bloomPass,
  };
}
