import { useState } from 'react';
import { Target, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../lib/api';

interface FitResult {
  brand_id: string; brand_name: string; match_score: number;
  checks: Record<string,string>;
  reasoning: string[];
  competitor_displacements: Array<{company_name:string;capability:string;score:number}>;
}

const CHECK_ICONS: Record<string, React.ReactNode> = {
  pass: <CheckCircle className="w-3.5 h-3.5" style={{color:'#4A8C5C'}}/>,
  fail: <XCircle className="w-3.5 h-3.5" style={{color:'#C94040'}}/>,
  partial: <AlertCircle className="w-3.5 h-3.5" style={{color:'#B8952A'}}/>,
  unknown: <AlertCircle className="w-3.5 h-3.5" style={{color:'#888'}}/>,
};

function ScoreRing({ score }: { score: number }) {
  const r = 28; const circ = 2*Math.PI*r;
  const pct = (score/100)*circ;
  const color = score >= 75 ? '#B8952A' : score >= 50 ? '#3A6B8C' : '#C94040';
  return (
    <div className="relative flex-shrink-0" style={{width:72,height:72}}>
      <svg width="72" height="72" style={{transform:'rotate(-90deg)'}}>
        <circle cx="36" cy="36" r={r} fill="none" stroke="#2A2A2A" strokeWidth="4"/>
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${pct} ${circ-pct}`} strokeLinecap="round"/>
      </svg>
      <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
        <span className="text-lg font-bold font-mono" style={{color}}>{score}</span>
        <span className="text-[8px]" style={{color:'#888'}}>match</span>
      </div>
    </div>
  );
}

export default function FitEngine() {
  const [form, setForm] = useState({
    project_type: '', region: '', max_visible_frame_mm: 30, max_u_value: 1.2,
    budget_tier: 'premium', glass_sqft: 500,
    require_passivhaus: false, require_nfrc: false, require_motorized: false, require_custom_sizing: false,
  });
  const [results, setResults] = useState<FitResult[]|null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setLoading(true); setError(''); setResults(null);
    try {
      const res = await api.post<{data:FitResult[]}>('/fit', form);
      setResults(res.data || []);
    } catch(e:any) {
      setError(e.message || 'Request failed');
    } finally { setLoading(false); }
  };

  const set = (k: string, v: any) => setForm(f=>({...f,[k]:v}));

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Deal Fit Engine</h1>
          <p className="typo-caption mt-1">Match your project requirements to the right Cooritalia brand</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Form */}
        <div className="card p-6 space-y-4">
          <h3 className="typo-h3" style={{color:'#E8E8E8'}}>Project Requirements</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="typo-label block mb-1">Project Type</label>
              <select className="filter-select w-full text-xs" value={form.project_type} onChange={e=>set('project_type',e.target.value)}>
                <option value="">Any</option>
                {['residential','commercial','hospitality','cultural'].map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="typo-label block mb-1">Region</label>
              <select className="filter-select w-full text-xs" value={form.region} onChange={e=>set('region',e.target.value)}>
                <option value="">Any</option>
                {['north_america','emea','apac','latam'].map(r=><option key={r} value={r}>{r.replace(/_/g,' ')}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="typo-label block mb-1">Max Visible Frame: <span style={{color:'#B8952A',fontFamily:'monospace'}}>{form.max_visible_frame_mm}mm</span></label>
            <input type="range" min={10} max={60} step={1} value={form.max_visible_frame_mm}
              onChange={e=>set('max_visible_frame_mm',+e.target.value)}
              className="w-full accent-[#B8952A]" style={{accentColor:'#B8952A'}}/>
            <div className="flex justify-between text-[9px]" style={{color:'#666'}}><span>10mm (ultra-slim)</span><span>60mm (standard)</span></div>
          </div>

          <div>
            <label className="typo-label block mb-1">Max U-value: <span style={{color:'#3A6B8C',fontFamily:'monospace'}}>{form.max_u_value.toFixed(1)} W/m²K</span></label>
            <input type="range" min={0.5} max={3.0} step={0.1} value={form.max_u_value}
              onChange={e=>set('max_u_value',+e.target.value)}
              className="w-full" style={{accentColor:'#3A6B8C'}}/>
            <div className="flex justify-between text-[9px]" style={{color:'#666'}}><span>0.5 (Passivhaus)</span><span>3.0 (standard)</span></div>
          </div>

          <div>
            <label className="typo-label block mb-2">Budget Tier</label>
            <div className="flex gap-2">
              {['ultra_premium','premium','mid_premium'].map(t=>(
                <button key={t} onClick={()=>set('budget_tier',t)}
                  className="flex-1 py-1.5 rounded text-xs transition-all"
                  style={{
                    background: form.budget_tier===t ? 'rgba(184,149,42,0.2)' : '#1C1C1C',
                    border: form.budget_tier===t ? '1px solid #B8952A' : '1px solid #2A2A2A',
                    color: form.budget_tier===t ? '#B8952A' : '#888',
                  }}>
                  {t.replace(/_/g,' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="typo-label block mb-1">Estimated Glass sqft</label>
            <input type="number" className="input-base w-full px-3 py-1.5 text-xs"
              value={form.glass_sqft} onChange={e=>set('glass_sqft',+e.target.value)} min={0}/>
          </div>

          <div>
            <label className="typo-label block mb-2">Special Requirements</label>
            <div className="flex flex-wrap gap-2">
              {[
                {k:'require_passivhaus',label:'Passivhaus'},
                {k:'require_nfrc',label:'NFRC'},
                {k:'require_motorized',label:'Motorized'},
                {k:'require_custom_sizing',label:'Custom Sizing'},
              ].map(({k,label}) => (
                <button key={k} onClick={()=>set(k,!(form as any)[k])}
                  className="px-2.5 py-1 rounded text-xs transition-all"
                  style={{
                    background: (form as any)[k] ? 'rgba(74,140,92,0.15)' : '#1C1C1C',
                    border: (form as any)[k] ? '1px solid #4A8C5C' : '1px solid #2A2A2A',
                    color: (form as any)[k] ? '#4A8C5C' : '#888',
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={submit} disabled={loading}
            className="w-full py-2.5 rounded-md font-semibold text-sm transition-all"
            style={{background:'rgba(184,149,42,0.2)',border:'1px solid #B8952A',color:'#D4AF50'}}>
            {loading ? 'Analyzing...' : '▶ Find Best Brand Fit'}
          </button>
          {error && <div className="text-xs" style={{color:'#C94040'}}>{error}</div>}
        </div>

        {/* Results */}
        <div className="space-y-4">
          {!results ? (
            <div className="card p-8 text-center">
              <Target className="w-10 h-10 mx-auto mb-3" style={{color:'#3A3A3A'}}/>
              <p className="text-xs" style={{color:'#666'}}>Fill in project requirements and click Find Best Brand Fit to see ranked recommendations.</p>
            </div>
          ) : (
            results.map((r,i) => (
              <div key={r.brand_id} className="card p-5" style={{borderLeft:`3px solid ${i===0?'#B8952A':'#2A2A2A'}`}}>
                <div className="flex items-start gap-4">
                  <ScoreRing score={r.match_score}/>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {i===0 && <span className="text-[9px] px-1.5 py-0.5 rounded" style={{background:'rgba(184,149,42,0.2)',color:'#B8952A'}}>TOP MATCH</span>}
                      <h3 className="text-sm font-bold" style={{color:'#E8E8E8'}}>{r.brand_name}</h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {Object.entries(r.checks).map(([k,v]) => (
                        <div key={k} className="flex items-center gap-1 text-[10px]" style={{color:'#888'}}>
                          {CHECK_ICONS[v] || CHECK_ICONS.unknown}
                          {k.replace(/_/g,' ')}
                        </div>
                      ))}
                    </div>
                    <ul className="space-y-0.5">
                      {r.reasoning.map((re,ri) => (
                        <li key={ri} className="text-[11px]" style={{color:'#CCCCCC'}}>· {re}</li>
                      ))}
                    </ul>
                    {r.competitor_displacements?.length > 0 && (
                      <div className="mt-3 pt-3" style={{borderTop:'1px solid #2A2A2A'}}>
                        <div className="text-[9px] uppercase tracking-[0.1em] mb-1" style={{color:'#888'}}>Competitor Context</div>
                        {r.competitor_displacements.map((cd,ci) => (
                          <div key={ci} className="text-[10px]" style={{color:'#666'}}>
                            {cd.company_name} — {cd.capability.replace(/_/g,' ')}: {cd.score}/100
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
