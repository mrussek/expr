export type ExprNode =
  | VariableNode
  | NumberNode
  | BinaryOpNode
  | FunctionNode
  | FractionNode
  | EquationNode;

export interface VariableNode {
  type: 'variable';
  name: string;
}

export interface NumberNode {
  type: 'number';
  value: number;
}

export interface BinaryOpNode {
  type: 'binary';
  operator: '+' | '-' | '*' | '/' | '^';
  left: ExprNode;
  right: ExprNode;
}

export interface FunctionNode {
  type: 'function';
  name: string;
  args: ExprNode[];
}

export interface FractionNode {
  type: 'fraction';
  numerator: ExprNode;
  denominator: ExprNode;
}

export interface EquationNode {
  type: 'equation';
  left: ExprNode;
  right: ExprNode;
}

export interface EquationState {
  equation: ExprNode;
  currentPath: number[];
  history: HistoryEntry[];
  historyIndex: number;
}

export interface HistoryEntry {
  equation: ExprNode;
  highlightPath: number[];
}
