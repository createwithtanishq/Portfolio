/*
  A lit stage for each case study, built by hand in three.js: velvet curtains, a spotlight with a visible beam,
  a glossy floor, and the project's pieces (counters or boxes) that tumble in the light and settle into the
  structure the project gave them as the reader scrolls. No image files, no generated art.
*/
import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildStage, BOX, CHIP } from './stageLayouts.js';

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Environment() {
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.32; // reflections for the gloss, without lifting the dark stage
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
      room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    };
  }, [get]);
  return null;
}

function Curtain({ width, height, folds, color, sheen, ...props }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, Math.round(width * 48), 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setZ(i, 0.2 * Math.sin(x * folds) + 0.07 * Math.sin(x * folds * 2.6 + 1.3));
    }
    g.computeVertexNormals();
    return g;
  }, [width, height, folds]);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.88, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color(sheen) }),
    [color, sheen]
  );
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return <mesh geometry={geometry} material={material} receiveShadow {...props} />;
}

const beamVertex = /* glsl */ `
  uniform float uHeight;
  varying float vY;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vY = position.y / uHeight + 0.5;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const beamFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying float vY;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = pow(abs(dot(normalize(vNormal), normalize(vView))), 2.2);
    float fall = mix(0.12, 1.0, pow(vY, 1.4));
    gl_FragColor = vec4(uColor * facing * fall * uStrength, 1.0);
  }`;
const poolFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = pow(max(0.0, 1.0 - d), 2.2);
    gl_FragColor = vec4(uColor * glow * uStrength, 1.0);
  }`;
const poolVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function Spotlight({ color, progress, still }) {
  const H = 6.4;
  const beam = useRef();
  const pool = useRef();
  const light = useRef();
  const beamArgs = useMemo(() => [{
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: 0.5 }, uHeight: { value: H } },
    vertexShader: beamVertex, fragmentShader: beamFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }], [color]);
  const poolArgs = useMemo(() => [{
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: 0.55 } },
    vertexShader: poolVertex, fragmentShader: poolFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }], [color]);
  useFrame(() => {
    const s = smooth(0.62, 0.95, still ? 1 : progress.current); // the light swells in the last act
    if (beam.current) beam.current.uniforms.uStrength.value = 0.32 + s * 0.3;
    if (pool.current) pool.current.uniforms.uStrength.value = 0.38 + s * 0.35;
    if (light.current) light.current.intensity = 210 + s * 140;
  });
  return (
    <group>
      <spotLight
        ref={light}
        position={[0, H + 0.2, 0.6]}
        angle={0.5}
        penumbra={0.6}
        decay={2}
        distance={0}
        color={color}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
      />
      <mesh position={[0, H / 2, 0.3]}>
        <coneGeometry args={[2.7, H, 64, 1, true]} />
        <shaderMaterial ref={beam} args={beamArgs} />
      </mesh>
      <mesh position={[0, 0.012, 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 64]} />
        <shaderMaterial ref={pool} args={poolArgs} />
      </mesh>
    </group>
  );
}

function Pieces({ data, colors, token, progress, still }) {
  const mesh = useRef();
  const geometry = useMemo(
    () => (token === 'box' ? new RoundedBoxGeometry(BOX.w, BOX.h, BOX.d, 3, 0.035) : new THREE.CylinderGeometry(CHIP.r, CHIP.r, CHIP.h, 48)),
    [token]
  );
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.22, metalness: 0.06, clearcoat: 1, clearcoatRoughness: 0.06 }), []);
  const tmp = useMemo(() => ({ o: new THREE.Object3D(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), ea: new THREE.Euler(), eb: new THREE.Euler() }), []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useLayoutEffect(() => {
    const c = new THREE.Color();
    data.tokens.forEach((t, i) => mesh.current.setColorAt(i, c.set(colors[t.color % colors.length])));
    mesh.current.instanceColor.needsUpdate = true;
  }, [data, colors]);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const p = still ? 1 : progress.current;
    const time = clock.elapsedTime;
    const { o, qa, qb, ea, eb } = tmp;
    data.tokens.forEach((t, i) => {
      const from = 0.12 + t.order * 0.34;
      const k = still ? 1 : smooth(from, from + 0.2, p);
      const air = 1 - k;
      o.position.set(
        lerp(t.start[0], t.end[0], k),
        lerp(t.start[1] + Math.sin(time * 0.85 + t.phase) * 0.14 * air, t.end[1], k),
        lerp(t.start[2], t.end[2], k)
      );
      ea.set(t.rotStart[0] + time * t.spin * air, t.rotStart[1] + time * t.spin * 0.6 * air, t.rotStart[2]);
      eb.set(t.rotEnd[0], t.rotEnd[1], t.rotEnd[2]);
      o.quaternion.copy(qa.setFromEuler(ea)).slerp(qb.setFromEuler(eb), k);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geometry, material, data.tokens.length]} castShadow receiveShadow frustumCulled={false} />;
}

function Fixtures({ fixtures, palette, progress, still }) {
  const materials = useMemo(
    () => ({
      line: new THREE.MeshStandardMaterial({ color: palette.sheen, emissive: palette.sheen, emissiveIntensity: 0.6, transparent: true }),
      plate: new THREE.MeshPhysicalMaterial({ color: palette.curtain, roughness: 0.35, clearcoat: 0.6, transparent: true }),
      accent: new THREE.MeshPhysicalMaterial({ color: palette.chips[0], roughness: 0.25, clearcoat: 1, transparent: true }),
    }),
    [palette]
  );
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);
  useFrame(() => {
    const p = still ? 1 : progress.current;
    const o = smooth(0.32, 0.6, p);
    Object.values(materials).forEach((m) => { m.opacity = o; m.visible = o > 0.01; });
  });
  return fixtures.map((f, i) => (
    <mesh key={i} position={f.pos} material={materials[f.tone]} castShadow={f.tone === 'accent'} receiveShadow>
      <boxGeometry args={f.size} />
    </mesh>
  ));
}

function Camera({ progress, still, frame = 1 }) {
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, clock, size }) => {
    const p = still ? 1 : progress.current;
    const a = smooth(0, 0.55, p);
    const b = smooth(0.55, 1, p);
    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.25) * 0.12;
    // A portrait screen sees a narrow slice of the stage: widen the lens and step back so the whole set fits.
    const tall = Math.min(1, Math.max(0, (1.1 - size.width / size.height) / 0.6));
    const fov = lerp(36, 60, tall);
    if (Math.abs(camera.fov - fov) > 0.1) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const back = lerp(1, 1.45 * frame, tall); // wide sets step further back on a phone
    camera.position.set(Math.sin(p * Math.PI) * 0.7 * (1 - tall) + sway, lerp(lerp(2.4, 1.6, a), 4.3, b) * lerp(1, 1.25, tall), lerp(lerp(8.4, 6.5, a), 6.9, b) * back);
    look.set(0, lerp(lerp(2.0, 0.7, a), 0.15, b), 0);
    camera.lookAt(look);
  });
  return null;
}

export default function StageScene({ id, stage, progress, still, onReady, onLost }) {
  const data = useMemo(() => buildStage(stage, Number(id)), [stage, id]);
  const { palette } = stage;
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 36, near: 0.1, far: 60, position: [0, 2.4, 8.4] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onLost?.(); }, { once: true });
        requestAnimationFrame(() => onReady?.());
      }}
    >
      <color attach="background" args={[palette.floor]} />
      <fog attach="fog" args={[palette.floor, 10, 22]} />
      <Environment />
      <ambientLight intensity={0.05} />
      <hemisphereLight args={[palette.sheen, palette.floor, 0.18]} />
      <pointLight position={[-5, 3.2, -1.2]} intensity={14} distance={12} decay={2} color={palette.sheen} />
      <pointLight position={[5, 3.2, -1.2]} intensity={14} distance={12} decay={2} color={palette.sheen} />
      <Spotlight color={palette.spot} progress={progress} still={still} />
      <Curtain width={18} height={9} folds={3.1} color={palette.curtain} sheen={palette.sheen} position={[0, 4.3, -3.3]} />
      <Curtain width={5} height={9} folds={3.6} color={palette.curtain} sheen={palette.sheen} position={[-6.2, 4.3, -0.6]} rotation={[0, 1.15, 0]} />
      <Curtain width={5} height={9} folds={3.6} color={palette.curtain} sheen={palette.sheen} position={[6.2, 4.3, -0.6]} rotation={[0, -1.15, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 30]} />
        <meshPhysicalMaterial color={palette.floor} roughness={0.6} metalness={0} clearcoat={0.3} clearcoatRoughness={0.45} envMapIntensity={0.06} />
      </mesh>
      <Fixtures fixtures={data.fixtures} palette={palette} progress={progress} still={still} />
      <Pieces data={data} colors={palette.chips} token={stage.token} progress={progress} still={still} />
      <Camera progress={progress} still={still} frame={stage.frame} />
    </Canvas>
  );
}
