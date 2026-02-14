import { ExprNode } from './types';

// Tokenizer
type TokenType =
  | 'NUMBER'
  | 'IDENTIFIER'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'CDOT'
  | 'CARET'
  | 'EQUALS'
  | 'COMMA'
  | 'FRAC'
  | 'LEFT'
  | 'RIGHT'
  | 'EOF';

interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

class Tokenizer {
  private pos = 0;
  private input: string;

  constructor(input: string) {
    this.input = input.replace(/\s+/g, ''); // Remove whitespace
  }

  private peek(offset = 0): string {
    return this.input[this.pos + offset] || '';
  }

  private advance(count = 1): void {
    this.pos += count;
  }

  private readWhile(predicate: (char: string) => boolean): string {
    let result = '';
    while (this.pos < this.input.length && predicate(this.peek())) {
      result += this.peek();
      this.advance();
    }
    return result;
  }

  nextToken(): Token {
    if (this.pos >= this.input.length) {
      return { type: 'EOF', value: '', pos: this.pos };
    }

    const char = this.peek();
    const startPos = this.pos;

    // Numbers
    if (char >= '0' && char <= '9') {
      const value = this.readWhile((c) => (c >= '0' && c <= '9') || c === '.');
      return { type: 'NUMBER', value, pos: startPos };
    }

    // LaTeX commands
    if (char === '\\') {
      this.advance();
      const cmd = this.readWhile((c) => c >= 'a' && c <= 'z');

      switch (cmd) {
        case 'frac':
          return { type: 'FRAC', value: '\\frac', pos: startPos };
        case 'cdot':
          return { type: 'CDOT', value: '\\cdot', pos: startPos };
        case 'left':
          return { type: 'LEFT', value: '\\left', pos: startPos };
        case 'right':
          return { type: 'RIGHT', value: '\\right', pos: startPos };
        default:
          throw new Error(`Unknown LaTeX command: \\${cmd} at position ${startPos}`);
      }
    }

    // Single character tokens
    switch (char) {
      case '(':
        this.advance();
        return { type: 'LPAREN', value: '(', pos: startPos };
      case ')':
        this.advance();
        return { type: 'RPAREN', value: ')', pos: startPos };
      case '{':
        this.advance();
        return { type: 'LBRACE', value: '{', pos: startPos };
      case '}':
        this.advance();
        return { type: 'RBRACE', value: '}', pos: startPos };
      case '+':
        this.advance();
        return { type: 'PLUS', value: '+', pos: startPos };
      case '-':
        this.advance();
        return { type: 'MINUS', value: '-', pos: startPos };
      case '*':
        this.advance();
        return { type: 'STAR', value: '*', pos: startPos };
      case '^':
        this.advance();
        return { type: 'CARET', value: '^', pos: startPos };
      case '=':
        this.advance();
        return { type: 'EQUALS', value: '=', pos: startPos };
      case ',':
        this.advance();
        return { type: 'COMMA', value: ',', pos: startPos };
    }

    // Identifiers (variables and function names)
    if ((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z')) {
      const value = this.readWhile((c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));
      return { type: 'IDENTIFIER', value, pos: startPos };
    }

    throw new Error(`Unexpected character '${char}' at position ${this.pos}`);
  }
}

// Parser
class Parser {
  private tokens: Token[] = [];
  private current = 0;

  constructor(input: string) {
    const tokenizer = new Tokenizer(input);
    let token: Token;
    do {
      token = tokenizer.nextToken();
      this.tokens.push(token);
    } while (token.type !== 'EOF');
  }

  private peek(offset = 0): Token {
    return this.tokens[this.current + offset] || this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const token = this.tokens[this.current];
    if (token.type !== 'EOF') {
      this.current++;
    }
    return token;
  }

  private expect(type: TokenType): Token {
    const token = this.peek();
    if (token.type !== type) {
      throw new Error(`Expected ${type} but got ${token.type} at position ${token.pos}`);
    }
    return this.advance();
  }

  parse(): ExprNode {
    return this.parseEquation();
  }

  private parseEquation(): ExprNode {
    const left = this.parseExpression();

    if (this.peek().type === 'EQUALS') {
      this.advance(); // consume '='
      const right = this.parseExpression();
      return {
        type: 'equation',
        left,
        right,
      };
    }

    return left;
  }

  private parseExpression(): ExprNode {
    let left = this.parseTerm();

    while (this.peek().type === 'PLUS' || this.peek().type === 'MINUS') {
      const op = this.advance();
      const right = this.parseTerm();
      left = {
        type: 'binary',
        operator: op.type === 'PLUS' ? '+' : '-',
        left,
        right,
      };
    }

    return left;
  }

  private parseTerm(): ExprNode {
    let left = this.parseFactor();

    while (
      this.peek().type === 'STAR' ||
      this.peek().type === 'CDOT' ||
      this.peek().type === 'FRAC'
    ) {
      if (this.peek().type === 'FRAC') {
        // Handle implicit multiplication with fractions: a\frac{x}{b} -> a * frac
        const right = this.parseFactor();
        left = {
          type: 'binary',
          operator: '*',
          left,
          right,
        };
      } else {
        this.advance(); // consume operator
        const right = this.parseFactor();
        left = {
          type: 'binary',
          operator: '*',
          left,
          right,
        };
      }
    }

    return left;
  }

  private parseFactor(): ExprNode {
    let base = this.parsePrimary();

    if (this.peek().type === 'CARET') {
      this.advance(); // consume '^'
      const exponent = this.parsePrimary();
      base = {
        type: 'binary',
        operator: '^',
        left: base,
        right: exponent,
      };
    }

    return base;
  }

  private parsePrimary(): ExprNode {
    const token = this.peek();

    // Numbers
    if (token.type === 'NUMBER') {
      this.advance();
      return {
        type: 'number',
        value: parseFloat(token.value),
      };
    }

    // Fractions
    if (token.type === 'FRAC') {
      this.advance(); // consume '\frac'
      this.expect('LBRACE');
      const numerator = this.parseExpression();
      this.expect('RBRACE');
      this.expect('LBRACE');
      const denominator = this.parseExpression();
      this.expect('RBRACE');
      return {
        type: 'fraction',
        numerator,
        denominator,
      };
    }

    // Parentheses (including \left( and \right))
    if (token.type === 'LEFT') {
      this.advance(); // consume '\left'
      this.expect('LPAREN');
      const expr = this.parseExpression();
      this.expect('RIGHT');
      this.expect('RPAREN');
      return expr;
    }

    if (token.type === 'LPAREN') {
      this.advance(); // consume '('
      const expr = this.parseExpression();
      this.expect('RPAREN');
      return expr;
    }

    // Identifiers (variables or functions)
    if (token.type === 'IDENTIFIER') {
      const name = token.value;
      this.advance();

      // Check if it's a function call
      if (this.peek().type === 'LPAREN') {
        this.advance(); // consume '('
        const args: ExprNode[] = [];

        if (this.peek().type !== 'RPAREN') {
          args.push(this.parseExpression());
          while (this.peek().type === 'COMMA') {
            this.advance(); // consume ','
            args.push(this.parseExpression());
          }
        }

        this.expect('RPAREN');
        return {
          type: 'function',
          name,
          args,
        };
      }

      // It's a variable
      return {
        type: 'variable',
        name,
      };
    }

    throw new Error(`Unexpected token ${token.type} at position ${token.pos}`);
  }
}

export function parseLatex(input: string): ExprNode {
  const parser = new Parser(input);
  return parser.parse();
}
