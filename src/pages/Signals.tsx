import { useState, useEffect } from 'react';
import { ExternalLink, Filter } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { signals as mockSignals, companies as mockCompanies } from '../lib/mockData';
import api from '../lib/api';

function sentimentColor(s: string): string {
  if (s === 'positive') return '#00CC88';
  if (s === 'negative') return '#FF3366';
  return '#64748B';
}

/* Company logo placeholder: colored circle with initials */
function CompanyAvatar({ name, sentiment }: { name: string; sentiment: string }) {
  const initials = name.split(/[\s/()]/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const bg = sentiment === 'negative' ? 'rgba(192, 57, 43, 0.15)' : sentiment === 'positive' ? 'rgba(39, 174, 96, 0.15)' : 'rgba(100, 116, 139, 0.15)';
  const color = sentiment === 'negative' ? '#FF5577' : sentiment === 'positive' ? '#33FFAA' : '#94A3B8';
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-[1rem] font-bold"
      style={{ background: bg, color }}
    >
      {initials}
    </div>
  );
}

export default function Signals() {
  const [signals, setSignals] = useState(mockSignals);
  const [companies, setCompanies] = useState(mockCompanies);
  const [companyFilter, setCompanyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sentimentFilter, setSentimentFilter] = useState('all');

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/companies').catch(() => null),
    ]).then(([co]) => {
      if (co && co.length > 0) {
        setCompanies(co.map((c: any) => ({ id: c.id, name: c.company_name || '', url: c.website_url || '', tier: c.tier ?? 3, is_competitor: c.is_competitor ?? false, is_lead: c.is_lead ?? false, is_omnitrust: c.is_omnitrust ?? false, overlap_zone: '', markets: [], status: c.status || 'active', score: c.confidence_score ?? 50, last_signal_at: '', created_at: '' })));
        // Fetch signals for each competitor
        const compIds = co.filter((c: any) => c.is_competitor).map((c: any) => c.id);
        Promise.all(compIds.map((cid: string) => api.get<any[]>(`/companies/${cid}/signals`).catch(() => []))).then((results) => {
          const allSigs = results.flat().map((s: any) => ({
            id: s.id, company_id: s.company_id, company_name: co.find((c: any) => c.id === s.company_id)?.company_name || '',
            signal_type: s.signal_type || 'market_move', headline: s.headline || '', summary: s.body || s.slm_summary || '',
            sentiment: s.signal_sentiment || 'neutral', source_url: s.source_url || '', detected_at: s.detected_at || '',
          }));
          if (allSigs.length > 0) setSignals(allSigs);
        });
      }
    });
  }, []);

  const sorted = [...signals].sort((a, b) => new Date(b.detected_at).getTime() - new Date(a.detected_at).getTime());
  const filtered = sorted.filter((s) => {
    if (companyFilter !== 'all' && s.company_id !== companyFilter) return false;
    if (typeFilter !== 'all' && s.signal_type !== typeFilter) return false;
    if (sentimentFilter !== 'all' && s.sentiment !== sentimentFilter) return false;
    return true;
  });

  const signalTypes = [...new Set(signals.map((s) => s.signal_type))];

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="typo-h1">Intelligence Signals</h1>
        <p className="typo-caption mt-1">Chronological feed of market intelligence</p>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <Filter className="w-3.5 h-3.5" style={{ color: '#64748B' }} />
        <select value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)} className="filter-select">
          <option value="all">All Companies</option>
          {companies.filter((c) => c.is_competitor).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="filter-select">
          <option value="all">All Types</option>
          {signalTypes.map((t) => (
            <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <select value={sentimentFilter} onChange={(e) => setSentimentFilter(e.target.value)} className="filter-select">
          <option value="all">All Sentiment</option>
          <option value="positive">Positive</option>
          <option value="negative">Negative</option>
          <option value="neutral">Neutral</option>
        </select>
        <span className="text-[1.1rem] font-mono ml-auto" style={{ color: "#FFFFFF" }}>{filtered.length} signals</span>
      </div>

      {/* Signal Cards */}
      <div className="space-y-2">
        {filtered.map((signal) => (
          <div key={signal.id} className="card overflow-hidden">
            {/* DATE BAR — always first, always visible, always same place */}
            <div className="flex items-center px-5 py-2" style={{ background: '#0A0E16', borderBottom: '1px solid #182030' }}>
              <span className="text-[1rem] font-bold tracking-wide" style={{ color: '#FFFFFF' }}>
                {new Date(signal.detected_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} {new Date(signal.detected_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="ml-3 text-[0.9rem] font-medium" style={{ color: '#506880' }}>
                {signal.company_name}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <StatusBadge status={signal.signal_type} variant="signal" />
                <StatusBadge status={signal.sentiment} variant="sentiment" />
              </div>
            </div>
            {/* Content */}
            <div className="flex gap-3 px-5 py-4">
              <div className="w-1 flex-shrink-0 self-stretch rounded" style={{ background: sentimentColor(signal.sentiment) }} />
              <div className="flex-1 min-w-0">
                <h3 className="text-[1.1rem] font-bold mb-1" style={{ color: '#E2E8F0' }}>{signal.headline}</h3>
                <p className="text-[0.95rem] leading-relaxed" style={{ color: '#94A3B8' }}>{signal.summary}</p>
                {signal.source_url && (
                  <a
                    href={signal.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-[1.1rem] font-medium transition-colors"
                    style={{ color: '#3399FF' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#66BBFF'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#3399FF'}
                  >
                    <ExternalLink className="w-3 h-3" />Source
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
