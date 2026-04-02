import { useState, useEffect } from 'react';
import { Bug, Play, RefreshCw } from 'lucide-react';
import api from '../lib/api';

interface CrawlerStatus {
  status?: string; uptime_seconds?: number;
  competitor_crawler?: { status: string; last_run?: string; pages_crawled: number; signals_found: number; errors: number; };
  crawl_targets?: { competitors: number; discovery_targets: number; };
  total_slm_calls?: number; total_photos_analyzed?: number;
}
interface CrawlSource {
  id: string; company_name: string; source_type: string; url: string;
  crawl_frequency: string; last_crawled_at?: string; last_status?: string;
  pages_found: number; signals_found: number;
}

const STATUS_COLORS: Record<string,string> = { running:'#B8952A', idle:'#4A8C5C', error:'#C94040' };

export default function Crawler() {
  const [crawlerStatus, setCrawlerStatus] = useState<CrawlerStatus|null>(null);
  const [sources, setSources] = useState<CrawlSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [batching, setBatching] = useState(false);
  const [confirmBatch, setConfirmBatch] = useState(false);

  const fetchStatus = () => {
    Promise.all([
      api.get<CrawlerStatus>('/../../api/crawler/status'),
      api.get<{data:CrawlSource[]}>('/crawl-sources').catch(()=>({data:[]})),
    ]).then(([cs, srcRes]) => {
      setCrawlerStatus(cs);
      setSources((srcRes as any).data || []);
    }).catch(console.error).finally(()=>setLoading(false));
  };

  useEffect(() => { fetchStatus(); }, []);

  const triggerBatch = async () => {
    setBatching(true); setConfirmBatch(false);
    try { await api.post('/batch'); fetchStatus(); }
    catch(e) { console.error(e); }
    finally { setBatching(false); }
  };

  const cc = crawlerStatus?.competitor_crawler;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Crawler Control</h1>
          <p className="typo-caption mt-1">WINTELdb competitive intelligence crawler — 12 competitor targets</p>
        </div>
        <button onClick={fetchStatus} className="btn-ghost flex items-center gap-1.5 text-xs">
          <RefreshCw className="w-3.5 h-3.5"/>Refresh
        </button>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4" style={{borderLeft:'3px solid #B8952A'}}>
          <div className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#888'}}>Crawler Status</div>
          <div className="flex items-center gap-2">
            <span className="status-pulse w-2 h-2 rounded-full" style={{background: STATUS_COLORS[cc?.status||'idle']||'#888'}}/>
            <span className="text-sm font-semibold uppercase" style={{color: STATUS_COLORS[cc?.status||'idle']||'#888'}}>
              {cc?.status || 'OFFLINE'}
            </span>
          </div>
          {cc?.last_run && <div className="text-[10px] mt-1" style={{color:'#666'}}>Last run: {new Date(cc.last_run).toLocaleString()}</div>}
        </div>
        <div className="card p-4" style={{borderLeft:'3px solid #3A6B8C'}}>
          <div className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#888'}}>Pages Crawled</div>
          <div className="text-2xl font-bold font-mono" style={{color:'#3A6B8C'}}>{cc?.pages_crawled ?? '—'}</div>
          <div className="text-[10px]" style={{color:'#666'}}>Signals found: {cc?.signals_found ?? 0}</div>
        </div>
        <div className="card p-4" style={{borderLeft:'3px solid #4A8C5C'}}>
          <div className="text-[10px] uppercase tracking-[0.1em] mb-1" style={{color:'#888'}}>SLM Calls</div>
          <div className="text-2xl font-bold font-mono" style={{color:'#4A8C5C'}}>{crawlerStatus?.total_slm_calls ?? '—'}</div>
          <div className="text-[10px]" style={{color:'#666'}}>Photos analyzed: {crawlerStatus?.total_photos_analyzed ?? 0}</div>
        </div>
      </div>

      {/* Batch trigger */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold" style={{color:'#E8E8E8'}}>Trigger Full Batch Crawl</div>
            <div className="text-xs mt-0.5" style={{color:'#888'}}>Crawls all 12 competitors, extracts specs, generates signals</div>
          </div>
          {!confirmBatch ? (
            <button onClick={()=>setConfirmBatch(true)} disabled={batching}
              className="flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-all"
              style={{background:'rgba(184,149,42,0.15)',border:'1px solid #B8952A',color:'#D4AF50'}}>
              <Play className="w-3.5 h-3.5"/>Trigger Batch
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{color:'#888'}}>Confirm?</span>
              <button onClick={triggerBatch} disabled={batching}
                className="px-3 py-1.5 rounded text-xs font-semibold" style={{background:'rgba(201,64,64,0.15)',border:'1px solid #C94040',color:'#C94040'}}>
                {batching ? 'Running...' : 'Yes, Run'}
              </button>
              <button onClick={()=>setConfirmBatch(false)} className="btn-ghost text-xs px-3 py-1.5">Cancel</button>
            </div>
          )}
        </div>
      </div>

      {/* Crawl sources table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3" style={{borderBottom:'1px solid #2A2A2A'}}>
          <div className="flex items-center gap-1.5">
            <Bug className="w-3.5 h-3.5" style={{color:'#B8952A'}}/>
            <span className="typo-label">Crawl Sources</span>
          </div>
          <span className="text-[10px]" style={{color:'#888'}}>{sources.length} sources</span>
        </div>
        {loading ? (
          <div className="text-xs text-center py-8" style={{color:'#666'}}>Loading...</div>
        ) : sources.length === 0 ? (
          <div className="text-xs text-center py-8" style={{color:'#666'}}>No crawl sources yet. Sources are seeded automatically on crawler startup.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Company</th>
                  <th className="table-header">Type</th>
                  <th className="table-header">URL</th>
                  <th className="table-header">Frequency</th>
                  <th className="table-header">Last Crawled</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Signals</th>
                </tr>
              </thead>
              <tbody>
                {sources.map(s => (
                  <tr key={s.id} className="table-row">
                    <td className="table-cell" style={{color:'#E8E8E8'}}>{s.company_name}</td>
                    <td className="table-cell" style={{color:'#888'}}>{s.source_type}</td>
                    <td className="table-cell">
                      <a href={s.url} target="_blank" rel="noreferrer" className="text-[10px] truncate block" style={{color:'#888',maxWidth:'180px'}}>{s.url}</a>
                    </td>
                    <td className="table-cell" style={{color:'#888'}}>{s.crawl_frequency}</td>
                    <td className="table-cell text-[10px] font-mono" style={{color:'#666'}}>
                      {s.last_crawled_at ? new Date(s.last_crawled_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="table-cell">
                      {s.last_status && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded"
                          style={{
                            background: s.last_status==='success' ? 'rgba(74,140,92,0.12)' : 'rgba(201,64,64,0.12)',
                            color: s.last_status==='success' ? '#4A8C5C' : '#C94040',
                          }}>
                          {s.last_status}
                        </span>
                      )}
                    </td>
                    <td className="table-cell text-right font-mono text-xs" style={{color:'#888'}}>{s.signals_found}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
