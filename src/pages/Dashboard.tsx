import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Radio, Swords, Building2, TrendingUp } from 'lucide-react';
import api from '../lib/api';

interface Signal {
  id: string; company_name: string; signal_type: string;
  signal_sentiment: string; headline: string; detected_at: string;
}
interface MarketSummary {
  total_competitors: number; signals_this_week: number; battlecards_ready: number;
  top_active_competitors: Array<{ company_name: string; id: string; signal_count: number }>;
  signal_breakdown_30d: Array<{ signal_type: string; signal_sentiment: string; cnt: number }>;
}
const SENT_COLOR: Record<string,string> = { positive:'#4A8C5C', negative:'#C94040', neutral:'#888', strategic:'#B8952A' };
const SENT_BG: Record<string,string> = { positive:'rgba(74,140,92,0.12)', negative:'rgba(201,64,64,0.12)', neutral:'rgba(136,136,136,0.1)', strategic:'rgba(184,149,42,0.12)' };

function StatCard({ label, value, icon: Icon, accent='#B8952A' }: { label:string; value:number|string; icon:React.ElementType; accent?:string }) {
  return (
    <div className="card p-4 flex items-center gap-4" style={{ borderLeft:`3px solid ${accent}` }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:`${accent}18` }}>
        <Icon className="w-5 h-5" style={{ color:accent }} />
      </div>
      <div>
        <div className="text-2xl font-bold font-mono" style={{ color:'#E8E8E8' }}>{value}</div>
        <div className="text-xs uppercase tracking-[0.08em]" style={{ color:'#888' }}>{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [market, setMarket] = useState<MarketSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [sigRes, mktRes] = await Promise.all([
        api.get<{data:Signal[]}>('/signals/recent'),
        api.get<{data:MarketSummary}>('/market/summary'),
      ]);
      setSignals(sigRes.data || []);
      setMarket(mktRes.data);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); const t = setInterval(fetchData, 30000); return ()=>clearInterval(t); }, [fetchData]);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>War Room</h1>
          <p className="typo-caption mt-1">Cooritalia competitive intelligence — window & door market</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-pulse w-2 h-2 rounded-full inline-block" style={{background:'#4A8C5C'}} />
          <span className="text-[10px] font-mono uppercase tracking-widest" style={{color:'#4A8C5C'}}>LIVE</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Competitors Tracked" value={market?.total_competitors ?? '—'} icon={Building2} accent="#B8952A" />
        <StatCard label="Signals This Week" value={market?.signals_this_week ?? '—'} icon={Radio} accent="#3A6B8C" />
        <StatCard label="Battlecards Ready" value={market?.battlecards_ready ?? '—'} icon={Swords} accent="#4A8C5C" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Live Feed */}
        <div className="col-span-1 card p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="typo-label flex items-center gap-1.5"><Radio className="w-3 h-3" style={{color:'#B8952A'}} />Live Intel Feed</span>
            <span className="text-[9px] font-mono" style={{color:'#4A8C5C'}}>auto-refresh 30s</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2" style={{maxHeight:'380px'}}>
            {loading ? <div className="text-xs text-center py-8" style={{color:'#666'}}>Loading...</div> :
            signals.length === 0 ? <div className="text-xs text-center py-8" style={{color:'#666'}}>No signals yet</div> :
            signals.slice(0,20).map(s => (
              <div key={s.id} className="p-2.5 rounded-md" style={{background:'#1C1C1C',border:'1px solid #2A2A2A'}}>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <span className="text-[10px] font-semibold truncate" style={{color:'#B8952A'}}>{s.company_name}</span>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.1em] px-1.5 py-0.5 rounded"
                    style={{color:SENT_COLOR[s.signal_sentiment]||'#888',background:SENT_BG[s.signal_sentiment]||'rgba(136,136,136,0.1)'}}>
                    {s.signal_sentiment}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed line-clamp-2" style={{color:'#CCCCCC'}}>{s.headline}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[9px] font-mono" style={{color:'#666'}}>{new Date(s.detected_at).toLocaleDateString()}</span>
                  <span className="text-[9px]" style={{color:'#555'}}>{s.signal_type}</span>
                </div>
              </div>
            ))}
          </div>
          <Link to="/feed" className="mt-3 text-[10px] text-center block" style={{color:'#B8952A'}}>View all signals →</Link>
        </div>

        {/* Competitor Heatmap */}
        <div className="col-span-1 card p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <TrendingUp className="w-3 h-3" style={{color:'#B8952A'}} />
            <span className="typo-label">Competitor Activity (7d)</span>
          </div>
          {market?.top_active_competitors?.length ? (
            <div className="space-y-2">
              {market.top_active_competitors.slice(0,10).map((c,i) => {
                const max = market.top_active_competitors[0]?.signal_count || 1;
                const pct = Math.round((c.signal_count/max)*100);
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between mb-0.5">
                      <Link to={`/competitors/${c.id}`} className="text-xs truncate hover:underline" style={{color:'#CCC',maxWidth:'140px'}}>{c.company_name}</Link>
                      <span className="text-[10px] font-mono" style={{color:'#888'}}>{c.signal_count}</span>
                    </div>
                    <div className="h-1 rounded-full" style={{background:'#2A2A2A'}}>
                      <div className="h-1 rounded-full" style={{width:`${pct}%`,background:i===0?'#B8952A':i<3?'#7A6018':'#3A3A3A'}} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <div className="text-xs text-center py-8" style={{color:'#666'}}>No competitor data yet</div>}
        </div>

        {/* Battlecards */}
        <div className="col-span-1 card p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <Swords className="w-3 h-3" style={{color:'#B8952A'}} />
            <span className="typo-label">Battlecards</span>
          </div>
          <div className="space-y-2">
            {market?.top_active_competitors?.slice(0,6).map(c => (
              <Link key={c.id} to={`/competitors/${c.id}`}
                className="flex items-center justify-between p-2 rounded-md transition-all"
                style={{background:'#1C1C1C',border:'1px solid #2A2A2A'}}>
                <span className="text-xs font-medium" style={{color:'#E8E8E8'}}>{c.company_name}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded" style={{background:'rgba(184,149,42,0.15)',color:'#B8952A'}}>View</span>
              </Link>
            )) || <div className="text-xs text-center py-8" style={{color:'#666'}}>No battlecards yet</div>}
          </div>
          <Link to="/competitors" className="mt-3 text-[10px] text-center block" style={{color:'#B8952A'}}>All competitors →</Link>
        </div>
      </div>

      {market?.signal_breakdown_30d?.length ? (
        <div className="card p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <Activity className="w-3 h-3" style={{color:'#B8952A'}} />
            <span className="typo-label">Signal Breakdown (30 days)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {market.signal_breakdown_30d.slice(0,12).map((item,i) => (
              <div key={i} className="px-2.5 py-1.5 rounded-md text-xs" style={{background:'#1C1C1C',border:'1px solid #2A2A2A',color:'#CCC'}}>
                <span style={{color:SENT_COLOR[item.signal_sentiment]}}>●</span>{' '}
                {item.signal_type.replace(/_/g,' ')}
                <span className="ml-1.5 font-mono text-[10px]" style={{color:'#888'}}>{item.cnt}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
