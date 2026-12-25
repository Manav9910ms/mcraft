# MCRAFT

**MCRAFT = Minecraft × Coding**

MCRAFT is an early voxel sandbox where every block is an identical **1 × 1 × 1 cube**.

## First version — Alpha 0.4

The first version keeps building simple:
- Choose a block: grass, stone, wood or glass.
- Set **Block quantity** (1–64).
- Set **Block direction** (X, Y or Z).
- Aim at an existing block and click to place that quantity of individual cubes.
- Right-click to remove the targeted block.
- Explore with first-person mouse look, WASD and Space.

Export the current world as a `.mcraft` file for import into ReEarth/MyEarth view-only mode. No other building tools, MLang console, undo/redo, or save/load controls are included in this first version.

## Export format\n\nUse the **Export** button to download `mcraft-world.mcraft`. The file is JSON with format identifier `mcraft-world`, version `1`, `blockSize: 1`, and a `blocks` array containing each cube's `type`, `x`, `y`, and `z`. Import this file into ReEarth/MyEarth to view the build in read-only 3D mode.\n\n## Fixed cube rule

Every block is exactly one 1 × 1 × 1 cube. Blocks are never stretched, resized or scaled. Quantity means the number of individual cubes placed in a straight line; direction selects the axis.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Run checks with `npm run typecheck` and `npm run build`.

## Controls

| Input | Action |
|---|---|
| Click world | Enter / lock mouse |
| W A S D | Move |
| Mouse | Look around |
| Space | Jump |
| Left click | Place selected quantity of blocks |
| Right click | Remove targeted block |
| 1–4 | Select block |
| Esc | Release mouse |

## Development principles

- Keep every block a distinct logical unit cube on the integer grid.
- Keep the first version focused on simple, predictable building.
- Defer programming languages and advanced construction tools until core building feels solid.

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.


## Offline mode and local saves

MCRAFT is installable as a Progressive Web App. Open the hosted app once while online so its app shell and bundled assets are cached, then use **Download Offline Version** (or your browser's Install App command) to install it. After the first successful cache, the core builder opens without a network connection.

Worlds are automatically saved on this device in IndexedDB, including placed blocks, player position and view, selected block, quantity, and build direction. The latest world is restored when MCRAFT is reopened. Browser storage is device- and browser-profile-specific; users should still use **Export** to create portable `.mcraft` backups. Clearing browser site data or uninstalling/clearing app storage can remove local saves.


## Zip Mworld — standalone offline package

The **Zip Mworld** button downloads `MCRAFT-Offline.zip`. The archive contains the complete production build, bundled Three.js runtime, local Python server, Windows and macOS/Linux launch scripts, and instructions. It does not need internet, Node.js, npm, or a PWA install after download.

- Extract the ZIP.
- Windows: double-click `run-mcraft.bat`.
- macOS/Linux: run `sh run-mcraft.sh`.
- Open `http://127.0.0.1:8765` in a browser.
- Python 3 is required only to serve the local files and write the world data file.

In ZIP mode, the local server automatically writes the current world to `world-data.json` in the extracted folder. Keep that file beside the app to keep your saved world. The existing **Download Offline Version** PWA button and hosted web app remain available separately.
