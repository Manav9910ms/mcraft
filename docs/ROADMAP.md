# MCRAFT Roadmap

Items marked complete are implemented in the current prototype but still need broader testing.

## Core invariant — fixed voxel size
- [x] Every block is a fixed 1 x 1 x 1 cube.
- [x] Bulk tools count and place individual cubes; no variable block dimensions or scaling.

## M0 — Foundation
- [x] Establish repository structure and project direction.
- [x] Document MCRAFT goals and MLang design principles.

## M1 — Playable voxel prototype
- [x] Three.js scene and responsive renderer.
- [x] Block placement and removal.
- [x] First-person camera, WASD movement and jumping.
- [x] Bulk X-Place along X, Y or Z.
- [ ] Collision and world boundaries.

## M2 — Creative building systems
- [x] X-Fill cuboid tool.
- [x] X-Wall tool.
- [x] X-Floor tool.
- [x] X-Remove Area tool.
- [x] Undo and redo for block edits.
- [x] Local browser save/load.
- [ ] Export/import world files.
- [ ] Chunk-based world representation and terrain generation.
- [ ] Inventory and optimized block meshing.

## M3 — MLang alpha
- [x] Initial BLOCK and BUILD command prototype.
- [ ] Finalize syntax specification.
- [ ] Lexer, parser and AST.
- [ ] Interpreter and richer runtime diagnostics.
- [ ] MLang commands for structure tools.

## M4 — Game systems and polish
- [ ] Collision and player interaction improvements.
- [ ] World boundaries and spawn management.
- [ ] Tests and performance profiling.
- [ ] Mobile-friendly controls.

## M5 — Expansion
- [ ] Survival systems, entities and interactions.
- [ ] Sharing and multiplayer research.
