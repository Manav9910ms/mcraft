# MLang — Language Design Notes

**Status:** Alpha 0.1 command prototype; full language grammar not finalized.  
**Purpose:** An original language for building, modifying and controlling MCRAFT worlds.

## Core voxel rule

Every MCRAFT block is exactly one 1 x 1 x 1 cube. MLang commands operate on cube counts and grid coordinates. A command may place many cubes, but cannot resize, stretch or scale a block. `BUILD 10` means ten separate standard cubes in a line, not one long block.

## Current working commands

The in-game console currently supports two commands:

```mlang
BLOCK stone
BUILD 10
```

- `BLOCK grass|stone|wood|glass` selects the material for subsequent construction.
- `BUILD 1..64` places a straight line of identical 1 x 1 x 1 cubes using the X, Y or Z direction selected in the X-Place panel.
- Lines beginning with `#` are treated as comments.
- A run accepts at most 40 non-empty commands.
- Unknown commands and invalid values produce an error message.

The current command runner uses explicit command-pattern validation. It does not execute source through JavaScript `eval` or `Function`.

## Syntax direction

MLang should retain an original, readable identity rather than imitate Python or JavaScript. A future illustrative program could look like:

```mlang
WORLD "MyWorld"
BLOCK stone
BUILD 10

WALL wood LENGTH 20

REPEAT 5
    BUILD 2
END
```

This is a design sketch, not supported syntax yet.

## Planned capabilities

| Feature | Status |
|---|---|
| Material selection | Working: BLOCK |
| Straight bulk placement | Working: BUILD (repeats unit cubes) |
| Variable block resizing | Not allowed by design |
| Variables and values | Planned |
| Conditions and repetition | Planned |
| Functions | Planned |
| Walls, floors and fill regions | Planned |
| Coordinates and world API | Planned |
| Lexer, parser and AST | Planned |
| Diagnostics and execution controls | Basic command errors and limits |

## Intended interpreter architecture

1. **Lexer:** converts source text into tokens.
2. **Parser:** validates grammar and produces an abstract syntax tree (AST).
3. **Semantic checks:** validates names, types, arguments and allowed operations.
4. **Interpreter:** evaluates the AST against a controlled runtime context.
5. **MCRAFT API:** exposes safe world operations to MLang programs.

As the language expands, enforce instruction, recursion, time and world-operation limits. Never execute MLang by passing source text to JavaScript `eval` or `Function`.
