/**
 * Engine 2.5: GLSL Coaxial Electron & Energy Stream System
 * Replaces spherical wire-beads with high-detail luminous electron wave-packets,
 * helical micro-filaments, and fresnel-feathered coaxial plasma sheaths.
 */
import * as THREE from 'three';

const ELECTRON_VERT = `
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ELECTRON_FRAG = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPulseCount;
  uniform float uPhaseOffset;
  uniform float uIntensity;
  uniform float uHelixFreq;
  uniform vec3 uCoreColor;
  uniform vec3 uStreamColor;
  uniform vec3 uEdgeColor;

  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vViewDir;

  void main() {
    // End-to-end insulator taper so energy joins terminals cleanly
    float endMask = smoothstep(0.0, 0.045, vUv.x) * smoothstep(1.0, 0.955, vUv.x);

    // Cylindrical fresnel soft falloff: razor-hot core along wire, zero hard poly edge
    float facing = abs(dot(normalize(vNormalV), normalize(vViewDir)));
    float softCore = pow(facing, 1.15);
    float innerFilamentMask = pow(facing, 2.2);

    // Directional charge wave packet: crisp leading wavefront (q->1.0) + trailing ionized comet wake behind (q->0.52)
    float q1 = fract(vUv.x * uPulseCount - uTime * uSpeed + uPhaseOffset);
    float waveFront1 = smoothstep(1.0, 0.965, q1) * pow(clamp((q1 - 0.52) / 0.445, 0.0, 1.0), 2.6);

    // Secondary staggered harmonic pulse for dense continuous high-voltage flow feel
    float q2 = fract(vUv.x * (uPulseCount * 1.5) - uTime * (uSpeed * 1.18) + uPhaseOffset + 0.5);
    float waveFront2 = smoothstep(1.0, 0.97, q2) * pow(clamp((q2 - 0.60) / 0.37, 0.0, 1.0), 3.2);

    // Helical spiraling micro electron filaments hugging the metallic conductor
    float hA = sin(vUv.x * uHelixFreq - uTime * (uSpeed * 11.0) + vUv.y * 12.56637);
    float hB = sin(vUv.x * (uHelixFreq * 0.65) - uTime * (uSpeed * 7.8) - vUv.y * 6.28318);
    float microElectrons = pow(0.5 + 0.5 * hA, 5.0) * 0.72 + pow(0.5 + 0.5 * hB, 6.0) * 0.45;

    // Fine traveling sub-electron sparks along the main carrier wave
    float sparkCarrier = pow(0.5 + 0.5 * sin(vUv.x * (uHelixFreq * 2.1) - uTime * (uSpeed * 16.0) + uPhaseOffset * 6.28318), 8.0);

    float surge = waveFront1 * 1.15 + waveFront2 * 0.65;
    float baseHum = 0.14 + 0.22 * microElectrons;
    float energy = (baseHum + surge * (0.65 + 1.15 * microElectrons + 0.65 * sparkCarrier)) * endMask * uIntensity;

    vec3 col = mix(uEdgeColor, uStreamColor, clamp(surge * 0.85 + microElectrons * 0.45, 0.0, 1.0));
    col = mix(col, uCoreColor, clamp(waveFront1 * innerFilamentMask * 1.1 + sparkCarrier * waveFront1 * 0.5, 0.0, 1.0));

    float alpha = clamp(energy * softCore, 0.0, 0.96);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col * (0.9 + 0.75 * surge), alpha);
  }
`;

export function createElectronFlowMaterial({
  coreColor = 0xffffff,
  streamColor = 0x60a5fa,
  edgeColor = 0x1d4ed8,
  speed = 0.85,
  pulseCount = 2.6,
  phaseOffset = 0.0,
  intensity = 1.15,
  helixFreq = 72.0,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uPulseCount: { value: pulseCount },
      uPhaseOffset: { value: phaseOffset },
      uIntensity: { value: intensity },
      uHelixFreq: { value: helixFreq },
      uCoreColor: { value: new THREE.Color(coreColor) },
      uStreamColor: { value: new THREE.Color(streamColor) },
      uEdgeColor: { value: new THREE.Color(edgeColor) },
    },
    vertexShader: ELECTRON_VERT,
    fragmentShader: ELECTRON_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}

/**
 * Builds a coaxial luminous electron-stream sleeve directly over any THREE.Curve.
 */
export function createElectronStreamTube(
  curve,
  {
    tubularSegments = 36,
    radius = 0.055,
    radialSegments = 8,
    ...matOpts
  } = {}
) {
  const mat = createElectronFlowMaterial(matOpts);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  return {
    mesh,
    material: mat,
    setTime(t) {
      mat.uniforms.uTime.value = t;
    },
    setIntensity(val) {
      mat.uniforms.uIntensity.value = val;
    },
  };
}
