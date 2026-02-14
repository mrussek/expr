# Expr - Mathematical Expression Editor

A web application for manipulating mathematical expressions using vim-like keybindings. Expr treats mathematical equations as expression trees that can be navigated and transformed with keyboard shortcuts. The entire equation (including both sides) is part of the tree structure, allowing you to select and manipulate the whole equation or either side independently.

## Features

- **LaTeX Parser**: Load expressions by typing LaTeX syntax
- **Vim-like Navigation**: Navigate expression trees using h/j/k/l keys
- **History Navigation**: Browse through previous expressions with Shift+K/Shift+J
- **Expression Operations**:
  - Commutative flip (c): Swap operands in commutative operations (+ and *)
  - Distribute (d): Distribute multiplication over addition/subtraction
  - Factor (f): Extract common factors from sums/differences
- **History Tracking**: All transformations are preserved and displayed
- **LaTeX Rendering**: Beautiful mathematical notation using KaTeX

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173/ in your browser.

### Build

```bash
npm run build
```

## Keybindings

### Navigation
- `k` - Move up to parent expression
- `j` - Move down to first child expression
- `h` - Move to left sibling expression
- `l` - Move to right sibling expression
- `Shift+K` - Go back in history (view earlier expressions)
- `Shift+J` - Go forward in history (view later expressions)

### Operations
- `c` - Commute operands (flip order in + or * operations)
- `d` - Distribute operation over sum/difference
- `f` - Factor out common term from sum/difference

## LaTeX Input

You can load expressions by typing LaTeX in the input field at the top. Supported syntax:

- **Variables**: `x`, `y`, `a`, `b`, etc.
- **Numbers**: `1`, `2.5`, `42`, etc.
- **Binary operators**:
  - Addition: `+`
  - Subtraction: `-`
  - Multiplication: `*` or `\cdot`
  - Exponentiation: `^`
- **Fractions**: `\frac{numerator}{denominator}`
- **Functions**: `f(x)`, `g(x, y)`, etc.
- **Equations**: `left = right`
- **Parentheses**: `(expression)` or `\left(expression\right)`

### Examples

```latex
f(x) = a(\frac{x}{b} + \frac{y}{b})
g(x) = (x + y)^2
h(x, y) = x \cdot y + x \cdot z
E = m \cdot c^2
```

## Equation Structure

Equations are treated as nodes in the expression tree:
- The **root** is the equation itself
- Press `j` from the equation level to descend into either side
- The **left child (index 0)** is the left side of the equation
- The **right child (index 1)** is the right side of the equation
- Press `k` from either side to return to the equation level

This allows you to:
- Select the entire equation for operations
- Navigate to the left side: `f(x)`
- Navigate to the right side: `a(x/b + y/b)`
- Perform operations within either side independently

## Example Usage

### Distribute

Starting with the expression:

```
f(x) = a(x/b + y/b)
```

1. Navigate to the multiplication using vim keys
2. Press `d` to distribute
3. Result:

```
f(x) = ax/b + ay/b
```

### Factor

Starting with the distributed expression:

```
f(x) = ax/b + ay/b
```

1. Navigate to the sum using vim keys
2. Press `f` to factor out common terms
3. Result:

```
f(x) = a(x/b + y/b)
```

The history shows all previous steps with highlighting to indicate where the transformation occurred.

### History Navigation

Use `Shift+K` and `Shift+J` to browse through the history of expressions:

1. After performing several transformations, press `Shift+K` to go back and view earlier expressions
2. Navigate through the expression tree normally while viewing history
3. Press `Shift+J` to move forward through history
4. The currently viewed expression is highlighted with a glowing border
5. Operations can only be performed on the current (latest) expression

This allows you to review your transformation steps without losing your current work.

## Technologies

- React + TypeScript
- Vite
- KaTeX for LaTeX rendering
- Custom expression tree implementation

## Project Structure

- `src/types.ts` - Type definitions for expression nodes
- `src/parser.ts` - LaTeX parser (converts LaTeX strings to expression trees)
- `src/exprTree.ts` - Expression tree utilities (navigation, path manipulation)
- `src/operations.ts` - Mathematical operations (commute, distribute, factor)
- `src/toLatex.ts` - Convert expression trees to LaTeX
- `src/App.tsx` - Main application component
- `src/KatexRenderer.tsx` - KaTeX rendering wrapper

## Future Enhancements

- Additional operations (simplification, expansion, substitution)
- Equation-level operations (add/subtract/multiply/divide both sides)
- Undo/redo functionality (in addition to history navigation)
- Export to various formats (LaTeX, MathML, etc.)
- Support for more complex expressions (integrals, derivatives, limits)
- More LaTeX syntax support (matrices, cases, etc.)
