/**
 * PREMIUM EXPLAINS — Studio Cove, Contact Shadows, World-to-Screen Projection & Shader Backdrops
 * Ported cleanly from doorlessai/explainer-video (MIT: macbook-3d-showcase sweep cove,
 * physical-world.js contact shadow, llm-transformer-3d setViewOffset & point projection, shaders.js fbm).
 */

/**
 * Seamless curved studio infinity cove (eliminates horizon seams in daylight product shots).
 */
export function createStudioCove(THREE, { width = 36, flatDepth = 3.6, radius = 5.2, color = 0xeceae6 } = {}) {
  const sweep = [[18, 0], [-flatDepth, 0]];
  for (let i = 1; i <= 40; i++) {
    const a = (i * Math.PI) / 80;
    sweep.push([-flatDepth - radius * Math.sin(a), radius * (1 - Math.cos(a))]);
  }
  sweep.push([-flatDepth - radius, 18]);

  const verts = [];
  const indices = [];
  const hw = width * 0.5;
  sweep.forEach(([z, y], i) => {
    verts.push(-hw, y, z, hw, y, z);
    const j = 2 * i;
    if (i > 0) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0.02 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

/**
 * Soft radial ambient occlusion contact shadow grounding 3D machinery/devices onto studio floor.
 */
export function createContactShadow(THREE, { width = 1.4, depth = 1.1, opacity = 0.42 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#101216');
  fade.addColorStop(0.55, 'rgba(16,18,22,0.82)');
  fade.addColorStop(0.86, 'rgba(16,18,22,0.14)');
  fade.addColorStop(1, 'rgba(16,18,22,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.002;
  return mesh;
}

/**
 * Project a 3D world point to 2D DOM overlay coordinates inside 1080x1920 or 1920x1080.
 */
export function projectWorldToScreen(THREE, worldPos, camera, width, height) {
  const p = new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]).project(camera);
  return {
    x: (1 + p.x) * width * 0.5,
    y: (1 - p.y) * height * 0.5,
    visible: p.z < 1.0,
  };
}

/**
 * Deterministic Three.js ShaderMaterial atmospheric flow plane (adapted from shaders.js GLSL fbm).
 */
export function createAtmosphericShaderPlane(THREE, {
  width = 24,
  height = 16,
  colorA = 0x101216,
  colorB = 0x142238,
  accent = 0x3b82f6,
} = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(colorA) },
    uColorB: { value: new THREE.Color(colorB) },
    uAccent: { value: new THREE.Color(accent) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uAccent;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p = m * p;
          a *= 0.5;
        }
        return v;
      }
      void main() {
        float n = fbm(vUv * 3.2 + vec2(uTime * 0.08, -uTime * 0.05));
        vec3 base = mix(uColorA, uColorB, smoothstep(0.15, 0.85, vUv.y));
        float halo = smoothstep(0.45, 0.88, n) * 0.22;
        vec3 col = base + uAccent * halo;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  return {
    mesh,
    setTime(t) { uniforms.uTime.value = t; },
  };
}
