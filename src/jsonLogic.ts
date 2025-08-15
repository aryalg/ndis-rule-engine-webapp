// Minimal JSON-logic style evaluator to support the operators used in rules
// Supports: var, and, or, !, ==, <=, >=, <, >, in

import type { EvalContext } from './types';

type JSONLogicValue = unknown;

function getByPath(obj: Record<string, unknown> | null | undefined, path: string): unknown {
  if (!path) return undefined;
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export type Expression =
  | null
  | number
  | string
  | boolean
  | Expression[]
  | { [op: string]: unknown };

export function evaluateExpression(expr: Expression, ctx: EvalContext): JSONLogicValue {
  // Primitive literal
  if (expr === null || typeof expr !== 'object' || Array.isArray(expr)) {
    // Arrays are used as literal arrays in this ruleset
    return expr;
  }

  // Single-key object operator
  const entries = Object.entries(expr as Record<string, unknown>);
  if (entries.length !== 1) return false;
  const [[op, value]] = entries as [string, unknown][];

  switch (op) {
    case 'var': {
      if (typeof value !== 'string') return undefined;
      return getByPath(ctx, value);
    }
    case '!': {
      return !toBoolean(evaluateExpression(value as Expression, ctx));
    }
    case 'and': {
      if (!Array.isArray(value)) return false;
      for (const v of value as Expression[]) {
        if (!toBoolean(evaluateExpression(v, ctx))) return false;
      }
      return true;
    }
    case 'or': {
      if (!Array.isArray(value)) return false;
      for (const v of value as Expression[]) {
        if (toBoolean(evaluateExpression(v, ctx))) return true;
      }
      return false;
    }
    case '==': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [a, b] = value as [Expression, Expression];
      return evaluateExpression(a, ctx) === evaluateExpression(b, ctx);
    }
    case '<=': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [a, b] = value as [Expression, Expression];
      return toNumber(evaluateExpression(a, ctx)) <= toNumber(evaluateExpression(b, ctx));
    }
    case '>=': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [a, b] = value as [Expression, Expression];
      return toNumber(evaluateExpression(a, ctx)) >= toNumber(evaluateExpression(b, ctx));
    }
    case '<': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [a, b] = value as [Expression, Expression];
      return toNumber(evaluateExpression(a, ctx)) < toNumber(evaluateExpression(b, ctx));
    }
    case '>': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [a, b] = value as [Expression, Expression];
      return toNumber(evaluateExpression(a, ctx)) > toNumber(evaluateExpression(b, ctx));
    }
    case 'in': {
      if (!Array.isArray(value) || value.length !== 2) return false;
      const [needleExpr, haystackExpr] = value as [Expression, Expression];
      const needle = evaluateExpression(needleExpr, ctx);
      const haystack = evaluateExpression(haystackExpr, ctx);
      if (Array.isArray(haystack)) {
        return (haystack as unknown[]).includes(needle as never);
      }
      if (typeof haystack === 'string' && typeof needle === 'string') {
        return haystack.includes(needle);
      }
      return false;
    }
    default: {
      // Unknown operator: treat as false
      return false;
    }
  }
}

function toBoolean(v: unknown): boolean {
  return !!v;
}

function toNumber(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}


