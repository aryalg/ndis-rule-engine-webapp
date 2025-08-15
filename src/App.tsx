import { useMemo, useState } from 'react'
import './App.css'
import { RULES } from './rules'
import { evaluateRuleset } from './engine'
import type { EvalContext, InputData, PlanManagement } from './types'

type FormState = {
  planManagement: PlanManagement
  providerRegistered: boolean
  category: string
  supportType: string
  unitPrice: string
  totalCost: string
  isDisabilityRelated: boolean
  isEffective: boolean
  isMainstreamResponsibility: boolean
  isEverydayLivingCost: boolean
  valueForMoney: boolean
  priceCap: string
}

const initialState: FormState = {
  planManagement: 'PLAN',
  providerRegistered: true,
  category: '',
  supportType: '',
  unitPrice: '',
  totalCost: '',
  isDisabilityRelated: true,
  isEffective: true,
  isMainstreamResponsibility: false,
  isEverydayLivingCost: false,
  valueForMoney: true,
  priceCap: ''
}

function toEvalContext(state: FormState): EvalContext {
  const input: InputData = {
    plan: { management: state.planManagement },
    provider: { isRegistered: state.providerRegistered },
    item: {
      category: state.category,
      supportType: state.supportType,
      unitPrice: Number(state.unitPrice || 0),
      totalCost: Number(state.totalCost || 0),
      isDisabilityRelated: state.isDisabilityRelated,
      isEffective: state.isEffective,
      isMainstreamResponsibility: state.isMainstreamResponsibility,
      isEverydayLivingCost: state.isEverydayLivingCost,
      valueForMoney: state.valueForMoney
    },
    lineItem: { priceCap: Number(state.priceCap || -1) }
  }
  return { ...input, mustFollowPriceLimits: false }
}

function Badge({ children, color }: { children: string; color: 'green' | 'red' | 'amber' }) {
  const styles: Record<typeof color, React.CSSProperties> = {
    green: { background: '#e6f7e9', color: '#0f6a2e', border: '1px solid #9ad5ae' },
    red: { background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f5b5b5' },
    amber: { background: '#fff7e6', color: '#8a4500', border: '1px solid #f6cf8d' }
  } as any
  return <span style={{ padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600, ...styles[color] }}>{children}</span>
}

export default function App() {
  const [state, setState] = useState<FormState>(initialState)

  const context = useMemo(() => toEvalContext(state), [state])
  const result = useMemo(() => evaluateRuleset(RULES, context), [context])

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>NDIS Can I Buy?</h1>
      <p style={{ marginTop: 0, color: '#555' }}>Enter details to see an eligibility decision according to the supplied rules.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Plan & Provider</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            <label>
              <div>Plan management</div>
              <select value={state.planManagement} onChange={e => setState(s => ({ ...s, planManagement: e.target.value as PlanManagement }))}>
                <option value="NDIA">NDIA managed</option>
                <option value="PLAN">Plan-managed</option>
                <option value="SELF">Self-managed</option>
              </select>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.providerRegistered} onChange={e => setState(s => ({ ...s, providerRegistered: e.target.checked }))} />
              Provider is NDIS-registered
            </label>
          </div>
        </div>

        <div style={{ border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Item</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            <label>
              <div>Category</div>
              <select value={state.category} onChange={e => setState(s => ({ ...s, category: e.target.value }))}>
                <option value="">Select...</option>
                <option value="EverydayLiving">EverydayLiving</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Entertainment">Entertainment</option>
                <option value="AssistiveTechnology">AssistiveTechnology</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              <div>Support type</div>
              <select value={state.supportType} onChange={e => setState(s => ({ ...s, supportType: e.target.value }))}>
                <option value="">Select...</option>
                <option value="BehaviourSupport">BehaviourSupport</option>
                <option value="SDA">SDA</option>
                <option value="RegulatedRestrictivePractice">RegulatedRestrictivePractice</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              <div>Unit price (A$)</div>
              <input type="number" value={state.unitPrice} onChange={e => setState(s => ({ ...s, unitPrice: e.target.value }))} />
            </label>
            <label>
              <div>Total cost (A$)</div>
              <input type="number" value={state.totalCost} onChange={e => setState(s => ({ ...s, totalCost: e.target.value }))} />
            </label>
            <label>
              <div>Line item price cap (A$)</div>
              <input type="number" value={state.priceCap} onChange={e => setState(s => ({ ...s, priceCap: e.target.value }))} />
            </label>
          </div>
        </div>

        <div style={{ gridColumn: '1 / span 2', border: '1px solid #eee', borderRadius: 10, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Reasonable & Necessary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.isDisabilityRelated} onChange={e => setState(s => ({ ...s, isDisabilityRelated: e.target.checked }))} />
              Disability-related need
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.isEffective} onChange={e => setState(s => ({ ...s, isEffective: e.target.checked }))} />
              Effective and beneficial
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.isMainstreamResponsibility} onChange={e => setState(s => ({ ...s, isMainstreamResponsibility: e.target.checked }))} />
              Mainstream responsibility
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.isEverydayLivingCost} onChange={e => setState(s => ({ ...s, isEverydayLivingCost: e.target.checked }))} />
              Everyday living cost
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={state.valueForMoney} onChange={e => setState(s => ({ ...s, valueForMoney: e.target.checked }))} />
              Value for money
            </label>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, border: '1px solid #eee', borderRadius: 10, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ marginBottom: 6, fontSize: 14, color: '#555' }}>Decision</div>
          {result.decision === 'DENY' && <Badge color="red">DENY</Badge>}
          {result.decision === 'ALLOW' && <Badge color="green">ALLOW</Badge>}
          {result.decision === 'ALLOW_WITH_CONDITIONS' && <Badge color="amber">ALLOW WITH CONDITIONS</Badge>}
        </div>
        <div style={{ fontSize: 12, color: '#666' }}>mustFollowPriceLimits: {String(result.context.mustFollowPriceLimits)}</div>
      </div>

      {result.reasons.length > 0 && (
        <div style={{ marginTop: 12, border: '1px dashed #f0c36d', background: '#fffaf0', padding: 12, borderRadius: 8 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Conditions / Notes</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {result.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <details style={{ marginTop: 16 }}>
        <summary>Decision log</summary>
        <div style={{ marginTop: 8 }}>
          {result.log.map((l, i) => (
            <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid #f2f2f2' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <code style={{ background: '#f6f8fa', padding: '2px 6px', borderRadius: 4 }}>{l.ruleId}</code>
                <span style={{ fontSize: 12, color: '#666' }}>{l.matched ? 'matched' : 'skipped'}</span>
                {l.decision && <Badge color={l.decision === 'DENY' ? 'red' : l.decision === 'CONTINUE' ? 'green' : 'amber'}>{l.decision}</Badge>}
              </div>
              {l.explain && <div style={{ marginLeft: 4, marginTop: 4, color: '#555' }}>{l.explain}</div>}
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}

