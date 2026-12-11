# MCRAFT

**MCRAFT = Minecraft × Coding**

MCRAFT is an original voxel sandbox project built around two connected experiences:

- A 3D block world for exploring and building.
- **MLang**, a purpose-built programming language for creating and controlling that world.

MCRAFT is an independent project. It does not use Minecraft source code or proprietary assets.

## Project status

**Stage:** Foundation / pre-alpha

The repository currently contains the initial project structure and design notes. The first playable milestone is a small browser-based voxel world with player movement, camera control, block selection, and block placement/removal.

## Planned architecture

```text
mcraft/
├── docs/                   # Product and technical documentation
├── engine/                 # Rendering and game-engine systems
├── world/                  # Blocks, chunks, terrain, world state
├── player/                 # Player movement and camera
├── mlang/
│   ├── lexer/              # Tokenization
│   ├── parser/             # Syntax and AST
│   ├── interpreter/        # Safe execution
│   └── standard-library/   # Built-in MLang commands
├── editor/                 # MLang code editor
├── ui/                     # Game interface
├── src/                    # Application entry point
└── tests/                  # Automated tests
```

## Development principles

1. Build a small, reliable playable world before expanding features.
2. Keep the MLang language specification separate from its implementation.
3. Parse MLang into an AST before execution; do not use JavaScript `eval`.
4. Validate commands and enforce execution limits so scripts cannot freeze the game.
5. Keep world data independent from rendering so save/load and future multiplayer remain possible.
6. Use original assets or assets with compatible licenses.

## Planned milestones

- [ ] **M0 — Foundation:** repository structure, documentation, tooling.
- [ ] **M1 — Voxel prototype:** render a block world; move, look, place and remove blocks.
- [ ] **M2 — World data:** chunks, block registry, save and load.
- [ ] **M3 — MLang alpha:** lexer, parser, AST and interpreter.
- [ ] **M4 — Game integration:** execute MLang building commands in the world.
- [ ] **M5 — Creative tools:** area fill, walls, floors, copy and replace.
- [ ] **M6 — Polish:** performance, accessibility, testing and release packaging.

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## MLang

MLang is planned as an original, readable language designed for MCRAFT. Its grammar and syntax are not finalized yet. See [docs/MLANG.md](docs/MLANG.md).

## License

No license has been selected yet. Until one is added, all rights are reserved by the repository owner.
