/* ============================================
   js/anatomia-3d.js
   Modelo anatómico 3D (Three.js + WebGL).
   Cuerpo humano estilizado construido con
   geometrías primitivas y órganos internos
   visibles a través de una piel translúcida.

   API:
     canUseWebGL()
     createAnatomiaScene(host, { onSelect })
       -> { dispose, setAutoRotate, resetView, select }
   ============================================ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SKIN_COLOR = 0xa8cfc8;
const SELECTED = 0xff9d1c;
const HOVER = 0xffc24d;

export function canUseWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function skinMat() {
  return new THREE.MeshStandardMaterial({
    color: SKIN_COLOR,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
    roughness: 0.6,
    metalness: 0.05,
  });
}

function organMat(hex) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.45,
    metalness: 0.08,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });
}

/* Torso con silueta anatómica (perfil en lathe). Ocupa y: 0 -> 1.5. */
function buildTorso() {
  const pts = [
    [0.3, 0], [0.32, 0.15], [0.31, 0.3], [0.27, 0.5], [0.29, 0.7],
    [0.31, 0.9], [0.27, 1.1], [0.2, 1.25], [0.13, 1.4], [0.11, 1.5],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), skinMat());
  mesh.scale.set(1, 1, 0.72);
  return mesh;
}

function buildLimbs() {
  const meshes = [];

  /* Brazos colgando a los lados del torso */
  const armGeo = new THREE.CapsuleGeometry(0.09, 0.72, 6, 16);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(armGeo, skinMat());
    arm.position.set(side * 0.4, 0.92, 0);
    arm.rotation.z = side * -0.09;
    meshes.push(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), skinMat());
    hand.scale.set(1, 1.25, 1);
    hand.position.set(side * 0.45, 0.42, 0);
    meshes.push(hand);
  }

  /* Piernas y pies */
  const legGeo = new THREE.CapsuleGeometry(0.12, 1.05, 6, 16);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, skinMat());
    leg.position.set(side * 0.14, -0.66, 0);
    meshes.push(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), skinMat());
    foot.scale.set(1.3, 0.5, 2.0);
    foot.position.set(side * 0.14, -1.34, 0.12);
    meshes.push(foot);
  }

  /* Cabeza (centro y=1.92) */
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 24), skinMat());
  head.scale.set(1, 0.92, 0.96);
  head.position.y = 1.92;
  meshes.push(head);

  /* Cuello */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 20), skinMat());
  neck.position.y = 1.52;
  meshes.push(neck);
  return meshes;
}

/* Órganos internos (grupo clicable). */
function buildOrgans() {
  const group = new THREE.Group();
  const add = (mesh, key) => {
    mesh.userData.key = key;
    group.add(mesh);
    return mesh;
  };

  /* Cerebro (dos hemisferios dentro de la cabeza) */
  const brainHemi = new THREE.SphereGeometry(0.17, 20, 16);
  const brainL = new THREE.Mesh(brainHemi, organMat(0xd98b8b));
  brainL.position.set(0, 1.95, -0.02);
  const brainR = brainL.clone();
  brainR.position.set(0, 1.95, 0.1);
  brainR.scale.set(1, 0.98, 0.85);
  add(brainL, 'cerebro');
  add(brainR, 'cerebro');

  /* Tráquea + bronquios */
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.22, 12), organMat(0xc9a06a));
  trachea.position.y = 1.18;
  add(trachea, 'pulmones');
  for (const side of [-1, 1]) {
    const bronchio = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.22, 10), organMat(0xc9a06a));
    bronchio.position.set(side * 0.12, 1.0, 0);
    bronchio.rotation.z = side * 0.85;
    add(bronchio, 'pulmones');
  }

  /* Pulmones */
  for (const side of [-1, 1]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), organMat(0xd97a8b));
    lung.scale.set(1, 1.5, 0.8);
    lung.position.set(side * 0.16, 0.62, -0.02);
    add(lung, 'pulmones');
  }

  /* Corazón (extrusión de forma de corazón, apex abajo-izquierda) */
  const heartGeo = new THREE.ExtrudeGeometry(heartShape(), {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  heartGeo.translate(0, 0, -0.025);
  const heart = new THREE.Mesh(heartGeo, organMat(0xd64550));
  heart.rotation.x = -Math.PI / 2;
  heart.rotation.z = -0.45;
  heart.scale.setScalar(0.16);
  heart.position.set(0, 0.62, 0.09);
  add(heart, 'corazon');

  /* Hígado */
  const liver = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), organMat(0xb06a3a));
  liver.scale.set(1.2, 0.55, 0.8);
  liver.position.set(0.2, 0.3, 0.05);
  add(liver, 'higado');

  /* Estómago */
  const stomach = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), organMat(0xd9a05b));
  stomach.scale.set(1, 1.3, 0.8);
  stomach.position.set(-0.2, 0.22, 0.03);
  add(stomach, 'estomago');

  /* Riñones */
  for (const side of [-1, 1]) {
    const kidney = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), organMat(0xb05a52));
    kidney.scale.set(0.9, 1.3, 0.8);
    kidney.position.set(side * 0.29, 0.38, 0.12);
    add(kidney, 'rinones');
  }

  return group;
}

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.32);
  s.bezierCurveTo(-0.72, 0.32, -0.72, 0.95, 0, 0.95);
  s.bezierCurveTo(0.72, 0.95, 0.72, 0.32, 0, 0.32);
  s.lineTo(0, -0.95);
  return s;
}

