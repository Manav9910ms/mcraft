import "./style.css";
import * as THREE from "three";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("MCRAFT app root was not found.");

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="/" aria-label="MCRAFT home"><span class="brand-mark">M</span><span>MCRAFT</span></a>
    <div class="topbar-center"><span class="status-dot"></span> CREATIVE WORLD <span class="version">ALPHA 0.1</span></div>
    <button class="icon-button" id="reset-view" type="button" title="Reset position">↺</button>
  </header>
  <main class="workspace">
    <aside class="sidebar">
      <p class="eyebrow">MCRAFT / CREATIVE</p>
      <h1>Build beyond limits.</h1>
      <p class="muted">A coding-powered voxel sandbox. Walk around, build normally, or place a whole line of blocks at once.</p>
      <div class="section-label">BLOCK PALETTE</div>
      <div class="palette" id="palette">
        <button class="swatch selected" data-block="grass" type="button"><span class="swatch-color grass"></span><span>Grass</span><kbd>1</kbd></button>
        <button class="swatch" data-block="stone" type="button"><span class="swatch-color stone"></span><span>Stone</span><kbd>2</kbd></button>
        <button class="swatch" data-block="wood" type="button"><span class="swatch-color wood"></span><span>Wood</span><kbd>3</kbd></button>
        <button class="swatch" data-block="glass" type="button"><span class="swatch-color glass"></span><span>Glass</span><kbd>4</kbd></button>
      </div>
      <div class="section-label">X-PLACE</div>
      <div class="bulk-panel">
        <label for="quantity">Block quantity</label>
        <input id="quantity" type="number" min="1" max="64" value="10" />
        <label for="axis">Build direction</label>
        <select id="axis"><option value="x">X axis →</option><option value="z">Z axis →</option><option value="y">Y axis ↑</option></select>
        <p class="microcopy">Aim at a block, then click. MCRAFT places the selected number of blocks in a line.</p>
      </div>
      <div class="section-label">MLANG CONSOLE</div>
      <div class="code-panel">
        <div class="code-title"><span class="live-dot"></span> MLANG / COMMANDS</div>
        <textarea id="mlang-code" spellcheck="false" aria-label="MLang code">BLOCK stone
BUILD 5</textarea>
        <button class="run-button" id="run-code" type="button">▶ Run MLang</button>
        <p id="code-output" class="code-output">Ready. Try BLOCK wood then BUILD 8.</p>
      </div>
      <div class="section-label">CONTROLS</div>
      <div class="control-list">
        <p><kbd>W A S D</kbd> Move</p><p><kbd>Mouse</kbd> Look around</p>
        <p><kbd>Space</kbd> Jump</p><p><kbd>Left click</kbd> Place / X-Place</p>
        <p><kbd>Right click</kbd> Remove</p><p><kbd>1–4</kbd> Select block</p>
        <p><kbd>Esc</kbd> Release mouse</p>
      </div>
    </aside>
    <section class="viewport" aria-label="3D voxel world">
      <div class="viewport-label"><span class="live-dot"></span> LIVE WORLD <span class="divider-dot">/</span> <span id="lock-status">CLICK TO ENTER</span></div>
      <div class="crosshair" aria-hidden="true"></div>
      <div class="world-hint" id="world-hint">Click the world to enter, then aim and build</div>
      <div id="scene" class="scene"></div>
      <div class="coordinates" id="coordinates">X: 0 &nbsp; Y: 0 &nbsp; Z: 0</div>
    </section>
  </main>
  <footer class="footer"><span>MCRAFT <span class="muted">/ MCRAFT = MINECRAFT × CODING</span></span><span id="block-count">0 placed blocks</span></footer>
