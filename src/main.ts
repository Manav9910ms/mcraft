import "./style.css";
import * as THREE from "three";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("MCRAFT app root was not found.");

app.innerHTML = `
  <header class="topbar">
    <a class="brand" href="/" aria-label="MCRAFT home"><span class="brand-mark">M</span><span>MCRAFT</span></a>
    <div class="topbar-center"><span class="status-dot"></span> CREATIVE WORLD <span class="version">ALPHA 0.4</span></div>
    <div class="topbar-actions"><button class="offline-button" id="offline-download" type="button">↓ Download Offline Version</button><button class="zip-button" id="zip-mworld" type="button">↓ Zip Mworld</button><button class="export-button" id="export-world" type="button">↓ Export</button><button class="icon-button" id="reset-view" type="button" title="Reset position">↺</button></div>
  </header>
  <main class="workspace">
    <aside class="sidebar">
      <p class="eyebrow">MCRAFT / CREATIVE</p>
      <h1>Build beyond limits.</h1>
      <p class="muted">A voxel sandbox built from identical 1x1x1 cubes. Choose a block, set its quantity and direction, then build.</p>
      <div class="section-label">BLOCK PALETTE</div>
      <div class="palette" id="palette">
        <button class="swatch selected" data-block="grass" type="button"><span class="swatch-color grass"></span><span>Grass</span><kbd>1</kbd></button>
        <button class="swatch" data-block="stone" type="button"><span class="swatch-color stone"></span><span>Stone</span><kbd>2</kbd></button>
        <button class="swatch" data-block="wood" type="button"><span class="swatch-color wood"></span><span>Wood</span><kbd>3</kbd></button>
        <button class="swatch" data-block="glass" type="button"><span class="swatch-color glass"></span><span>Glass</span><kbd>4</kbd></button>
      </div>
      <div class="section-label">BLOCK QUANTITY & DIRECTION</div>
      <div class="bulk-panel">
        <label for="quantity">Block quantity</label>
        <input id="quantity" type="number" min="1" max="64" value="10" />
        <label for="axis">Build direction</label>
        <select id="axis"><option value="x">X axis →</option><option value="z">Z axis →</option><option value="y">Y axis ↑</option></select>
        <p class="microcopy">Aim at a block and click to place the selected quantity of identical 1x1x1 cubes in the chosen direction.</p>
      </div>
      <div class="section-label">CONTROLS</div>
      <div class="control-list">
        <p><kbd>W A S D</kbd> Move</p><p><kbd>Mouse</kbd> Look around</p>
        <p><kbd>Space</kbd> Jump</p><p><kbd>Left click</kbd> Place blocks</p>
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
const offlineButton = document.querySelector<HTMLButtonElement>("#offline-download")!;
const DB_NAME="mcraft-local-world", DB_VERSION=1, STORE_NAME="worlds";
const LOCAL_FILE_SERVER = location.hostname === "127.0.0.1" || location.hostname === "localhost";
let dbPromise: Promise<IDBDatabase> | null=null, restoringWorld=false, saveTimer=0, installPrompt:any=null;
function openWorldDB():Promise<IDBDatabase>{if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE_NAME))r.result.createObjectStore(STORE_NAME);};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});return dbPromise;}
async function persistWorld(data:unknown){if(restoringWorld)return;if(LOCAL_FILE_SERVER){try{const localResponse=await fetch("/api/world",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});if(localResponse.ok)return;}catch{/* Fall back to browser storage if the local file API is unavailable. */}}try{const db=await openWorldDB();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readwrite");tx.objectStore(STORE_NAME).put(data,"current");tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});if(navigator.storage?.persist)await navigator.storage.persist();}catch(e){console.error("MCRAFT save failed",e);hint.textContent="Save failed — export a .mcraft backup";}}
async function readSavedWorld():Promise<any|null>{if(LOCAL_FILE_SERVER){try{const response=await fetch("/api/world",{cache:"no-store"});if(response.ok)return await response.json();}catch{/* Hosted web/PWA mode uses IndexedDB. */}}try{const db=await openWorldDB();return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readonly"),r=tx.objectStore(STORE_NAME).get("current");r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error);});}catch(e){console.warn(e);return null;}}
function scheduleWorldSave(){if(restoringWorld)return;clearTimeout(saveTimer);saveTimer=window.setTimeout(()=>persistWorld({format:"mcraft-local-save",version:1,savedAt:new Date().toISOString(),blocks:blocks.map(({kind,x,y,z})=>({type:kind,x,y,z})),player:{x:player.x,y:player.y,z:player.z,yaw,pitch},selected,quantity:quantityInput.value,axis:axisInput.value}),450);}
window.addEventListener("beforeinstallprompt",(e:Event)=>{e.preventDefault();installPrompt=e;});
window.addEventListener("appinstalled",()=>{offlineButton.textContent="✓ Offline Version Installed";});
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(console.warn));
offlineButton.addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();const result=await installPrompt.userChoice;installPrompt=null;if(result?.outcome==="accepted")offlineButton.textContent="✓ Installing…";return;}hint.textContent=navigator.serviceWorker?.controller?"Offline files are cached. Use your browser's Install App option.":"Open MCRAFT online once to cache its files, then use your browser's Install App option.";offlineButton.textContent=navigator.serviceWorker?.controller?"✓ Offline files cached":"Prepare offline first";});
document.querySelector<HTMLButtonElement>("#zip-mworld")!.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = "/mcraft-offline.zip";
  link.download = "MCRAFT-Offline.zip";
  document.body.appendChild(link);
  link.click();
  link.remove();
  hint.textContent = "Downloading MCRAFT offline ZIP package…";
});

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

// MCRAFT CORE RULE: every block is exactly one unit cube. X-Times tools repeat cubes; they never scale a block.
const BLOCK_SIZE = 1;
const cubeGeometry = new THREE.BoxGeometry(BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
const blocks: PlacedBlock[] = [];
const blockGroup = new THREE.Group();
scene.add(blockGroup);
let selected: BlockKind = "grass";

function occupied(x: number, y: number, z: number) {
  return blocks.some((b) => b.x === x && b.y === y && b.z === z);
}
function updateCount() { blockCount.textContent = `${blocks.length} world blocks`; }
function addBlock(kind: BlockKind, x: number, y: number, z: number) {
  // Snap all world positions to the fixed 1x1x1 voxel grid.
  x = Math.round(x); y = Math.round(y); z = Math.round(z);
  if (occupied(x, y, z) || blocks.length >= 12000) return false;
  const material = new THREE.MeshStandardMaterial({
    color: colors[kind], roughness: kind === "glass" ? 0.22 : 0.88,
    metalness: 0.02, transparent: kind === "glass", opacity: kind === "glass" ? 0.72 : 1
  });
  const mesh = new THREE.Mesh(cubeGeometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.block = true;
  blockGroup.add(mesh); blocks.push({ mesh, kind, x, y, z }); updateCount(); scheduleWorldSave();
  return true;
}
function removeBlock(mesh: THREE.Mesh) {
  const index = blocks.findIndex((b) => b.mesh === mesh);
  if (index < 0) return;
  blockGroup.remove(mesh); (mesh.material as THREE.Material).dispose(); blocks.splice(index, 1); updateCount(); scheduleWorldSave();
}


for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) addBlock("grass", x, 0, z);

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
function placeCoordinates(coords: Array<[number, number, number]>, kind = selected) {
  let count = 0;
  for (const [x, y, z] of coords) if (addBlock(kind, x, y, z)) count++;
  return count;
}
function placeLine(x: number, y: number, z: number, count: number, axis: Axis, kind = selected) {
  const coords: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i++) coords.push([
    x + (axis === "x" ? i : 0),
    y + (axis === "y" ? i : 0),
    z + (axis === "z" ? i : 0)
  ]);
  return placeCoordinates(coords, kind);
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
  if (hit) {
    const b = blocks.find((item) => item.mesh === hit.object);
    if (!b) return;
    removeBlock(hit.object as THREE.Mesh);
    hint.textContent = "Block removed";
  }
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
  hint.textContent = `Selected ${kind}`; scheduleWorldSave();
}
document.querySelectorAll<HTMLButtonElement>(".swatch").forEach((button) => button.addEventListener("click", () => selectBlock(button.dataset.block as BlockKind)));

document.querySelector<HTMLButtonElement>("#export-world")!.addEventListener("click", () => {
  const exportData = {
    format: "mcraft-world",
    version: 1,
    name: "MCRAFT World",
    blockSize: 1,
    exportedAt: new Date().toISOString(),
    blocks: blocks.map(({ kind, x, y, z }) => ({ type: kind, x, y, z }))
  };
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "mcraft-world.mcraft";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  hint.textContent = `Exported ${blocks.length} cubes for MyEarth`;
});

document.querySelector<HTMLButtonElement>("#reset-view")!.addEventListener("click", () => {
  player.set(0, 2.15, 8); yaw = 0; pitch = -0.12; verticalVelocity = 0; syncCamera(); scheduleWorldSave();
});


let saveAccumulator = 0;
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
  saveAccumulator += delta;
  if (saveAccumulator >= 1) { saveAccumulator = 0; scheduleWorldSave(); }
  const hit = targetHit();
  if (hit) {
    const p = hit.object.position;
    coordinates.textContent = `X: ${p.x}  Y: ${p.y}  Z: ${p.z}`;
  }
  renderer.render(scene, camera);
}
(async()=>{const saved=await readSavedWorld();if(saved?.format!=="mcraft-local-save"||!Array.isArray(saved.blocks))return;restoringWorld=true;try{for(const b of [...blocks]){blockGroup.remove(b.mesh);(b.mesh.material as THREE.Material).dispose();}blocks.splice(0,blocks.length);for(const b of saved.blocks)if(["grass","stone","wood","glass"].includes(b.type)&&[b.x,b.y,b.z].every(Number.isFinite))addBlock(b.type as BlockKind,b.x,b.y,b.z);if(saved.player&&[saved.player.x,saved.player.y,saved.player.z,saved.player.yaw,saved.player.pitch].every(Number.isFinite)){player.set(saved.player.x,saved.player.y,saved.player.z);yaw=saved.player.yaw;pitch=saved.player.pitch;syncCamera();}if(["grass","stone","wood","glass"].includes(saved.selected))selectBlock(saved.selected as BlockKind);if(saved.quantity)quantityInput.value=String(saved.quantity);if(["x","y","z"].includes(saved.axis))axisInput.value=saved.axis;updateCount();hint.textContent="Your last world has been restored";}finally{restoringWorld=false;}})();
animate();
