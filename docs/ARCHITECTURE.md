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

## Coordinate convention

The initial prototype uses integer block coordinates on a 3D grid. Each block occupies one world unit. The exact world-axis and player-coordinate conventions will be documented before physics and chunking are implemented.

## Performance direction

The first prototype can use individual cube meshes for simplicity. Larger worlds should move to chunk-based geometry, face culling and instancing or merged meshes as appropriate.