export function createAnatomiaScene(host, { onSelect } = {}) {
  if (!host) throw new Error('Host vacío para la escena 3D');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
  renderer.domElement.className = 'anatomia-3d__canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 30);
  const HOME_CAM = new THREE.Vector3(2.2, 1.5, 6.0);
  const HOME_TARGET = new THREE.Vector3(0, 0.75, 0);
  camera.position.copy(HOME_CAM);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfe9ff, 0.8);
  rim.position.set(-4, 2, -4);
  scene.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.6;
  controls.maxDistance = 12;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = 1.5;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;

  const body = new THREE.Group();
  body.add(buildTorso());
  buildLimbs().forEach((m) => body.add(m));
  scene.add(body);

  const organs = buildOrgans();
  scene.add(organs);

  /* ---------- Interacción (raycaster) ---------- */

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selectedKey = null;
  let hovered = null;

  const hitMeshes = organs.children;

  function cast(x, y) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((x - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((y - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(hitMeshes, false);
  }

  function applyEmissive(mesh, hex, intensity) {
    if (!mesh.material) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    mat.emissive.setHex(hex);
    mat.emissiveIntensity = intensity;
  }

  function clearGlow() {
    if (hovered) {
      applyEmissive(hovered, 0x000000, 0);
      hovered = null;
    }
  }

  function glow(mesh) {
    hovered = mesh;
    applyEmissive(mesh, HOVER, 0.45);
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const hits = cast(e.clientX, e.clientY);
    const picked = hits.length ? hits[0].object : null;
    if (picked && picked !== hovered && picked.userData.key && picked.userData.key !== selectedKey) {
      clearGlow();
      glow(picked);
      renderer.domElement.style.cursor = 'pointer';
    } else if (!picked) {
      clearGlow();
      renderer.domElement.style.cursor = 'grab';
    }
  });

  renderer.domElement.addEventListener('click', (e) => {
    const hits = cast(e.clientX, e.clientY);
    const picked = hits.length ? hits[0].object : null;
    if (!picked || !picked.userData.key) return;
    select(picked.userData.key);
    if (typeof onSelect === 'function') onSelect(picked.userData.key);
  });

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    renderer.domElement.style.cursor = 'grabbing';
  });
  controls.addEventListener('end', () => {
    renderer.domElement.style.cursor = 'grab';
  });

  function select(key) {
    clearGlow();
    selectedKey = key;
    for (const m of organs.children) {
      const on = m.userData.key === key;
      applyEmissive(m, on ? SELECTED : 0x000000, on ? 0.55 : 0);
    }
  }

  /* ---------- Loop ---------- */

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    body.rotation.y = Math.sin(t * 0.5) * 0.05;
    controls.update();
    renderer.render(scene, camera);
  });

  /* ---------- Resize ---------- */

  const hostResize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(hostResize);
  observer.observe(host);

  /* ---------- API ---------- */

  return {
    dispose() {
      observer.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
        }
      });
      renderer.domElement.remove();
      renderer.dispose();
    },
    setAutoRotate(v) {
      controls.autoRotate = !!v;
    },
    resetView() {
      controls.autoRotate = false;
      controls.target.copy(HOME_TARGET);
      camera.position.copy(HOME_CAM);
      controls.update();
    },
    select,
  };
}