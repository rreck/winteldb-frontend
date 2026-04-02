import { useState, useEffect, useCallback } from 'react';
import { Radio, ExternalLink } from 'lucide-react';
import api from '../lib/api';

interface Signal {
  id: string; company_name: string; signal_type: string;
  signal_sentiment: string; headline: string; body?: string;
  source_name?: string; source_url?: string;
  detected_at: string; slm_summary?: string; is_active: boolean;
}

const SENT_COLOR: Record<string,string> = {positive:'#4A8C5C',negative:'#C94040',neutral:'#888',strategic:'#B8952A'};
const SENT_BG: Record<string,string> = {positive:'rgba(74,140,92,0.1)',negative:'rgba(201,64,64,0.1)',neutral:'rgba(136,136,136,0.08)',strategic:'rgba(184,149,42,0.1)'};

const SIGNAL_TYPES = [
  'product_launch','showroom_opening','project_feature','award_win','dealer_appointment',
  'pricing_change','lead_time_change','supply_chain_issue','new_certification',
  'social_buzz','executive_change','partnership','acquisition',
];

export default function SignalFeed() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [companies, setCompanies] = useState<Array<{id:string;company_name:string}>>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string|null>(null);
  const [filters, setFilters] = useState({ company: '', type: '', sentiment: '' });
  const [limit, setLimit] = useState(50);

  const fetchSignals = useCallback(async () => {
    const params = new URLSearchParams();
    if (filters.company) params.set('company_id', filters.company);
    if (filters.type) params.set('signal_type', filters.type);
    if (filters.sentiment) params.set('sentiment', filters.sentiment);
    params.set('limit', String(limit));
    try {
      const res = await api.get<{data:Signal[]}>(`/signals?${params}`);
      setSignals(res.data || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters, limit]);

  useEffect(() => {
    api.get<{data:{id:string;company_name:string}[]}>('/companies?is_competitor=true')
      .then(r => setCompanies(r.data || []))
      .catch(console.error);
  }, []);

  useEffect(() => { fetchSignals(); }, [fetchSignals]);

  const setFilter = (k: string, v: string) => setFilters(f=>({...f,[k]:v}));

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Intel Signal Feed</h1>
          <p className="typo-caption mt-1">{signals.length} signals shown</p>
        </div>
        <div className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5" style={{color:'#B8952A'}}/>
          <span className="text-[10px] font-mono uppercase tracking-widest" style={{color:'#B8952A'}}>LIVE FEED</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar flex-wrap">
        <select className="filter-select text-xs" value={filters.company} onChange={e=>setFilter('company',e.target.value)}>
          <option value="">All Companies</option>
          {companies.map(c=><option key={c.id} value={c.id}>{c.company_name}</option>)}
        </select>
        <select className="filter-select text-xs" value={filters.type} onChange={e=>setFilter('type',e.target.value)}>
          <option value="">All Types</option>
          {SIGNAL_TYPES.map(t=><option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}
        </select>
        <select className="filter-select text-xs" value={filters.sentiment} onChange={e=>setFilter('sentiment',e.target.value)}>
          <option value="">All Sentiment</option>
          {['positive','negative','neutral','strategic'].map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn-ghost text-xs" onClick={fetchSignals}>Refresh</button>
      </div>

      {/* Signal list */}
      {loading ? (
        <div className="text-xs text-center py-12" style={{color:'#666'}}>Loading signals...</div>
      ) : signals.length === 0 ? (
        <div className="text-xs text-center py-12" style={{color:'#666'}}>No signals match filters. Run a crawl to populate data.</div>
      ) : (
        <div className="space-y-2">
          {signals.map(s => (
            <div key={s.id} className="card cursor-pointer"
              style={{borderLeft:`3px solid ${SENT_COLOR[s.signal_sentiment]||'#888'}`}}
              onClick={()=>setExpanded(expanded===s.id?null:s.id)}>
              <div className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[10px] font-bold" style={{color:'#B8952A'}}>{s.company_name}</span>
                      <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                        style={{color:SENT_COLOR[s.signal_sentiment],background:SENT_BG[s.signal_sentiment]}}>
                        {s.signal_sentiment}
                      </span>
                      <span className="text-[9px]" style={{color:'#555'}}>{s.signal_type.replace(/_/g,' ')}</span>
                    </div>
                    <p className="text-xs font-medium" style={{color:'#E8E8E8'}}>{s.headline}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[9px] font-mono" style={{color:'#666'}}>{new Date(s.detected_at).toLocaleDateString()}</div>
                    {s.source_name && <div className="text-[9px]" style={{color:'#555'}}>{s.source_name}</div>}
                  </div>
                </div>

                {expanded === s.id && (
                  <div className="mt-3 pt-3" style={{borderTop:'1px solid #2A2A2A'}}>
                    {s.body && <p className="text-xs leading-relaxed mb-2" style={{color:'#AAAAAA'}}>{s.body.slice(0,500)}</p>}
                    {s.slm_summary && (
                      <div className="p-2 rounded text-xs" style={{background:'rgba(184,149,42,0.08)',border:'1px solid rgba(184,149,42,0.15)',color:'#CCC'}}>
                        <span className="text-[9px] uppercase tracking-[0.1em] mr-1" style={{color:'#B8952A'}}>SLM:</span>
                        {s.slm_summary}
                      </div>
                    )}
                    {s.source_url && (
                      <a href={s.source_url} target="_blank" rel="noreferrer"
                        className="mt-2 flex items-center gap-1 text-[10px]" style={{color:'#B8952A'}}>
                        <ExternalLink className="w-3 h-3"/>Source
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {signals.length >= limit && (
            <button className="btn-ghost w-full text-xs" onClick={()=>setLimit(l=>l+50)}>
              Load more signals
            </button>
          )}
        </div>
      )}
    </div>
  );
}
