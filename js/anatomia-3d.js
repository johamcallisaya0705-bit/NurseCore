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
    color: 0x7fb0a9,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0.04,
    emissive: 0x0e7f79,
    emissiveIntensity: 0.06,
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

/* Torso con silueta anatómica (perfil en lathe).
   Hombros anchos, cintura estrecha y caderas: y = 0 (cadera) -> 1.5 (cuello). */
function buildTorso() {
  const pts = [
    [0.02, 0], [0.2, 0.02], [0.27, 0.1], [0.28, 0.22], [0.265, 0.38],
    [0.245, 0.55], [0.26, 0.72], [0.29, 0.88], [0.325, 1.02], [0.345, 1.12],
    [0.33, 1.2], [0.28, 1.26], [0.185, 1.32], [0.12, 1.4], [0.105, 1.5],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), skinMat());
  mesh.scale.set(1, 1, 0.7);
  return mesh;
}

function buildLimbs() {
  const meshes = [];

  /* Brazos: del hombro a la mano. La esfera del hombro tapa la unión. */
  const armGeo = new THREE.CapsuleGeometry(0.082, 0.62, 8, 18);
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), skinMat());
    shoulder.position.set(side * 0.3, 1.13, 0);
    meshes.push(shoulder);

    const arm = new THREE.Mesh(armGeo, skinMat());
    arm.position.set(side * 0.36, 0.86, 0);
    arm.rotation.z = side * -0.1;
    meshes.push(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), skinMat());
    hand.scale.set(1, 1.25, 1);
    hand.position.set(side * 0.39, 0.45, 0);
    meshes.push(hand);
  }

  /* Piernas y pies, con la cadera redondeada para cerrar la unión */
  const legGeo = new THREE.CapsuleGeometry(0.115, 1.0, 8, 18);
  for (const side of [-1, 1]) {
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), skinMat());
    hip.position.set(side * 0.11, 0.04, 0);
    meshes.push(hip);

    const leg = new THREE.Mesh(legGeo, skinMat());
    leg.position.set(side * 0.135, -0.62, 0);
    meshes.push(leg);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), skinMat());
    foot.scale.set(1.25, 0.48, 1.9);
    foot.position.set(side * 0.14, -1.2, 0.1);
    meshes.push(foot);
  }

  /* Cuello y cabeza (se solapan para que no quede costura) */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 20), skinMat());
  neck.position.y = 1.52;
  meshes.push(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 24), skinMat());
  head.scale.set(1, 0.95, 0.96);
  head.position.y = 1.82;
  meshes.push(head);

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

  /* Cerebro: dos hemisferios dentro de la cabeza */
  const brainHemi = new THREE.SphereGeometry(0.15, 24, 18);
  const brainL = new THREE.Mesh(brainHemi, organMat(0xd98b8b));
  brainL.position.set(0, 1.9, -0.03);
  const brainR = brainL.clone();
  brainR.position.set(0, 1.9, 0.08);
  brainR.scale.set(1, 0.96, 0.84);
  add(brainL, 'cerebro');
  add(brainR, 'cerebro');

  /* Tráquea y bronquios */
  const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.2, 14), organMat(0xc9a06a));
  trachea.position.y = 1.36;
  add(trachea, 'pulmones');
  for (const side of [-1, 1]) {
    const bronquio = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.16, 10), organMat(0xc9a06a));
    bronquio.position.set(side * 0.08, 1.24, 0);
    bronquio.rotation.z = side * 0.7;
    add(bronquio, 'pulmones');
  }

  /* Pulmones */
  for (const side of [-1, 1]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), organMat(0xd97a8b));
    lung.scale.set(1, 1.3, 0.72);
    lung.position.set(side * 0.12, 1.05, -0.02);
    add(lung, 'pulmones');
  }

  /* Corazón: forma plana de frente, delante de los pulmones.
     (Antes se acostaba en el plano horizontal y solo se veía de canto.) */
  const heartGeo = new THREE.ExtrudeGeometry(heartShape(), {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  heartGeo.center();
  const heart = new THREE.Mesh(heartGeo, organMat(0xd64550));
  heart.rotation.z = -0.35;
  heart.scale.setScalar(0.14);
  heart.position.set(0.01, 1.0, 0.16);
  add(heart, 'corazon');

  /* Hígado */
  const liver = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), organMat(0xb06a3a));
  liver.scale.set(1.15, 0.5, 0.75);
  liver.position.set(0.13, 0.72, 0.03);
  add(liver, 'higado');

  /* Estómago */
  const stomach = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), organMat(0xd9a05b));
  stomach.scale.set(0.95, 1.15, 0.7);
  stomach.position.set(-0.12, 0.66, 0.02);
  add(stomach, 'estomago');

  /* Riñones (dorsales, algo ocultos bajo el hígado y el estómago) */
  for (const side of [-1, 1]) {
    const kidney = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), organMat(0xb05a52));
    kidney.scale.set(0.85, 1.3, 0.75);
    kidney.position.set(side * 0.2, 0.62, -0.07);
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

export function createAnatomiaScene(host, { onSelect, onRotateChange, autoRotate = true } = {}) {
  if (!host) throw new Error('Host vacío para la escena 3D');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
  renderer.domElement.className = 'anat-canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 30);
  const HOME_CAM = new THREE.Vector3(1.4, 1.1, 4.6);
  const HOME_TARGET = new THREE.Vector3(0, 0.45, 0);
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
  controls.autoRotateSpeed = 0.7;

  /* El giro automático puede venir apagado por accesibilidad
     (prefers-reduced-motion); el estado se avisa a la vista. */
  let autoRotando = false;

  function setAutoRotate(v) {
    autoRotando = !!v;
    controls.autoRotate = autoRotando;
    if (typeof onRotateChange === 'function') onRotateChange(autoRotando);
  }

  setAutoRotate(autoRotate);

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
    applyEmissive(mesh, HOVER, 0.32);
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const hits = cast(e.clientX, e.clientY);
    const picked = hits.length ? hits[0].object : null;
    const key = picked && picked.userData.key;

    renderer.domElement.style.cursor = key ? 'pointer' : 'grab';

    if (picked === hovered) return;
    clearGlow();
    if (key && key !== selectedKey) glow(picked);
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    clearGlow();
    renderer.domElement.style.cursor = 'grab';
  });

  renderer.domElement.addEventListener('click', (e) => {
    const hits = cast(e.clientX, e.clientY);
    const picked = hits.length ? hits[0].object : null;
    if (!picked || !picked.userData.key) return;
    select(picked.userData.key);
    if (typeof onSelect === 'function') onSelect(picked.userData.key);
  });

  controls.addEventListener('start', () => {
    /* Al interactuar con el modelo el giro se detiene y la vista lo refleja. */
    if (autoRotando) setAutoRotate(false);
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
      applyEmissive(m, on ? SELECTED : 0x000000, on ? 0.4 : 0);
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
      setAutoRotate(v);
    },
    resetView() {
      setAutoRotate(false);
      controls.target.copy(HOME_TARGET);
      camera.position.copy(HOME_CAM);
      controls.update();
    },
    select,
  };
}