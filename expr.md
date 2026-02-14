# Expr Project Plan

Expr will be a web application that allows users to effectively manipulate mathematical expressions with a keyboard driven user interface. Specifically, it treats mathematical expressions as expression trees that can be navigated with vim like key-bindings. For example:
1. Ascending to the parent expression node is done with `k` by analogy of moving "up" in vim, likewise
2. `j` descends into the first child node of the current expression.
3. `h` and `l` navigate to the left or right sibling expression respectively.

Additionally, other operations can be done on the target expression or equation. When the current selection is an expression, one can flip two operands if they are commutative (`c`), distribute (`d`) an operation over a summation ind multiplicaton if it is linear (e.g matrix multiply or regular scalar multiply or divide).

The history of the expression manipulation is preserved as lines above the current expression. An example would look like:

```
f(x) = <a(\frac{x}{b} + \frac{y}{b})>
(user presses d)
f(x) = <\frac{ax}{b} + \frac{ay}{b}>
```
