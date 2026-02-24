import { useMemo, useState } from 'react'

const TYPES = [
  'Site Safety Walkthrough',
  'Fire Safety Inspection',
  'Chemical Hazard Assessment',
  'PPE Compliance Check',
  'Toolbox Talk',
  'SIF Checklist'
]

const DEFAULT_ITEMS = [
  { category: 'Planning', item: 'Task scope and area are clearly understood', risk: 'medium' },
  { category: 'Controls', item: 'Critical controls are in place before work starts', risk: 'high' },
  { category: 'People', item: 'People are competent and briefed', risk: 'medium' },
  { category: 'Equipment', item: 'Tools and equipment are fit for use', risk: 'medium' },
  { category: 'Housekeeping', item: 'Walkways and work area are clear', risk: 'low' },
  { category: 'Emergency', item: 'Emergency equipment is accessible', risk: 'high' },
]

function score(items) {
  const pass = items.filter(i => i.status === 'pass').length
  const fail = items.filter(i => i.status === 'fail').length
  return pass + fail ? Math.round((pass / (pass + fail)) * 100) : 0
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [customs, setCustoms] = useState([])
  const [draftName, setDraftName] = useState('')
  const [draftItems, setDraftItems] = useState(DEFAULT_ITEMS)
  const [run, setRun] = useState(null)
  const [history, setHistory] = useState([])

  const allTypes = [...TYPES, ...customs.map(c => c.name)]
  const stats = useMemo(() => {
    const total = history.length
    const avg = total ? Math.round(history.reduce((a, r) => a + r.score, 0) / total) : 0
    const fails = history.reduce((a, r) => a + r.items.filter(i => i.status === 'fail').length, 0)
    return { total, avg, fails }
  }, [history])

  const startRun = (type) => {
    const template = customs.find(c => c.name === type)
    const items = (template ? template.items : DEFAULT_ITEMS).map((x, idx) => ({
      id: idx + 1,
      ...x,
      status: 'pending',
      note: ''
    }))
    setRun({ id: Date.now(), type, location: '', auditor: '', items, startedAt: new Date().toISOString() })
    setTab('field')
  }

  const completeRun = () => {
    const record = { ...run, completedAt: new Date().toISOString(), score: score(run.items) }
    setHistory([record, ...history])
    setRun(record)
    setTab('results')
  }

  const card = (children) => <div className="card">{children}</div>

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="brand">SafeCheck</div>
          <div className="sub">Vercel-ready demo · checklists + field workflow + dashboard</div>
        </div>
        <nav className="tabs">
          {['dashboard', 'run', 'studio', 'analytics'].map(t => (
            <button key={t} className={tab === t ? 'tab active' : 'tab'} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </nav>
      </header>

      {tab === 'dashboard' && (
        <div className="grid two">
          {card(
            <>
              <h2>Dashboard</h2>
              <p className="muted">Quick overview of checklist activity and performance.</p>
              <div className="kpis">
                <div><span>Total runs</span><strong>{stats.total}</strong></div>
                <div><span>Avg score</span><strong>{stats.avg}%</strong></div>
                <div><span>Failed checks</span><strong>{stats.fails}</strong></div>
              </div>
              <div className="actions-row">
                <button className="btn primary" onClick={() => setTab('run')}>Run Checklist</button>
                <button className="btn" onClick={() => setTab('studio')}>Create Checklist</button>
              </div>
            </>
          )}

          {card(
            <>
              <h2>Recent records</h2>
              {history.length === 0 ? <p className="muted">No records yet.</p> : (
                <div className="list">
                  {history.slice(0, 6).map(r => (
                    <button className="record" key={r.id} onClick={() => { setRun(r); setTab('results') }}>
                      <div>
                        <strong>{r.type}</strong>
                        <div className="muted small">{new Date(r.completedAt).toLocaleString()}</div>
                      </div>
                      <span className="pill">{r.score}%</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'run' && (
        <div className="grid two">
          {card(
            <>
              <h2>Run Checklist</h2>
              <p className="muted">Select a checklist type to start a field workflow.</p>
              <div className="list">
                {allTypes.map(type => (
                  <button key={type} className="record" onClick={() => startRun(type)}>
                    <div><strong>{type}</strong></div>
                    <span className="pill">Start</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {card(
            <>
              <h2>Notes for Vercel</h2>
              <ul className="muted">
                <li>Static Vite React app</li>
                <li>No backend required for demo mode</li>
                <li>You can add API routes later under <code>/api</code></li>
              </ul>
            </>
          )}
        </div>
      )}

      {tab === 'studio' && (
        <div className="grid two">
          {card(
            <>
              <h2>Create Checklist</h2>
              <label className="label">Template name</label>
              <input className="input" value={draftName} onChange={e => setDraftName(e.target.value)} placeholder="e.g. Work at Height Supervisor Check" />
              <div className="list" style={{ marginTop: 12 }}>
                {draftItems.map((it, idx) => (
                  <div className="row" key={idx}>
                    <div>
                      <strong>{it.category}</strong>
                      <div className="muted small">{it.item}</div>
                    </div>
                    <span className="pill">{it.risk}</span>
                  </div>
                ))}
              </div>
              <div className="actions-row">
                <button
                  className="btn primary"
                  onClick={() => {
                    if (!draftName.trim()) return
                    setCustoms([{ name: draftName.trim(), items: draftItems }, ...customs.filter(c => c.name !== draftName.trim())])
                    setDraftName('')
                    setTab('run')
                  }}
                >Save Template</button>
              </div>
            </>
          )}
          {card(
            <>
              <h2>Saved templates</h2>
              {customs.length === 0 ? <p className="muted">No custom templates yet.</p> : (
                <div className="list">
                  {customs.map(c => (
                    <button key={c.name} className="record" onClick={() => startRun(c.name)}>
                      <div>
                        <strong>{c.name}</strong>
                        <div className="muted small">{c.items.length} items</div>
                      </div>
                      <span className="pill">Run</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'field' && run && (
        <div className="card">
          <div className="field-head">
            <div>
              <h2>{run.type}</h2>
              <p className="muted">Answer all items, then complete checklist.</p>
            </div>
            <button className="btn" onClick={() => setTab('run')}>Back</button>
          </div>
          <div className="meta-grid">
            <input className="input" placeholder="Location / Area" value={run.location || ''} onChange={e => setRun({ ...run, location: e.target.value })} />
            <input className="input" placeholder="Auditor / Facilitator" value={run.auditor || ''} onChange={e => setRun({ ...run, auditor: e.target.value })} />
          </div>
          <div className="list">
            {run.items.map(item => (
              <div className="check-item" key={item.id}>
                <div className="check-top">
                  <div>
                    <div className="muted small">{item.category} · {item.risk}</div>
                    <strong>{item.item}</strong>
                  </div>
                  <div className="btn-group">
                    {['pass', 'fail', 'na'].map(s => (
                      <button
                        key={s}
                        className={item.status === s ? 'btn tiny primary' : 'btn tiny'}
                        onClick={() => setRun({ ...run, items: run.items.map(i => i.id === item.id ? { ...i, status: s } : i) })}
                      >{s.toUpperCase()}</button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Observation / note"
                  value={item.note}
                  onChange={e => setRun({ ...run, items: run.items.map(i => i.id === item.id ? { ...i, note: e.target.value } : i) })}
                />
              </div>
            ))}
          </div>
          <div className="actions-row">
            <button className="btn" onClick={() => setTab('run')}>Cancel</button>
            <button
              className="btn primary"
              disabled={run.items.some(i => i.status === 'pending')}
              onClick={completeRun}
            >Complete Checklist</button>
          </div>
        </div>
      )}

      {tab === 'results' && run && (
        <div className="grid two">
          {card(
            <>
              <h2>Checklist Report</h2>
              <div className="kpis">
                <div><span>Type</span><strong>{run.type}</strong></div>
                <div><span>Score</span><strong>{run.score}%</strong></div>
                <div><span>Fails</span><strong>{run.items.filter(i => i.status === 'fail').length}</strong></div>
              </div>
              <p className="muted small">{run.location || 'No location'} · {run.auditor || 'No auditor'} · {new Date(run.completedAt || Date.now()).toLocaleString()}</p>
              <div className="actions-row">
                <button className="btn" onClick={() => window.print()}>Print</button>
                <button className="btn primary" onClick={() => setTab('dashboard')}>Back to Dashboard</button>
              </div>
            </>
          )}
          {card(
            <>
              <h2>Failed checks</h2>
              {run.items.filter(i => i.status === 'fail').length === 0 ? (
                <p className="muted">No failed checks.</p>
              ) : (
                <div className="list">
                  {run.items.filter(i => i.status === 'fail').map(i => (
                    <div className="row" key={i.id}>
                      <div>
                        <strong>{i.item}</strong>
                        <div className="muted small">{i.category} · {i.risk}</div>
                        {i.note && <div className="small">Note: {i.note}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="card">
          <h2>Smart Dashboards (demo)</h2>
          <p className="muted">This page can be extended with charts/API data later. The demo currently summarizes local checklist history.</p>
          <div className="kpis">
            <div><span>Total runs</span><strong>{stats.total}</strong></div>
            <div><span>Average score</span><strong>{stats.avg}%</strong></div>
            <div><span>Failed checks</span><strong>{stats.fails}</strong></div>
          </div>
          <div className="list">
            {history.map(r => (
              <div key={r.id} className="row">
                <div>
                  <strong>{r.type}</strong>
                  <div className="muted small">{new Date(r.completedAt).toLocaleString()}</div>
                </div>
                <span className="pill">{r.score}%</span>
              </div>
            ))}
            {history.length === 0 && <p className="muted">No data yet. Run a checklist to populate dashboards.</p>}
          </div>
        </div>
      )}
    </div>
  )
}