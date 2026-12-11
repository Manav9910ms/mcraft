# MCRAFT

**MCRAFT = Minecraft × Coding**

MCRAFT is an original voxel sandbox where players explore and build a block world, then automate construction using **MLang**, its own purpose-built language.

## Current build — Alpha 0.2

- First-person mouse-look camera, WASD movement and jumping.
- Grass, stone, wood and glass blocks.
- Single-block placement and removal.
- **X-Place:** place 1–64 blocks in an X, Y or Z line.
- **X-Fill:** build a cuboid using configurable X/Y/Z dimensions.
- **X-Wall:** build a wall using width and height.
- **X-Floor:** build a floor using width and depth.
- **X-Remove Area:** remove a rectangular region of blocks.
- Undo/Redo buttons and Ctrl/Cmd+Z, Ctrl/Cmd+Y shortcuts.
- Save and load the current world in browser localStorage.
- Initial MLang console with BLOCK and BUILD commands.

This is an early browser prototype. Collision, terrain generation, chunks, inventory, full MLang parsing and extensive testing remain future work.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Run checks with `npm run typecheck` and `npm run build`.

## Controls

| Input | Action |
|---|---|
| Click world | Enter / lock mouse |
| W A S D | Move |
| Mouse | Look around |
| Space | Jump |
| Left click | Place selected block(s) |
| Right click | Remove targeted block |
| 1–4 | Select block |
| Esc | Release mouse |
| Ctrl/Cmd+Z | Undo |
| Ctrl/Cmd+Y | Redo |

## Structure tools

Aim at a block to establish the starting point. X-Fill, X-Wall and X-Floor start just outside the face being targeted. X-Remove Area starts at the targeted block and removes in positive X/Y/Z directions. Each dimension is limited to 1–16 blocks.

World saves are stored locally in the current browser under the key `mcraft-world-v1`; they are not cloud-synced.

## MLang preview

```mlang
BLOCK stone
BUILD 5
```

The initial safe command runner supports BLOCK and BUILD, with command and quantity limits. A formal lexer, parser, AST and broader structure commands are planned.

## Development principles

- Keep world data independent from rendering.
- Never execute MLang with JavaScript `eval` or `Function`.
- Enforce command and world-size limits.
- Use original assets or assets with compatible licenses.

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.
