import { ExprNode, BinaryOpNode, FractionNode } from './types';
import { cloneExpr } from './exprTree';

export function canCommute(node: ExprNode): boolean {
  if (node.type !== 'binary') return false;
  return node.operator === '+' || node.operator === '*';
}

export function commuteOperands(node: ExprNode): ExprNode | null {
  if (!canCommute(node)) return null;
  const binaryNode = node as BinaryOpNode;

  return {
    ...binaryNode,
    left: cloneExpr(binaryNode.right),
    right: cloneExpr(binaryNode.left),
  };
}

export function canDistribute(node: ExprNode): boolean {
  if (node.type !== 'binary') return false;
  const binaryNode = node as BinaryOpNode;

  if (binaryNode.operator === '*') {
    return isSumOrDifference(binaryNode.right) || isSumOrDifference(binaryNode.left);
  }

  if (binaryNode.operator === '/') {
    return isSumOrDifference(binaryNode.left);
  }

  return false;
}

function isSumOrDifference(node: ExprNode): boolean {
  return node.type === 'binary' && (node.operator === '+' || node.operator === '-');
}

export function distribute(node: ExprNode): ExprNode | null {
  if (!canDistribute(node)) return null;
  const binaryNode = node as BinaryOpNode;

  if (binaryNode.operator === '*') {
    if (isSumOrDifference(binaryNode.right)) {
      const sum = binaryNode.right as BinaryOpNode;
      return {
        type: 'binary',
        operator: sum.operator,
        left: {
          type: 'binary',
          operator: '*',
          left: cloneExpr(binaryNode.left),
          right: cloneExpr(sum.left),
        },
        right: {
          type: 'binary',
          operator: '*',
          left: cloneExpr(binaryNode.left),
          right: cloneExpr(sum.right),
        },
      };
    } else if (isSumOrDifference(binaryNode.left)) {
      const sum = binaryNode.left as BinaryOpNode;
      return {
        type: 'binary',
        operator: sum.operator,
        left: {
          type: 'binary',
          operator: '*',
          left: cloneExpr(sum.left),
          right: cloneExpr(binaryNode.right),
        },
        right: {
          type: 'binary',
          operator: '*',
          left: cloneExpr(sum.right),
          right: cloneExpr(binaryNode.right),
        },
      };
    }
  }

  if (binaryNode.operator === '/' && isSumOrDifference(binaryNode.left)) {
    const sum = binaryNode.left as BinaryOpNode;
    return {
      type: 'binary',
      operator: sum.operator,
      left: {
        type: 'fraction',
        numerator: cloneExpr(sum.left),
        denominator: cloneExpr(binaryNode.right),
      },
      right: {
        type: 'fraction',
        numerator: cloneExpr(sum.right),
        denominator: cloneExpr(binaryNode.right),
      },
    };
  }

  return null;
}

export function canFactor(node: ExprNode): boolean {
  if (!isSumOrDifference(node)) return false;
  const binaryNode = node as BinaryOpNode;

  // Check if both sides are multiplications with a common factor
  if (binaryNode.left.type === 'binary' && binaryNode.left.operator === '*' &&
      binaryNode.right.type === 'binary' && binaryNode.right.operator === '*') {
    const leftMul = binaryNode.left as BinaryOpNode;
    const rightMul = binaryNode.right as BinaryOpNode;

    // Check for common left factor
    if (exprsEqual(leftMul.left, rightMul.left)) return true;
    // Check for common right factor
    if (exprsEqual(leftMul.right, rightMul.right)) return true;
    // Check for crossed factors
    if (exprsEqual(leftMul.left, rightMul.right)) return true;
    if (exprsEqual(leftMul.right, rightMul.left)) return true;
  }

  // Check if both sides are fractions with same denominator
  if (binaryNode.left.type === 'fraction' && binaryNode.right.type === 'fraction') {
    const leftFrac = binaryNode.left as FractionNode;
    const rightFrac = binaryNode.right as FractionNode;
    if (exprsEqual(leftFrac.denominator, rightFrac.denominator)) return true;
  }

  return false;
}

