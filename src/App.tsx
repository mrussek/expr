import { useState, useEffect } from 'react';
import { ExprNode, EquationState } from './types';
import { getNodeAtPath, getParentPath, getChildPath, getSiblingPath, replaceNodeAtPath, getChildren } from './exprTree';
import { canCommute, commuteOperands, canDistribute, distribute, canFactor, factor } from './operations';
import { toLatex } from './toLatex';
import { KatexRenderer } from './KatexRenderer';
import { parseLatex } from './parser';
import './App.css';

function App() {
  const [latexInput, setLatexInput] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);

  const [state, setState] = useState<EquationState>(() => {
    const initialEquation: ExprNode = {
      type: 'equation',
      left: {
        type: 'function',
        name: 'f',
        args: [{ type: 'variable', name: 'x' }],
      },
      right: {
        type: 'binary',
        operator: '*',
        left: { type: 'variable', name: 'a' },
        right: {
          type: 'binary',
          operator: '+',
          left: {
            type: 'fraction',
            numerator: { type: 'variable', name: 'x' },
            denominator: { type: 'variable', name: 'b' },
          },
          right: {
            type: 'fraction',
            numerator: { type: 'variable', name: 'y' },
            denominator: { type: 'variable', name: 'b' },
          },
        },
      },
    };

    return {
      equation: initialEquation,
      currentPath: [],
      history: [],
      historyIndex: -1,
    };
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Get the expression we're currently viewing
      const viewingHistory = state.historyIndex >= 0;
      const currentExpr = viewingHistory
        ? state.history[state.historyIndex].equation
        : state.equation;
      const currentNode = getNodeAtPath(currentExpr, state.currentPath);
      if (!currentNode) return;

      let handled = true;

      switch (e.key) {
        case 'K': {
          // Shift+K: go back in history
          if (state.historyIndex < state.history.length - 1) {
            setState((s) => ({ ...s, historyIndex: s.historyIndex + 1 }));
          }
          break;
        }

        case 'J': {
          // Shift+J: go forward in history
          if (state.historyIndex > -1) {
            setState((s) => ({ ...s, historyIndex: s.historyIndex - 1 }));
          }
          break;
        }

        case 'k': {
          const parentPath = getParentPath(state.currentPath);
          if (parentPath !== null) {
            setState((s) => ({ ...s, currentPath: parentPath }));
          }
          break;
        }

        case 'j': {
          const children = getChildren(currentNode);
          if (children.length > 0) {
            setState((s) => ({ ...s, currentPath: getChildPath(s.currentPath, 0) }));
          }
          break;
        }

        case 'h': {
          const leftSibling = getSiblingPath(currentExpr, state.currentPath, 'left');
          if (leftSibling) {
            setState((s) => ({ ...s, currentPath: leftSibling }));
          }
          break;
        }

        case 'l': {
          const rightSibling = getSiblingPath(currentExpr, state.currentPath, 'right');
          if (rightSibling) {
            setState((s) => ({ ...s, currentPath: rightSibling }));
          }
          break;
        }

        case 'c': {
          // Only allow operations when viewing current expression
          if (state.historyIndex !== -1) break;

          if (canCommute(currentNode)) {
            const newNode = commuteOperands(currentNode);
            if (newNode) {
              setState((s) => ({
                ...s,
                history: [
                  ...s.history,
                  { equation: s.equation, highlightPath: s.currentPath },
                ],
                equation: replaceNodeAtPath(s.equation, s.currentPath, newNode),
                historyIndex: -1,
              }));
            }
          }
          break;
        }

        case 'd': {
          // Only allow operations when viewing current expression
          if (state.historyIndex !== -1) break;

          if (canDistribute(currentNode)) {
            const newNode = distribute(currentNode);
            if (newNode) {
              setState((s) => ({
                ...s,
                history: [
                  ...s.history,
                  { equation: s.equation, highlightPath: s.currentPath },
                ],
                equation: replaceNodeAtPath(s.equation, s.currentPath, newNode),
                historyIndex: -1,
              }));
            }
          }
          break;
        }

        case 'f': {
          // Only allow operations when viewing current expression
          if (state.historyIndex !== -1) break;

          if (canFactor(currentNode)) {
            const newNode = factor(currentNode);
            if (newNode) {
              setState((s) => ({
                ...s,
                history: [
                  ...s.history,
                  { equation: s.equation, highlightPath: s.currentPath },
                ],
                equation: replaceNodeAtPath(s.equation, s.currentPath, newNode),
                historyIndex: -1,
              }));
            }
          }
          break;
        }

        default:
          handled = false;
      }

      if (handled) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state]);

  const handleParseLatex = () => {
    try {
      const parsed = parseLatex(latexInput);
      setState({
        equation: parsed,
        currentPath: [],
        history: [],
        historyIndex: -1,
      });
      setParseError(null);
    } catch (error) {
      setParseError(error instanceof Error ? error.message : 'Parse error');
    }
  };

  // Determine what to display based on historyIndex
  const viewingHistory = state.historyIndex >= 0;
  const displayExpr = viewingHistory
    ? state.history[state.historyIndex].equation
    : state.equation;

  return (
    <div className="app">
      <div className="container">
        <h1>Expr</h1>

        <div className="input-section">
          <h3>Load LaTeX Expression</h3>
          <div className="input-row">
            <input
              type="text"
              value={latexInput}
              onChange={(e) => setLatexInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleParseLatex();
                }
              }}
              placeholder="e.g., f(x) = a(\frac{x}{b} + \frac{y}{b})"
              className="latex-input"
            />
            <button onClick={handleParseLatex} className="parse-button">
              Load
            </button>
          </div>
          {parseError && <div className="parse-error">{parseError}</div>}
        </div>

        <div className="editor">
          <div className="history">
            {state.history.map((entry, idx) => {
              const isViewing = state.historyIndex === state.history.length - 1 - idx;
              return (
                <div
                  key={idx}
                  className={`history-line ${isViewing ? 'viewing' : ''}`}
                >
                  <KatexRenderer
                    latex={toLatex(entry.equation, isViewing ? state.currentPath : entry.highlightPath)}
                  />
                </div>
              );
            })}
          </div>
          <div className={`current-expression ${!viewingHistory ? 'viewing' : ''}`}>
            <KatexRenderer
              latex={toLatex(displayExpr, state.currentPath)}
            />
          </div>
        </div>
        <div className="help">
          <h3>Keybindings</h3>
          <ul>
            <li><kbd>k</kbd> - Move up to parent</li>
            <li><kbd>j</kbd> - Move down to first child</li>
            <li><kbd>h</kbd> - Move to left sibling</li>
            <li><kbd>l</kbd> - Move to right sibling</li>
            <li><kbd>Shift</kbd>+<kbd>K</kbd> - Go back in history</li>
            <li><kbd>Shift</kbd>+<kbd>J</kbd> - Go forward in history</li>
            <li><kbd>c</kbd> - Commute operands (if applicable)</li>
            <li><kbd>d</kbd> - Distribute (if applicable)</li>
            <li><kbd>f</kbd> - Factor out common term (if applicable)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;
