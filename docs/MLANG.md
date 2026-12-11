# MLang — Language Design Notes

**Status:** Concept / syntax not finalized  
**Purpose:** A native language for building, modifying and controlling MCRAFT worlds.

## Design goals

- Original identity and syntax; not a Python or JavaScript clone.
- Readable for beginners while supporting advanced programming concepts.
- Game-aware standard library for blocks, structures, entities and world operations.
- Deterministic, bounded execution inside the game.
- Clear diagnostics with line and column information.

## Proposed language capabilities

| Feature | Planned support |
|---|---|
| Values and variables | Numbers, text, booleans, coordinates |
| Block operations | Place, remove, replace |
| Bulk construction | Build X blocks, walls, floors, fill regions |
| Control flow | Conditions and repetition |
| Functions | User-defined reusable procedures |
| World API | World, block, player and entity operations |
| Diagnostics | Syntax and runtime errors |

## Syntax exploration

The following is illustrative only. It is not a finalized grammar:

```mlang
WORLD "MyWorld"

BLOCK stone
BUILD 10

WALL wood LENGTH 20

REPEAT 5
    BUILD 2
END
```

The language design must decide how coordinates, selection, quantities, scope, expressions, functions and errors work before implementation.

## Interpreter architecture

1. **Lexer:** converts source text into tokens.
2. **Parser:** validates grammar and produces an abstract syntax tree (AST).
3. **Semantic checks:** validates names, types, argument counts and allowed operations.
4. **Interpreter:** evaluates the AST using a controlled runtime context.
5. **MCRAFT API:** exposes safe world operations to MLang programs.

Never execute MLang by passing source text to JavaScript `eval` or `Function`. The interpreter must enforce instruction, recursion and time limits.
