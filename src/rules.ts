import type { RuleConfig } from './types';

// Provided ruleset from the user
export const RULES: RuleConfig = {
  version: '2025-07-01',
  priorityOfInterpretation: [
    'HardExclusion',
    'Legality',
    'MgmtRules',
    'PriceCap',
    'ATQuotes',
    'ReasonableNecessary',
  ],
  rules: [
    {
      id: 'HardExclusion.GeneralLivingCost',
      when: { in: [{ var: 'item.category' }, ['EverydayLiving', 'Lifestyle', 'Entertainment']] },
      decision: 'DENY',
      explain: 'General day-to-day living cost or lifestyle item is not an NDIS support.',
    },
    {
      id: 'Mgmt.NDIA.RequiresRegistered',
      when: { and: [{ '==': [{ var: 'plan.management' }, 'NDIA'] }, { '==': [{ var: 'provider.isRegistered' }, false] }] },
      decision: 'DENY',
      explain: 'NDIA-managed funds can only be used with registered providers.',
    },
    {
      id: 'Mgmt.PlanManaged.PriceLimitsApply',
      when: { '==': [{ var: 'plan.management' }, 'PLAN'] },
      effects: [{ set: 'mustFollowPriceLimits', to: true }],
    },
    {
      id: 'Mgmt.SelfManaged.NotSubjectToPriceLimits',
      when: { '==': [{ var: 'plan.management' }, 'SELF'] },
      effects: [{ set: 'mustFollowPriceLimits', to: false }],
    },
    {
      id: 'Supports.MustBeRegisteredRegardless',
      when: {
        and: [
          { in: [{ var: 'item.supportType' }, ['BehaviourSupport', 'SDA', 'RegulatedRestrictivePractice']] },
          { '==': [{ var: 'provider.isRegistered' }, false] },
        ],
      },
      decision: 'DENY',
      explain: 'This support type must be delivered by a registered provider.',
    },
    {
      id: 'Price.PriceCap',
      when: { and: [{ var: 'mustFollowPriceLimits' }, { '>=': [{ var: 'lineItem.priceCap' }, 0] }] },
      decision: { if: { '<=': [{ var: 'item.unitPrice' }, { var: 'lineItem.priceCap' }] }, then: 'CONTINUE', else: 'DENY' },
      explain: 'Unit price exceeds the NDIS price limit for this line item.',
    },
    {
      id: 'AT.TierAndQuotes',
      when: { '==': [{ var: 'item.category' }, 'AssistiveTechnology'] },
      decision: {
        switch: [
          { case: { '<': [{ var: 'item.totalCost' }, 1500] }, then: 'ALLOW_WITH_CONDITIONS' },
          {
            case: { and: [{ '>=': [{ var: 'item.totalCost' }, 1500] }, { '<=': [{ var: 'item.totalCost' }, 15000] }] },
            then: 'ALLOW_WITH_CONDITIONS',
          },
          { case: { '>': [{ var: 'item.totalCost' }, 15000] }, then: 'ALLOW_WITH_CONDITIONS' },
        ],
      },
      explain: 'Low<1500 (evidence, no quote). Mid 1,500–15,000 (evidence, no quote). High>15,000 (quote required).',
    },
    {
      id: 'RnN.Core',
      when: {
        and: [
          { var: 'item.isDisabilityRelated' },
          { var: 'item.isEffective' },
          { '!': { var: 'item.isMainstreamResponsibility' } },
          { '!': { var: 'item.isEverydayLivingCost' } },
          { var: 'item.valueForMoney' },
        ],
      },
      decision: 'CONTINUE',
      explain: 'Meets reasonable & necessary criteria.',
    },
  ],
  default: 'DENY',
};


