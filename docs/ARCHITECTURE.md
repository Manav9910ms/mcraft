# Technical Architecture

## High-level layers

- **Presentation:** menus, HUD, block palette and code editor.
- **Rendering:** Three.js scene, camera, lighting and render loop.
- **World model:** coordinates, chunks, block IDs and world mutations.
- **Gameplay:** player movement, collision, inventory and interactions.
- **MLang toolchain:** lexer, parser, AST, semantic checks and interpreter.
- **Persistence:** versioned world serialization and local storage.

## Important boundaries

The world model must not depend on Three.js mesh objects. Rendering should observe world changes and update the visible scene. This makes it possible to test world logic without a GPU and later change rendering strategies.

MLang should call a narrow, validated game API. It should not access arbitrary browser APIs or internal engine objects.

## Coordinate convention and fixed block geometry

**Invariant: every block is exactly one 1 x 1 x 1 cube.** There is no per-block width, height, depth, scale or stretch property. The shared cube geometry is one world unit on each axis. World positions are snapped to integer voxel coordinates, and each occupied coordinate represents one cube.

Bulk tools express dimensions as counts of cubes. For example, a 10 x 3 x 2 fill creates 60 separate unit cubes; it does not create one large cuboid mesh or resize a block. Rendering optimizations such as instancing or chunk meshes may combine draw calls, but must preserve the logical unit-cube grid and individual block identity.

## Performance direction

The first prototype can use individual cube meshes for simplicity. Larger worlds should move to chunk-based geometry, face culling and instancing or merged meshes as appropriate.
