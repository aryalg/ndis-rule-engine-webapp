import { evaluateExpression } from './jsonLogic';
import type { EvalContext, EvaluationLogEntry, EvaluationResult, Rule, RuleConfig, DecisionString } from './types';

function applyEffects(context: EvalContext, effects: Rule['effects']): void {
  if (!effects) return;
  for (const effect of effects) {
    if (!effect.set) continue;
    // Only support top-level boolean flag for now
    if (effect.set === 'mustFollowPriceLimits') {
      context.mustFollowPriceLimits = Boolean(effect.to);
    }
  }
}

type IfDecision = { if: unknown; then: DecisionString; else: DecisionString };
type SwitchDecision = { switch: Array<{ case: unknown; then: DecisionString }> };

function isIfDecision(decision: unknown): decision is IfDecision {
  return (
    typeof decision === 'object' &&
    decision !== null &&
    'if' in (decision as Record<string, unknown>) &&
    'then' in (decision as Record<string, unknown>) &&
    'else' in (decision as Record<string, unknown>)
  );
}

function isSwitchDecision(decision: unknown): decision is SwitchDecision {
  return (
    typeof decision === 'object' &&
    decision !== null &&
    'switch' in (decision as Record<string, unknown>) &&
    Array.isArray((decision as Record<string, unknown>).switch)
  );
}

function resolveDecision(decision: Rule['decision'], context: EvalContext): DecisionString | null {
  if (!decision) return null;
  if (typeof decision === 'string') return decision as DecisionString;

  if (isIfDecision(decision)) {
    const cond = Boolean(
      evaluateExpression(decision.if as unknown as import('./jsonLogic').Expression, context)
    );
    return cond ? decision.then : decision.else;
  }

  if (isSwitchDecision(decision)) {
    for (const entry of decision.switch) {
      if (evaluateExpression(entry.case as unknown as import('./jsonLogic').Expression, context)) {
        return entry.then;
      }
    }
    return null;
  }

  return null;
}

export function evaluateRuleset(config: RuleConfig, input: EvalContext): EvaluationResult {
  const context: EvalContext = { ...input };
  const log: EvaluationLogEntry[] = [];
  const reasons: string[] = [];

  for (const rule of config.rules) {
    const matched = Boolean(
      evaluateExpression(rule.when as unknown as import('./jsonLogic').Expression, context)
    );
    if (!matched) {
      log.push({ ruleId: rule.id, matched: false });
      continue;
    }

    // Apply effects first
    applyEffects(context, rule.effects);

    const decision = resolveDecision(rule.decision, context);
    if (decision) {
      log.push({ ruleId: rule.id, matched: true, decision, explain: rule.explain });
      if (decision === 'DENY') {
        if (rule.explain) reasons.push(rule.explain);
        return { decision: 'DENY', reasons, log, context };
      }
      if (decision === 'ALLOW_WITH_CONDITIONS') {
        if (rule.explain) reasons.push(rule.explain);
        // Do not short-circuit; allow earlier hard denials to win, otherwise collect conditions
        continue;
      }
      // CONTINUE means keep evaluating
      continue;
    }

    // If no explicit decision but effects ran, continue
    log.push({ ruleId: rule.id, matched: true });
  }

  // If we reached here without DENY and have conditions, allow with conditions
  if (reasons.length > 0) {
    return { decision: 'ALLOW_WITH_CONDITIONS', reasons, log, context };
  }

  // Fallback to default
  const fallback = String(config.default || 'DENY').toUpperCase();
  if (fallback === 'DENY') {
    return { decision: 'DENY', reasons: [], log, context };
  }
  if (fallback === 'ALLOW') {
    return { decision: 'ALLOW', reasons: [], log, context };
  }
  if (fallback === 'ALLOW_WITH_CONDITIONS') {
    return { decision: 'ALLOW_WITH_CONDITIONS', reasons: [], log, context };
  }
  return { decision: 'DENY', reasons: [], log, context };
}


