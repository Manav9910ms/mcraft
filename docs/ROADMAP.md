# MCRAFT Roadmap

This roadmap reflects the current browser prototype. Items marked complete are implemented in the repository, but still need broader testing.

## M0 — Foundation
- [x] Establish repository structure and project direction.
- [x] Document MCRAFT goals and MLang design principles.
- [ ] Add contribution and license decisions.

## M1 — Playable voxel prototype
- [x] Three.js scene and responsive renderer.
- [x] Block placement and removal.
- [x] First-person camera and mouse look.
- [x] WASD movement and basic jumping.
- [x] Bulk X-Place along X, Y or Z.
- [ ] Collision and basic world boundaries.
- [ ] Basic world save/load.
- [ ] Test build and typecheck in a local environment.

## M2 — World systems
- [ ] Chunk-based world representation.
- [ ] Terrain generation.
- [ ] Efficient block meshing and rendering.
- [ ] Inventory and creative building tools.
- [ ] Undo/redo.

## M3 — MLang alpha
- [x] Initial BLOCK and BUILD command prototype.
- [ ] Finalize syntax specification.
- [ ] Lexer and token tests.
- [ ] Parser and AST.
- [ ] Interpreter and richer runtime diagnostics.
- [ ] Safe execution limits and tests.

## M4 — MLang inside MCRAFT
- [x] Embedded command editor.
- [x] Run and inspect basic program output.
- [ ] Stop and inspect program execution.
- [ ] Block and structure APIs.
- [ ] Bulk operations with undo support.

## M5 — Expansion
- [ ] Survival systems.
- [ ] Entities and interactions.
- [ ] Sharing and import/export.
- [ ] Multiplayer research.
