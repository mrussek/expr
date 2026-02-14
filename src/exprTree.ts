import { ExprNode, BinaryOpNode, FractionNode, FunctionNode, EquationNode } from './types';

export function getNodeAtPath(expr: ExprNode, path: number[]): ExprNode | null {
  let current = expr;

  for (const index of path) {
    const children = getChildren(current);
    if (index < 0 || index >= children.length) {
      return null;
    }
    current = children[index];
  }

  return current;
}

export function getChildren(node: ExprNode): ExprNode[] {
  switch (node.type) {
    case 'variable':
    case 'number':
      return [];
    case 'binary':
      return [node.left, node.right];
    case 'fraction':
      return [node.numerator, node.denominator];
    case 'function':
      return node.args;
    case 'equation':
      return [node.left, node.right];
    default:
      return [];
  }
}

export function getParentPath(path: number[]): number[] | null {
  if (path.length === 0) return null;
  return path.slice(0, -1);
}

export function getChildPath(path: number[], childIndex: number): number[] {
  return [...path, childIndex];
}

export function getSiblingPath(expr: ExprNode, path: number[], direction: 'left' | 'right'): number[] | null {
  if (path.length === 0) return null;

  const parentPath = path.slice(0, -1);
  const currentIndex = path[path.length - 1];
  const parent = getNodeAtPath(expr, parentPath);

  if (!parent) return null;

  const siblings = getChildren(parent);
  const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;

  if (newIndex < 0 || newIndex >= siblings.length) return null;

  return [...parentPath, newIndex];
}

export function replaceNodeAtPath(expr: ExprNode, path: number[], newNode: ExprNode): ExprNode {
  if (path.length === 0) {
    return newNode;
  }

  const [firstIndex, ...restPath] = path;
  const children = getChildren(expr);

  if (firstIndex < 0 || firstIndex >= children.length) {
    return expr;
  }

  const newChild = replaceNodeAtPath(children[firstIndex], restPath, newNode);

  switch (expr.type) {
    case 'binary':
      if (firstIndex === 0) {
        return { ...expr, left: newChild };
      } else {
        return { ...expr, right: newChild };
      }
    case 'fraction':
      if (firstIndex === 0) {
        return { ...expr, numerator: newChild };
      } else {
        return { ...expr, denominator: newChild };
      }
    case 'function':
      const newArgs = [...expr.args];
      newArgs[firstIndex] = newChild;
      return { ...expr, args: newArgs };
    case 'equation':
      if (firstIndex === 0) {
        return { ...expr, left: newChild };
      } else {
        return { ...expr, right: newChild };
      }
    default:
      return expr;
  }
}

export function cloneExpr(expr: ExprNode): ExprNode {
  switch (expr.type) {
    case 'variable':
      return { ...expr };
    case 'number':
      return { ...expr };
    case 'binary':
      return {
        ...expr,
        left: cloneExpr(expr.left),
        right: cloneExpr(expr.right),
      };
    case 'fraction':
      return {
        ...expr,
        numerator: cloneExpr(expr.numerator),
        denominator: cloneExpr(expr.denominator),
      };
    case 'function':
      return {
        ...expr,
        args: expr.args.map(cloneExpr),
      };
    case 'equation':
      return {
        ...expr,
        left: cloneExpr(expr.left),
        right: cloneExpr(expr.right),
      };
  }
}
