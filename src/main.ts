import "./style.css";
import * as THREE from "three";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("MCRAFT app root was not found.");
}

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="/" aria-label="MCRAFT home"><span class="brand-mark">M</span><span>MCRAFT</span></a>
    <div class="topbar-center"><span class="status-dot"></span> WORLD: FIRST STEPS <span class="version">PRE-ALPHA</span></div>
    <button class="icon-button" id="reset-view" type="button" title="Reset camera">↺</button>
  </header>
  <main class="workspace">
    <aside class="sidebar">
      <p class="eyebrow">BUILD MODE</p>
      <h1>Your first world.</h1>
      <p class="muted">A tiny voxel playground. Choose a block, then click a cube to add a block on top. Right-click a cube to remove it.</p>
      <div class="section-label">BLOCK PALETTE</div>
      <div class="palette" id="palette">
        <button class="swatch selected" data-block="grass" type="button"><span class="swatch-color grass"></span><span>Grass</span><kbd>1</kbd></button>
        <button class="swatch" data-block="stone" type="button"><span class="swatch-color stone"></span><span>Stone</span><kbd>2</kbd></button>
        <button class="swatch" data-block="wood" type="button"><span class="swatch-color wood"></span><span>Wood</span><kbd>3</kbd></button>
        <button class="swatch" data-block="glass" type="button"><span class="swatch-color glass"></span><span>Glass</span><kbd>4</kbd></button>
      </div>
      <div class="section-label">CONTROLS</div>
      <div class="control-list">
        <p><kbd>Drag</kbd> Orbit camera</p>
        <p><kbd>Scroll</kbd> Zoom in / out</p>
        <p><kbd>Click</kbd> Place selected block</p>
        <p><kbd>Right-click</kbd> Remove block</p>
        <p><kbd>1–4</kbd> Select block</p>
      </div>
      <div class="coming-card">
        <span class="coming-tag">COMING NEXT</span>
        <strong>MLang editor</strong>
        <p>Write your own instructions and watch your world build itself.</p>
      </div>
    </aside>
    <section class="viewport" aria-label="3D voxel world">
      <div class="viewport-label"><span class="live-dot"></span> LIVE WORLD</div>
      <div class="world-hint" id="world-hint">Select a block and click a cube to build</div>
      <div id="scene" class="scene"></div>
      <div class="coordinates" id="coordinates">X: 0 &nbsp; Y: 0 &nbsp; Z: 0</div>
    </section>
  </main>
  <footer class="footer"><span>MCRAFT <span class="muted">/ MLANG WILL POWER THIS WORLD</span></span><span id="block-count">0 placed blocks</span></footer>
