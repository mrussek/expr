import { ExprNode } from './types';

export function toLatex(expr: ExprNode, highlightPath: number[] = [], currentPath: number[] = []): string {
  const isHighlighted = pathsEqual(highlightPath, currentPath);

  let latex = toLatexInner(expr, highlightPath, currentPath);

  if (isHighlighted) {
    latex = `\\boxed{${latex}}`;
  }

  return latex;
}

function pathsEqual(path1: number[], path2: number[]): boolean {
  if (path1.length !== path2.length) return false;
  return path1.every((val, idx) => val === path2[idx]);
}

function toLatexInner(expr: ExprNode, highlightPath: number[], currentPath: number[]): string {
  switch (expr.type) {
    case 'variable':
      return expr.name;

    case 'number':
      return expr.value.toString();

    case 'binary': {
      const leftLatex = toLatex(expr.left, highlightPath, [...currentPath, 0]);
      const rightLatex = toLatex(expr.right, highlightPath, [...currentPath, 1]);

      switch (expr.operator) {
        case '+':
          return `${leftLatex} + ${rightLatex}`;
        case '-':
          return `${leftLatex} - ${rightLatex}`;
        case '*':
          return `${wrapIfNeeded(expr.left, leftLatex)} \\cdot ${wrapIfNeeded(expr.right, rightLatex)}`;
        case '/':
          return `\\frac{${leftLatex}}{${rightLatex}}`;
        case '^':
          return `{${leftLatex}}^{${rightLatex}}`;
        default:
          return '';
      }
    }

    case 'fraction': {
      const numLatex = toLatex(expr.numerator, highlightPath, [...currentPath, 0]);
      const denomLatex = toLatex(expr.denominator, highlightPath, [...currentPath, 1]);
      return `\\frac{${numLatex}}{${denomLatex}}`;
    }

    case 'function': {
      const argsLatex = expr.args
        .map((arg, idx) => toLatex(arg, highlightPath, [...currentPath, idx]))
        .join(', ');
      return `${expr.name}(${argsLatex})`;
    }

    case 'equation': {
      const leftLatex = toLatex(expr.left, highlightPath, [...currentPath, 0]);
      const rightLatex = toLatex(expr.right, highlightPath, [...currentPath, 1]);
      return `${leftLatex} = ${rightLatex}`;
    }

    default:
      return '';
  }
}

function wrapIfNeeded(expr: ExprNode, latex: string): string {
  if (expr.type === 'binary' && (expr.operator === '+' || expr.operator === '-')) {
    return `(${latex})`;
  }
  return latex;
}
