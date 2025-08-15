export type PlanManagement = 'NDIA' | 'PLAN' | 'SELF';

export type InputData = {
  plan: {
    management: PlanManagement;
  };
  provider: {
    isRegistered: boolean;
  };
  item: {
    category:
      | 'EverydayLiving'
      | 'Lifestyle'
      | 'Entertainment'
      | 'AssistiveTechnology'
      | string;
    supportType:
      | 'BehaviourSupport'
      | 'SDA'
      | 'RegulatedRestrictivePractice'
      | string;
    unitPrice: number;
    totalCost: number;
    isDisabilityRelated: boolean;
    isEffective: boolean;
    isMainstreamResponsibility: boolean;
    isEverydayLivingCost: boolean;
    valueForMoney: boolean;
  };
  lineItem: {
    priceCap: number;
  };
};

export type EvalContext = InputData & {
  mustFollowPriceLimits: boolean;
};

export type RuleEffect = {
  set: string; // path, e.g., 'mustFollowPriceLimits'
  to: unknown;
};

export type DecisionString = 'DENY' | 'CONTINUE' | 'ALLOW_WITH_CONDITIONS';

export type RuleDecision =
  | DecisionString
  | {
      if: unknown;
      then: DecisionString;
      else: DecisionString;
    }
  | {
      switch: Array<{
        case: unknown;
        then: DecisionString;
      }>;
    };

export type Rule = {
  id: string;
  when: unknown;
  decision?: RuleDecision;
  effects?: RuleEffect[];
  explain?: string;
};

export type RuleConfig = {
  version: string;
  priorityOfInterpretation: string[];
  rules: Rule[];
  default: DecisionString | 'ALLOW' | 'BLOCK' | 'REJECT' | string;
};

export type EvaluationLogEntry = {
  ruleId: string;
  matched: boolean;
  decision?: DecisionString;
  explain?: string;
};

export type EvaluationResult = {
  decision: 'ALLOW' | 'ALLOW_WITH_CONDITIONS' | 'DENY';
  reasons: string[];
  log: EvaluationLogEntry[];
  context: EvalContext;
};