`;

const sceneHost = document.querySelector<HTMLDivElement>("#scene")!;
const blockCount = document.querySelector<HTMLSpanElement>("#block-count")!;
const hint = document.querySelector<HTMLDivElement>("#world-hint")!;
const coordinates = document.querySelector<HTMLDivElement>("#coordinates")!;
const lockStatus = document.querySelector<HTMLSpanElement>("#lock-status")!;
const output = document.querySelector<HTMLParagraphElement>("#code-output")!;
const quantityInput = document.querySelector<HTMLInputElement>("#quantity")!;
const axisInput = document.querySelector<HTMLSelectElement>("#axis")!;

type BlockKind = "grass" | "stone" | "wood" | "glass";
type Axis = "x" | "y" | "z";
type PlacedBlock = { mesh: THREE.Mesh; kind: BlockKind; x: number; y: number; z: number };
const colors: Record<BlockKind, number> = { grass: 0x78a95b, stone: 0x92999b, wood: 0x9a693f, glass: 0x82cbd0 };

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab7b3);
scene.fog = new THREE.Fog(0x9ab7b3, 24, 58);
const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
sceneHost.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe7f4ff, 0x68735d, 2));
const sun = new THREE.DirectionalLight(0xfff0d5, 2.2);
sun.position.set(8, 16, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ color: 0x758c70, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.53;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(40, 40, 0x536b5d, 0x829585);
grid.position.y = -0.51;
scene.add(grid);

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const blocks: PlacedBlock[] = [];
const blockGroup = new THREE.Group();
scene.add(blockGroup);
let selected: BlockKind = "grass";

function occupied(x: number, y: number, z: number) {
  return blocks.some((b) => b.x === x && b.y === y && b.z === z);
}
function updateCount() { blockCount.textContent = `${blocks.length} world blocks`; }
function addBlock(kind: BlockKind, x: number, y: number, z: number) {
  if (occupied(x, y, z) || blocks.length >= 12000) return false;
  const material = new THREE.MeshStandardMaterial({
    color: colors[kind], roughness: kind === "glass" ? 0.22 : 0.88,
    metalness: 0.02, transparent: kind === "glass", opacity: kind === "glass" ? 0.72 : 1
  });
  const mesh = new THREE.Mesh(cubeGeometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.block = true;
  blockGroup.add(mesh); blocks.push({ mesh, kind, x, y, z }); updateCount();
  return true;
}
function removeBlock(mesh: THREE.Mesh) {
  const index = blocks.findIndex((b) => b.mesh === mesh);
  if (index < 0) return;
  blockGroup.remove(mesh); (mesh.material as THREE.Material).dispose(); blocks.splice(index, 1); updateCount();
}
for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) addBlock("grass", x, -0.02, z);

// First-person controller: pointer-lock mouse look, WASD movement and jumping.
const player = new THREE.Vector3(0, 2.15, 8);
let yaw = 0;
let pitch = -0.12;
let verticalVelocity = 0;
let grounded = true;
const keys = new Set<string>();
const direction = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
camera.position.copy(player);
function syncCamera() {
  camera.position.copy(player);
  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}
syncCamera();

const raycaster = new THREE.Raycaster();
raycaster.far = 8;
const center = new THREE.Vector2(0, 0);
function targetHit() {
  raycaster.setFromCamera(center, camera);
  return raycaster.intersectObjects(blockGroup.children, false)[0];
}
function placeLine(x: number, y: number, z: number, count: number, axis: Axis, kind = selected) {
  let placed = 0;
  for (let i = 0; i < count; i++) {
    const ok = addBlock(kind,
      x + (axis === "x" ? i : 0),
      y + (axis === "y" ? i : 0),
      z + (axis === "z" ? i : 0));
    if (ok) placed++;
  }
  return placed;
}
function buildAtTarget() {
  const hit = targetHit();
  if (!hit) { hint.textContent = "No block in range — aim at a block first"; return; }
  const normal = hit.face?.normal.clone();
  if (!normal) return;
  normal.transformDirection(hit.object.matrixWorld);
  const p = hit.object.position.clone().add(normal);
  const x = Math.round(p.x), y = Math.round(p.y), z = Math.round(p.z);
  const quantity = Math.max(1, Math.min(64, Number(quantityInput.value) || 1));
  const placed = placeLine(x, y, z, quantity, axisInput.value as Axis);
  hint.textContent = placed === 1 ? `Placed 1 ${selected} block` : `X-PLACE: ${placed} ${selected} blocks`;
}
function removeAtTarget() {
  const hit = targetHit();
  if (hit) { removeBlock(hit.object as THREE.Mesh); hint.textContent = "Block removed"; }
}
renderer.domElement.addEventListener("contextmenu", (event) => event.preventDefault());
renderer.domElement.addEventListener("click", () => {
  if (document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock();
    hint.textContent = "You're in the world — aim at a block and click to build";
  } else buildAtTarget();
});
renderer.domElement.addEventListener("mousedown", (event) => {
  if (document.pointerLockElement === renderer.domElement && event.button === 2) removeAtTarget();
});
document.addEventListener("pointerlockchange", () => {
  const locked = document.pointerLockElement === renderer.domElement;
  lockStatus.textContent = locked ? "MOUSE LOCKED" : "CLICK TO ENTER";
  hint.textContent = locked ? "WASD to move · aim + click to build · Esc to exit" : "Click the world to enter, then aim and build";
});
document.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement !== renderer.domElement) return;
  yaw -= event.movementX * 0.0022;
  pitch -= event.movementY * 0.0022;
  pitch = Math.max(-1.45, Math.min(1.45, pitch));
  syncCamera();
});
window.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault();
  const kinds: BlockKind[] = ["grass", "stone", "wood", "glass"];
  const index = Number(event.key) - 1;
  if (index >= 0 && index < kinds.length) selectBlock(kinds[index]);
});
window.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());

function selectBlock(kind: BlockKind) {
  selected = kind;
  document.querySelectorAll<HTMLButtonElement>(".swatch").forEach((button) => button.classList.toggle("selected", button.dataset.block === kind));
  hint.textContent = `Selected ${kind}`;
}
document.querySelectorAll<HTMLButtonElement>(".swatch").forEach((button) => button.addEventListener("click", () => selectBlock(button.dataset.block as BlockKind)));

document.querySelector<HTMLButtonElement>("#reset-view")!.addEventListener("click", () => {
  player.set(0, 2.15, 8); yaw = 0; pitch = -0.12; verticalVelocity = 0; syncCamera();
});

// Small, deliberately limited MLang interpreter. No eval, Function, or JavaScript execution.
function runMLang(source: string) {
  const lines = source.split(/\r?\n/).map((line) => line.replace(/#.*/, "").trim()).filter(Boolean);
  let current: BlockKind = selected;
  let total = 0;
  let commands = 0;
  for (const line of lines) {
    commands++;
    if (commands > 40) throw new Error("Limit: 40 commands per run.");
    const blockMatch = line.match(/^BLOCK\s+(grass|stone|wood|glass)$/i);
    const buildMatch = line.match(/^BUILD\s+(\d{1,3})$/i);
    if (blockMatch) {
      current = blockMatch[1].toLowerCase() as BlockKind;
      selectBlock(current);
      continue;
    }
    if (buildMatch) {
      const amount = Number(buildMatch[1]);
      if (amount < 1 || amount > 64) throw new Error("BUILD amount must be between 1 and 64.");
      const look = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
      const origin = player.clone().add(look.multiplyScalar(3));
      const x = Math.round(origin.x), z = Math.round(origin.z);
      total += placeLine(x, 0, z, amount, axisInput.value as Axis, current);
      continue;
    }
    throw new Error(`Unknown MLang command: "${line}". Try BLOCK stone or BUILD 10.`);
  }
  output.textContent = `✓ Executed ${commands} command(s) · ${total} block(s) built`;
  output.classList.remove("error");
}
document.querySelector<HTMLButtonElement>("#run-code")!.addEventListener("click", () => {
  try { runMLang((document.querySelector<HTMLTextAreaElement>("#mlang-code")!).value); }
  catch (error) { output.textContent = error instanceof Error ? error.message : "MLang error"; output.classList.add("error"); }
});

const clock = new THREE.Clock();
function resize() {
  const width = sceneHost.clientWidth, height = sceneHost.clientHeight;
  if (!width || !height) return;
  camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height);
}
new ResizeObserver(resize).observe(sceneHost); resize();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const speed = keys.has("ShiftLeft") ? 9 : 5.5;
  forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  right.set(Math.cos(yaw), 0, -Math.sin(yaw));
  direction.set(0, 0, 0);
  if (keys.has("KeyW")) direction.add(forward);
  if (keys.has("KeyS")) direction.sub(forward);
  if (keys.has("KeyD")) direction.add(right);
  if (keys.has("KeyA")) direction.sub(right);
  if (direction.lengthSq() > 0) {
    direction.normalize().multiplyScalar(speed * delta);
    player.x += direction.x; player.z += direction.z;
  }
  if (keys.has("Space") && grounded) { verticalVelocity = 7; grounded = false; }
  verticalVelocity -= 19 * delta;
  player.y += verticalVelocity * delta;
  if (player.y <= 2.15) { player.y = 2.15; verticalVelocity = 0; grounded = true; }
  syncCamera();
  const hit = targetHit();
  if (hit) {
    const p = hit.object.position;
    coordinates.textContent = `X: ${p.x}  Y: ${p.y}  Z: ${p.z}`;
  }
  renderer.render(scene, camera);
}
animate();