`;

const sceneHost = document.querySelector<HTMLDivElement>("#scene")!;
const blockCount = document.querySelector<HTMLSpanElement>("#block-count")!;
const hint = document.querySelector<HTMLDivElement>("#world-hint")!;
const coordinates = document.querySelector<HTMLDivElement>("#coordinates")!;

type BlockKind = "grass" | "stone" | "wood" | "glass";
type PlacedBlock = { mesh: THREE.Mesh; kind: BlockKind; x: number; y: number; z: number };

const colors: Record<BlockKind, number> = {
  grass: 0x78a95b,
  stone: 0x92999b,
  wood: 0x9a693f,
  glass: 0x82cbd0
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab7b3);
scene.fog = new THREE.Fog(0x9ab7b3, 18, 42);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
camera.position.set(9, 8, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
sceneHost.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe7f4ff, 0x68735d, 2.1));
const sun = new THREE.DirectionalLight(0xfff0d5, 2.4);
sun.position.set(7, 13, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshStandardMaterial({ color: 0x758c70, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.53;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(32, 32, 0x536b5d, 0x829585);
grid.position.y = -0.51;
scene.add(grid);

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const blocks: PlacedBlock[] = [];
const blockGroup = new THREE.Group();
scene.add(blockGroup);

function addBlock(kind: BlockKind, x: number, y: number, z: number) {
  const material = new THREE.MeshStandardMaterial({
    color: colors[kind],
    roughness: kind === "glass" ? 0.22 : 0.88,
    metalness: 0.02,
    transparent: kind === "glass",
    opacity: kind === "glass" ? 0.72 : 1
  });
  const mesh = new THREE.Mesh(cubeGeometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.block = true;
  blockGroup.add(mesh);
  blocks.push({ mesh, kind, x, y, z });
  updateCount();
}

function removeBlock(mesh: THREE.Mesh) {
  const index = blocks.findIndex((block) => block.mesh === mesh);
  if (index < 0) return;
  blockGroup.remove(mesh);
  (mesh.material as THREE.Material).dispose();
  blocks.splice(index, 1);
  updateCount();
}

function updateCount() {
  blockCount.textContent = `${blocks.length} placed blocks`;
}

for (let x = -4; x <= 4; x++) {
  for (let z = -4; z <= 4; z++) {
    addBlock("grass", x, -0.02, z);
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let selected: BlockKind = "grass";
let dragging = false;
let moved = false;
let previousX = 0;
let previousY = 0;
let theta = Math.PI / 4;
let phi = 0.92;
let radius = 16;
const target = new THREE.Vector3(0, 1.1, 0);

function updateCamera() {
  phi = Math.max(0.18, Math.min(Math.PI / 2.05, phi));
  camera.position.set(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta)
  );
  camera.lookAt(target);
}

function resize() {
  const width = sceneHost.clientWidth;
  const height = sceneHost.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
new ResizeObserver(resize).observe(sceneHost);
resize();
updateCamera();

function pointerPosition(event: PointerEvent | MouseEvent) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  dragging = true;
  moved = false;
  previousX = event.clientX;
  previousY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", (event) => {
  pointerPosition(event);
  const hit = raycaster.intersectObjects(blockGroup.children, false)[0];
  if (hit) {
    const p = hit.object.position;
    coordinates.textContent = `X: ${p.x}  Y: ${p.y}  Z: ${p.z}`;
  }
  if (!dragging) return;
  const dx = event.clientX - previousX;
  const dy = event.clientY - previousY;
  if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
  theta -= dx * 0.008;
  phi -= dy * 0.008;
  previousX = event.clientX;
  previousY = event.clientY;
  updateCamera();
});

renderer.domElement.addEventListener("pointerup", (event) => {
  if (!dragging) return;
  dragging = false;
  if (!moved) {
    pointerPosition(event);
    const hit = raycaster.intersectObjects(blockGroup.children, false)[0];
    if (hit) {
      const normal = hit.face?.normal.clone();
      if (normal) {
        normal.transformDirection(hit.object.matrixWorld);
        const p = hit.object.position.clone().add(normal);
        const occupied = blocks.some((b) => b.x === p.x && b.y === p.y && b.z === p.z);
        if (!occupied) {
          addBlock(selected, Math.round(p.x), Math.round(p.y), Math.round(p.z));
          hint.textContent = `Placed ${selected} block`;
        }
      }
    }
  }
});

renderer.domElement.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  pointerPosition(event);
  const hit = raycaster.intersectObjects(blockGroup.children, false)[0];
  if (hit) {
    removeBlock(hit.object as THREE.Mesh);
    hint.textContent = "Block removed";
  }
});

renderer.domElement.addEventListener("wheel", (event) => {
  radius = Math.max(6, Math.min(30, radius + event.deltaY * 0.012));
  updateCamera();
}, { passive: true });

function selectBlock(kind: BlockKind) {
  selected = kind;
  document.querySelectorAll<HTMLButtonElement>(".swatch").forEach((button) => {
    button.classList.toggle("selected", button.dataset.block === kind);
  });
  hint.textContent = `Selected ${kind} — click a cube to place it`;
}

document.querySelectorAll<HTMLButtonElement>(".swatch").forEach((button) => {
  button.addEventListener("click", () => selectBlock(button.dataset.block as BlockKind));
});

window.addEventListener("keydown", (event) => {
  const kinds: BlockKind[] = ["grass", "stone", "wood", "glass"];
  const index = Number(event.key) - 1;
  if (index >= 0 && index < kinds.length) selectBlock(kinds[index]);
});

document.querySelector<HTMLButtonElement>("#reset-view")!.addEventListener("click", () => {
  theta = Math.PI / 4;
  phi = 0.92;
  radius = 16;
  target.set(0, 1.1, 0);
  updateCamera();
});

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