export function factor(node: ExprNode): ExprNode | null {
  if (!canFactor(node)) return null;
  const binaryNode = node as BinaryOpNode;

  // Factor out common term from multiplications
  if (binaryNode.left.type === 'binary' && binaryNode.left.operator === '*' &&
      binaryNode.right.type === 'binary' && binaryNode.right.operator === '*') {
    const leftMul = binaryNode.left as BinaryOpNode;
    const rightMul = binaryNode.right as BinaryOpNode;

    // Common left factor: a*x + a*y -> a*(x + y)
    if (exprsEqual(leftMul.left, rightMul.left)) {
      return {
        type: 'binary',
        operator: '*',
        left: cloneExpr(leftMul.left),
        right: {
          type: 'binary',
          operator: binaryNode.operator,
          left: cloneExpr(leftMul.right),
          right: cloneExpr(rightMul.right),
        },
      };
    }

    // Common right factor: x*a + y*a -> (x + y)*a
    if (exprsEqual(leftMul.right, rightMul.right)) {
      return {
        type: 'binary',
        operator: '*',
        left: {
          type: 'binary',
          operator: binaryNode.operator,
          left: cloneExpr(leftMul.left),
          right: cloneExpr(rightMul.left),
        },
        right: cloneExpr(leftMul.right),
      };
    }

    // Crossed: a*x + y*a -> a*(x + y)
    if (exprsEqual(leftMul.left, rightMul.right)) {
      return {
        type: 'binary',
        operator: '*',
        left: cloneExpr(leftMul.left),
        right: {
          type: 'binary',
          operator: binaryNode.operator,
          left: cloneExpr(leftMul.right),
          right: cloneExpr(rightMul.left),
        },
      };
    }

    // Crossed: x*a + a*y -> a*(x + y)
    if (exprsEqual(leftMul.right, rightMul.left)) {
      return {
        type: 'binary',
        operator: '*',
        left: cloneExpr(leftMul.right),
        right: {
          type: 'binary',
          operator: binaryNode.operator,
          left: cloneExpr(leftMul.left),
          right: cloneExpr(rightMul.right),
        },
      };
    }
  }

  // Factor out common denominator from fractions: x/a + y/a -> (x + y)/a
  if (binaryNode.left.type === 'fraction' && binaryNode.right.type === 'fraction') {
    const leftFrac = binaryNode.left as FractionNode;
    const rightFrac = binaryNode.right as FractionNode;

    if (exprsEqual(leftFrac.denominator, rightFrac.denominator)) {
      return {
        type: 'fraction',
        numerator: {
          type: 'binary',
          operator: binaryNode.operator,
          left: cloneExpr(leftFrac.numerator),
          right: cloneExpr(rightFrac.numerator),
        },
        denominator: cloneExpr(leftFrac.denominator),
      };
    }
  }

  return null;
}

function exprsEqual(a: ExprNode, b: ExprNode): boolean {
  if (a.type !== b.type) return false;

  switch (a.type) {
    case 'variable':
      return b.type === 'variable' && a.name === b.name;
    case 'number':
      return b.type === 'number' && a.value === b.value;
    case 'binary':
      if (b.type !== 'binary') return false;
      return a.operator === b.operator &&
             exprsEqual(a.left, b.left) &&
             exprsEqual(a.right, b.right);
    case 'fraction':
      if (b.type !== 'fraction') return false;
      return exprsEqual(a.numerator, b.numerator) &&
             exprsEqual(a.denominator, b.denominator);
    case 'function':
      if (b.type !== 'function') return false;
      return a.name === b.name &&
             a.args.length === b.args.length &&
             a.args.every((arg, i) => exprsEqual(arg, b.args[i]));
    case 'equation':
      if (b.type !== 'equation') return false;
      return exprsEqual(a.left, b.left) &&
             exprsEqual(a.right, b.right);
    default:
      return false;
  }
}
