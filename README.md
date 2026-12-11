# MCRAFT

**MCRAFT = Minecraft × Coding**

MCRAFT is an original voxel sandbox where players can explore and build a block world, then automate construction using **MLang**, its own purpose-built language.

MCRAFT is an independent project and does not use Minecraft source code or proprietary assets.

## Current build — Alpha 0.1

The browser prototype now includes:

- First-person camera with pointer-lock mouse look.
- WASD movement and Space to jump.
- Four block materials: grass, stone, wood and glass.
- Aim-at-block placement and right-click removal.
- **X-Place:** place 1–64 blocks in a straight X, Y or Z line.
- An initial MLang command console supporting `BLOCK` and `BUILD`.
- A starter voxel platform and live world block counter.

This is an early prototype, not a finished game. Collision, terrain, saving, inventory, undo and a full MLang parser are still future work.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

To check the project:

```bash
npm run typecheck
npm run build
```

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

Use the X-Place panel to choose quantity and direction before placing.

## MLang preview

The current safe command runner recognizes:

```mlang
BLOCK stone
BUILD 5
```

`BLOCK` selects the material; `BUILD` places a line using the current X/Y/Z direction selector. Each run is limited to 40 commands and each BUILD is limited to 64 blocks. This is a deliberately small prototype interpreter; a formal lexer, parser, AST and richer language features are planned.

See [docs/MLANG.md](docs/MLANG.md), [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Development principles

1. Build a reliable playable world before expanding the feature set.
2. Keep world data independent from rendering.
3. Parse MLang into an AST as the language grows; never use JavaScript `eval` or `Function`.
4. Enforce execution and world-size limits.
5. Use original assets or assets with compatible licenses.

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.
