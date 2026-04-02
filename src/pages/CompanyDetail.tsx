import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { companies as mockCompanies, capabilityScores, signals as mockSignals, capabilities } from '../lib/mockData';
import api from '../lib/api';

const tabs = ['Overview', 'Products', 'Partnerships', 'Standards', 'Leadership', 'Signals', 'Documents', 'Visual Assets', 'Capability Radar', 'Device Footprint'];

function ProductsTab({ products }: { products: any[] }) {
  const [sortBy, setSortBy] = useState<'current' | 'future' | 'age'>('current');
  const currentYear = 2026;

  const sorted = [...products].sort((a, b) => {
    if (sortBy === 'current') return (b.importance_current || 50) - (a.importance_current || 50);
    if (sortBy === 'future') return (b.importance_future || 50) - (a.importance_future || 50);
    return (a.launch_year || currentYear) - (b.launch_year || currentYear);
  });

  if (products.length === 0) return <div className="card p-8 text-center"><p className="text-[1rem]" style={{color:'#283848'}}>No product data yet</p></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-[1rem] font-bold" style={{ color: '#E2E8F0' }}>{products.length} Products</span>
        <div className="flex gap-2 ml-4">
          {(['current', 'future', 'age'] as const).map(s => (
            <button key={s} onClick={() => setSortBy(s)} style={{
              padding: '8px 16px', fontSize: '0.9rem', fontWeight: sortBy === s ? 700 : 500,
              color: sortBy === s ? '#fff' : '#506880',
              background: sortBy === s ? (s === 'current' ? '#AA44FF' : s === 'future' ? '#0066FF' : '#FFAA33') : '#0F1520',
              border: '1px solid #283848', borderRadius: '6px',
            }}>
              {s === 'current' ? 'Importance Now' : s === 'future' ? 'Importance Future' : 'By Age'}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {sorted.map((p: any, i: number) => {
          const age = p.launch_year ? currentYear - p.launch_year : null;
          const impNow = p.importance_current || 50;
          const impFut = p.importance_future || 50;
          const delta = impFut - impNow;
          const barColor = sortBy === 'future' ? '#0066FF' : '#AA44FF';
          const barVal = sortBy === 'future' ? impFut : impNow;

          return (
            <div key={p.id} className="card p-4" style={{ borderLeft: `3px solid ${barColor}` }}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[0.85rem] font-mono font-bold px-2 py-1 rounded" style={{ background: '#080C14', color: '#66BBFF', minWidth: 28, textAlign: 'center' }}>#{i + 1}</span>
                <span className="text-[1.1rem] font-bold" style={{ color: '#E2E8F0' }}>{p.product_name}</span>
                {p.product_category && <span className="text-[0.8rem] px-2 py-0.5 rounded-full" style={{ background: 'rgba(170,68,255,0.15)', color: '#CC88FF' }}>{p.product_category}</span>}
                {p.status && <span className="text-[0.8rem] px-2 py-0.5 rounded-full" style={{ background: p.status === 'active' ? 'rgba(0,204,136,0.15)' : 'rgba(100,116,139,0.15)', color: p.status === 'active' ? '#33FFAA' : '#94A3B8' }}>{p.status}</span>}
                {p.launch_year && <span className="text-[0.85rem] font-mono ml-auto" style={{ color: '#506880' }}>Est. {p.launch_year} ({age}yr)</span>}
              </div>
              {/* Importance bar */}
              <div className="flex items-center gap-3 mb-2">
                <span className="text-[0.8rem]" style={{ color: '#506880', minWidth: 60 }}>Now: {impNow}</span>
                <div className="flex-1 h-2 rounded-full" style={{ background: '#182030' }}>
                  <div className="h-2 rounded-full" style={{ width: `${impNow}%`, background: '#AA44FF' }} />
                </div>
                <span className="text-[0.8rem]" style={{ color: '#506880', minWidth: 70 }}>Future: {impFut}</span>
                <div className="flex-1 h-2 rounded-full" style={{ background: '#182030' }}>
                  <div className="h-2 rounded-full" style={{ width: `${impFut}%`, background: '#0066FF' }} />
                </div>
                <span className="text-[0.8rem] font-bold" style={{ color: delta > 0 ? '#00CC88' : delta < 0 ? '#FF3366' : '#506880', minWidth: 40 }}>{delta > 0 ? '↑' : delta < 0 ? '↓' : '→'}{Math.abs(delta)}</span>
              </div>
              {p.description && <p className="text-[0.9rem]" style={{ color: '#8098B0' }}>{p.description}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const docTypeColors: Record<string, string> = {
  whitepaper: '#0066FF', datasheet: '#AA44FF', press_release: '#FF3366',
  blog: '#FFAA33', website_page: '#506880', annual_report: '#00CC88',
  presentation: '#66BBFF', regulatory_filing: '#FFD700',
};

function DocumentsTab({ companyId }: { companyId: string }) {
  const [docs, setDocs] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get<any[]>(`/companies/${companyId}/documents`).then(setDocs).catch(() => {});
  }, [companyId]);

  const filtered = filter === 'all' ? docs : docs.filter((d: any) => d.doc_type === filter);
  const types = [...new Set(docs.map((d: any) => d.doc_type).filter(Boolean))];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-[1rem] font-bold" style={{ color: '#E2E8F0' }}>{docs.length} Documents</span>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Types</option>
          {types.map((t: string) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </select>
      </div>
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((doc: any) => (
            <a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noreferrer"
              className="card p-4 transition-all hover:scale-[1.01]"
              style={{ borderLeft: `3px solid ${docTypeColors[doc.doc_type] || '#506880'}`, cursor: 'pointer' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[0.8rem] px-2 py-0.5 rounded-full font-medium" style={{ background: `${docTypeColors[doc.doc_type] || '#506880'}22`, color: docTypeColors[doc.doc_type] || '#506880' }}>
                  {(doc.doc_type || '').replace(/_/g, ' ')}
                </span>
              </div>
              <h4 className="text-[1rem] font-semibold mb-1" style={{ color: '#E2E8F0' }}>{doc.title}</h4>
              {doc.slm_summary && <p className="text-[0.9rem]" style={{ color: '#8098B0' }}>{doc.slm_summary}</p>}
            </a>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center"><p className="text-[1rem]" style={{ color: '#283848' }}>No documents yet</p></div>
      )}
    </div>
  );
}

function CapabilityRadarTab({ companyId, companyName, allCompanies }: { companyId: string; companyName: string; allCompanies: any[] }) {
  const [caps, setCaps] = useState<any[]>([]);
  const [omniCaps, setOmniCaps] = useState<any[]>([]);
  const [compareId, setCompareId] = useState<string>('');
  const [compareCaps, setCompareCaps] = useState<any[]>([]);
  const [compareName, setCompareName] = useState<string>('');

  useEffect(() => {
    api.get<any[]>(`/companies/${companyId}/capabilities`).then(setCaps).catch(() => {});
    api.get<any[]>('/capabilities/omnitrust').then(setOmniCaps).catch(() => {});
  }, [companyId]);

  useEffect(() => {
    if (compareId) {
      api.get<any[]>(`/companies/${compareId}/capabilities`).then(setCompareCaps).catch(() => {});
      const comp = allCompanies.find((c: any) => c.id === compareId);
      setCompareName(comp?.company_name || comp?.name || '');
    } else {
      setCompareCaps([]);
      setCompareName('');
    }
  }, [compareId, allCompanies]);

  const omniMap: Record<string, number> = {};
  omniCaps.forEach((c: any) => { omniMap[c.capability] = c.score; });
  const compareMap: Record<string, number> = {};
  compareCaps.forEach((c: any) => { compareMap[c.capability] = c.score; });

  const radarData = caps.map((c: any) => ({
    capability: (c.capability || '').replace(/_/g, ' ').replace(/\b\w/g, (ch: string) => ch.toUpperCase()),
    [companyName]: c.score || 0,
    OmniTrust: omniMap[c.capability] || 0,
    ...(compareName ? { [compareName]: compareMap[c.capability] || 0 } : {}),
  }));

  if (caps.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-[1.1rem]" style={{ color: '#8098B0' }}>Capability scores not yet available for {companyName}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="typo-h3">{companyName} vs OmniTrust — Capability Radar</h3>
          <div className="flex items-center gap-2">
            <span className="text-[0.9rem]" style={{ color: '#506880' }}>Compare with:</span>
            <select
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
              className="filter-select"
              style={{ minWidth: 200 }}
            >
              <option value="">None</option>
              {allCompanies.filter((c: any) => c.id !== companyId).map((c: any) => (
                <option key={c.id} value={c.id}>{c.company_name || c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={500}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#182030" />
            <PolarAngleAxis dataKey="capability" tick={{ fontSize: 11, fill: '#94A3B8' }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#506880' }} />
            <Radar name="OmniTrust" dataKey="OmniTrust" stroke="#0066FF" fill="#0066FF" fillOpacity={0.2} strokeWidth={2} />
            <Radar name={companyName} dataKey={companyName} stroke="#FF3366" fill="#FF3366" fillOpacity={0.15} strokeWidth={2} />
            {compareName && <Radar name={compareName} dataKey={compareName} stroke="#FFAA33" fill="#FFAA33" fillOpacity={0.1} strokeWidth={2} />}
            <Legend wrapperStyle={{ fontSize: '13px' }} />
            <Tooltip contentStyle={tooltipStyle} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      {/* Score Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-[0.95rem]">
          <thead>
            <tr style={{ background: '#0F1520', borderBottom: '1px solid #182030' }}>
              <th className="text-left p-3 font-semibold" style={{ color: '#66BBFF' }}>Capability</th>
              <th className="text-center p-3 font-semibold" style={{ color: '#0066FF' }}>OmniTrust</th>
              <th className="text-center p-3 font-semibold" style={{ color: '#FF3366' }}>{companyName}</th>
              {compareName && <th className="text-center p-3 font-semibold" style={{ color: '#FFAA33' }}>{compareName}</th>}
              <th className="text-center p-3 font-semibold" style={{ color: '#00CC88' }}>Delta</th>
            </tr>
          </thead>
          <tbody>
            {caps.map((c: any, i: number) => {
              const omniScore = omniMap[c.capability] || 0;
              const delta = omniScore - (c.score || 0);
              return (
                <tr key={c.capability} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(15,21,32,0.5)', borderBottom: '1px solid #182030' }}>
                  <td className="p-3 font-medium" style={{ color: '#E2E8F0' }}>{(c.capability || '').replace(/_/g, ' ').replace(/\b\w/g, (ch: string) => ch.toUpperCase())}</td>
                  <td className="p-3 text-center font-bold" style={{ color: '#66BBFF' }}>{omniScore}</td>
                  <td className="p-3 text-center font-bold" style={{ color: '#FF5577' }}>{c.score || 0}</td>
                  {compareName && <td className="p-3 text-center font-bold" style={{ color: '#FFAA33' }}>{compareMap[c.capability] || 0}</td>}
                  <td className="p-3 text-center font-bold" style={{ color: delta > 0 ? '#00CC88' : delta < 0 ? '#FF3366' : '#506880' }}>{delta > 0 ? '+' : ''}{delta}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '6px',
  fontSize: '14px',
};

export default function CompanyDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Overview');
  const [company, setCompany] = useState<any>(null);
  const [companySignals, setCompanySignals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get<any>(`/companies/${id}`).then((c) => {
      setCompany({
        id: c.id, name: c.company_name || '', url: c.website_url || '',
        tier: c.tier ?? 3, is_competitor: c.is_competitor ?? false,
        is_lead: c.is_lead ?? false, is_omnitrust: c.is_omnitrust ?? false,
        overlap_zone: c.description || '', markets: [], status: c.status || 'active',
        score: c.confidence_score ?? 50, last_signal_at: '', created_at: '',
        logo_url: c.logo_url || '',
        // Extra fields from API
        legal_entity_name: c.legal_entity_name || '',
        headquarters_city: c.headquarters_city || '',
        headquarters_country: c.headquarters_country || '',
        employee_count: c.employee_count,
        estimated_revenue: c.estimated_revenue || '',
        funding_total: c.funding_total || '',
        founded_year: c.founded_year,
        ticker_symbol: c.ticker_symbol || '',
        stock_exchange: c.stock_exchange || '',
        notes: c.notes || '',
      });
      setLoading(false);
    }).catch(() => {
      const mock = mockCompanies.find((c) => c.id === id) || mockCompanies[0];
      setCompany(mock);
      setLoading(false);
    });
    api.get<any[]>(`/companies/${id}/signals`).then((sigs) => {
      setCompanySignals(sigs.map((s: any) => ({
        id: s.id, company_id: s.company_id, company_name: '',
        signal_type: s.signal_type || 'market_move', headline: s.headline || '',
        summary: s.body || s.slm_summary || '', sentiment: s.signal_sentiment || 'neutral',
        source_url: s.source_url || '', detected_at: s.detected_at || '',
      })));
    }).catch(() => {
      setCompanySignals(mockSignals.filter((s) => s.company_id === id));
    });
    // Fetch sub-data
    api.get<any[]>(`/companies/${id}/leadership`).then(setLeadership).catch(() => {});
    api.get<any[]>(`/companies/${id}/products`).then(setProducts).catch(() => {});
    api.get<any[]>(`/companies/${id}/partnerships`).then(setPartnerships).catch(() => {});
    api.get<any[]>(`/companies/${id}/standards`).then(setStandards).catch(() => {});
    api.get<any[]>('/companies').then((co) => setAllCompanies(co.filter((c: any) => c.is_competitor))).catch(() => {});
  }, [id]);

  const [leadership, setLeadership] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [standards, setStandards] = useState<any[]>([]);
  const [companies, setAllCompanies] = useState<any[]>([]);

  if (loading || !company) return <div className="p-8 text-center" style={{color:'#64748B'}}>Loading...</div>;

  const scores = capabilityScores.find((c) => c.company_id === company.id);
  const omniScores = capabilityScores.find((c) => c.company_id === 'omnitrust');

  const radarData = capabilities.map((cap) => ({
    capability: cap.length > 20 ? cap.substring(0, 18) + '..' : cap,
    company: scores?.scores[cap] || 0,
    omnitrust: omniScores?.scores[cap] || 0,
  }));

  function ScoreBadge({ score }: { score: number }) {
    const cls = score >= 80 ? 'score-high' : score >= 60 ? 'score-mid' : 'score-low';
    return <span className={`score-badge ${cls}`}>{score}</span>;
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/companies" className="transition-colors" style={{ color: '#64748B' }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#94A3B8'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#64748B'}
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        {company.logo_url && (
          <img src={company.logo_url} alt="" className="rounded-xl bg-white flex-shrink-0" style={{ width: 56, height: 56, objectFit: 'contain', padding: 6 }} onError={(e: any) => { e.target.style.display = 'none' }} />
        )}
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="typo-h1">{company.name}</h1>
            <StatusBadge status={String(company.tier)} variant="tier" />
            <StatusBadge status={company.status} />
            {company.is_omnitrust && (
              <span
                className="text-[1rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ background: 'rgba(27, 79, 114, 0.2)', color: '#66BBFF', border: '1px solid rgba(46, 134, 193, 0.3)' }}
              >
                OmniTrust
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1">
            <a
              href={company.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[1.1rem] transition-colors"
              style={{ color: '#3399FF' }}
            >
              <Globe className="w-3 h-3" />{company.url}
            </a>
            {company.overlap_zone && <span className="text-[1.1rem]" style={{ color: '#64748B' }}>| {company.overlap_zone}</span>}
          </div>
        </div>
        <ScoreBadge score={company.score} />
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto" style={{ borderBottom: '2px solid #182030' }}>
        <div className="flex" style={{ minWidth: 'max-content' }}>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="transition-all whitespace-nowrap"
              style={{
                padding: '14px 24px',
                fontSize: '0.875rem',
                fontWeight: activeTab === tab ? 600 : 500,
                color: activeTab === tab ? '#fff' : '#506880',
                background: activeTab === tab ? '#0066FF' : 'transparent',
                borderBottom: activeTab === tab ? '3px solid #3399FF' : '3px solid transparent',
                borderRadius: '8px 8px 0 0',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 space-y-4">
            {/* Description */}
            {company.overlap_zone && (
              <div className="card p-5" style={{ borderLeft: '4px solid #0066FF' }}>
                <h3 className="typo-h3 mb-2">About</h3>
                <p className="text-[1rem] leading-relaxed" style={{ color: '#D0E0F0' }}>{company.overlap_zone}</p>
              </div>
            )}
            {/* Key Facts Grid */}
            <div className="card p-5">
              <h3 className="typo-h3 mb-3">Company Profile</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="typo-label">Type</span>
                  <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#E2E8F0' }}>
                    {company.is_omnitrust ? 'OmniTrust (Us)' : company.is_competitor ? 'Competitor' : 'Lead'}
                  </p>
                </div>
                <div>
                  <span className="typo-label">Tier</span>
                  <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#E2E8F0' }}>Tier {company.tier}</p>
                </div>
                <div>
                  <span className="typo-label">Status</span>
                  <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#E2E8F0' }}>{company.status || 'active'}</p>
                </div>
                {company.legal_entity_name && (
                  <div>
                    <span className="typo-label">Legal Entity</span>
                    <p className="text-[1rem] mt-1" style={{ color: '#E2E8F0' }}>{company.legal_entity_name}</p>
                  </div>
                )}
                {(company.headquarters_city || company.headquarters_country) && (
                  <div>
                    <span className="typo-label">Headquarters</span>
                    <p className="text-[1rem] mt-1" style={{ color: '#E2E8F0' }}>{[company.headquarters_city, company.headquarters_country].filter(Boolean).join(', ')}</p>
                  </div>
                )}
                {company.founded_year && (
                  <div>
                    <span className="typo-label">Founded</span>
                    <p className="text-[1rem] mt-1" style={{ color: '#E2E8F0' }}>{company.founded_year}</p>
                  </div>
                )}
                {company.employee_count && (
                  <div>
                    <span className="typo-label">Employees</span>
                    <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#66BBFF' }}>{company.employee_count.toLocaleString()}</p>
                  </div>
                )}
                {company.estimated_revenue && (
                  <div>
                    <span className="typo-label">Revenue</span>
                    <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#00CC88' }}>{company.estimated_revenue}</p>
                  </div>
                )}
                {company.funding_total && (
                  <div>
                    <span className="typo-label">Funding</span>
                    <p className="text-[1rem] mt-1" style={{ color: '#E2E8F0' }}>{company.funding_total}</p>
                  </div>
                )}
                {company.ticker_symbol && (
                  <div>
                    <span className="typo-label">Ticker</span>
                    <p className="text-[1rem] mt-1 font-semibold" style={{ color: '#FFD700' }}>{company.ticker_symbol} ({company.stock_exchange})</p>
                  </div>
                )}
              </div>
            </div>
            {/* Notes */}
            {company.notes && (
              <div className="card p-5" style={{ borderLeft: '4px solid #FFAA33' }}>
                <h3 className="typo-h3 mb-2">Intel Notes</h3>
                <p className="text-[1rem] leading-relaxed" style={{ color: '#D0E0F0' }}>{company.notes}</p>
              </div>
            )}
            {/* Markets */}
            {(company.markets || []).length > 0 && (
              <div className="card p-5">
                <h3 className="typo-h3 mb-3">Markets</h3>
                <div className="flex flex-wrap gap-2">
                  {(company.markets || []).map((m: string) => (
                    <span key={m} className="text-[1.1rem] px-2.5 py-1 rounded-full font-medium" style={{ background: 'rgba(30, 41, 59, 0.5)', color: '#94A3B8', border: '1px solid #283848' }}>{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {/* Score Card */}
            <div className="card p-5 text-center" style={{ borderTop: '3px solid #0066FF' }}>
              <span className="typo-label">Confidence Score</span>
              <div className="text-[2rem] font-bold mt-1" style={{ color: company.score >= 80 ? '#00CC88' : company.score >= 60 ? '#FFD700' : '#FF3366' }}>{company.score}</div>
            </div>
            {/* Quick Facts */}
            {company.url && (
              <div className="card p-4">
                <a href={company.url} target="_blank" rel="noreferrer" className="text-[1rem] font-medium" style={{ color: '#3399FF' }}>{company.url}</a>
              </div>
            )}
            <div className="card p-5">
              <h3 className="typo-h3 mb-3">Recent Signals</h3>
              {companySignals.length > 0 ? companySignals.slice(0, 5).map((sig) => (
                <div key={sig.id} className="py-2.5" style={{ borderBottom: '1px solid #182030' }}>
                  <StatusBadge status={sig.signal_type} variant="signal" />
                  <p className="text-[1.1rem] mt-1.5" style={{ color: '#E2E8F0' }}>{sig.headline}</p>
                  <span className="text-[1.1rem] font-bold" style={{ color: "#FFFFFF" }}>
                    {new Date(sig.detected_at).toLocaleDateString()}
                  </span>
                </div>
              )) : <p className="text-[1.1rem]" style={{ color: '#283848' }}>No signals yet</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Capability Radar' && <CapabilityRadarTab companyId={company.id} companyName={company.name} allCompanies={companies} />}

      {activeTab === 'Signals' && (
        <div className="card overflow-hidden">
          {companySignals.length > 0 ? (
            <div>
              {companySignals.map((sig) => (
                <div key={sig.id} className="px-5 py-3.5" style={{ borderBottom: '1px solid #182030' }}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <StatusBadge status={sig.signal_type} variant="signal" />
                    <StatusBadge status={sig.sentiment} variant="sentiment" />
                    <span className="text-[1.1rem] font-bold ml-auto" style={{ color: "#FFFFFF" }}>
                      {new Date(sig.detected_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[1.05rem] font-semibold" style={{ color: '#E2E8F0' }}>{sig.headline}</p>
                  <p className="text-[0.95rem] mt-1" style={{ color: '#94A3B8' }}>{sig.summary}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-[1rem]" style={{ color: '#283848' }}>
              No signals tracked for this company yet
            </div>
          )}
        </div>
      )}

      {/* LEADERSHIP TAB */}
      {activeTab === 'Leadership' && (
        <div className="space-y-3">
          {leadership.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {leadership.map((l: any) => (
                <div key={l.id} className="card p-4 flex items-start gap-3" style={{ borderLeft: '3px solid #3399FF' }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-[0.6rem] font-bold" style={{ background: 'linear-gradient(135deg, #0066FF, #AA44FF)', color: '#fff' }}>
                    {(l.person_name || '').split(' ').map((w: string) => w[0]).join('').slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[1.1rem] font-semibold" style={{ color: '#E2E8F0' }}>{l.person_name}</p>
                    <p className="text-[0.95rem]" style={{ color: '#66BBFF' }}>{l.title}</p>
                    {l.linkedin_url && <a href={l.linkedin_url} target="_blank" rel="noreferrer" className="text-[0.85rem] font-medium mt-1 inline-block" style={{ color: "#3399FF" }}>View LinkedIn Profile →</a>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center"><p className="typo-body" style={{color:'#283848'}}>No leadership data yet</p></div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'Products' && <ProductsTab products={products} />}

      {/* PARTNERSHIPS TAB */}
      {activeTab === 'Partnerships' && (
        <div className="space-y-2">
          {partnerships.length > 0 ? partnerships.map((p: any) => (
            <div key={p.id} className="card p-4 flex items-center gap-3" style={{ borderLeft: '3px solid #00CC88' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-[1rem] font-bold" style={{ background: 'rgba(0,204,136,0.15)', color: '#33FFAA' }}>
                {(p.partner_name || '').slice(0,2).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-[1rem] font-semibold" style={{ color: '#E2E8F0' }}>{p.partner_name}</p>
                <p className="text-[1.1rem]" style={{ color: '#94A3B8' }}>{p.description || p.partnership_type || ''}</p>
              </div>
              {p.partnership_type && <span className="text-[0.55rem] px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,102,255,0.15)', color: '#66BBFF' }}>{p.partnership_type}</span>}
            </div>
          )) : (
            <div className="card p-8 text-center"><p className="typo-body" style={{color:'#283848'}}>No partnership data yet</p></div>
          )}
        </div>
      )}

      {/* STANDARDS TAB */}
      {activeTab === 'Standards' && (
        <div className="card overflow-hidden">
          {standards.length > 0 ? (
            <table className="w-full text-[1rem]">
              <thead>
                <tr style={{ background: '#0F1520', borderBottom: '1px solid #182030' }}>
                  <th className="text-left p-3 font-semibold" style={{ color: '#66BBFF' }}>Standard</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#66BBFF' }}>Domain</th>
                  <th className="text-left p-3 font-semibold" style={{ color: '#66BBFF' }}>Level</th>
                </tr>
              </thead>
              <tbody>
                {standards.map((s: any, i: number) => (
                  <tr key={s.id} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(15,21,32,0.5)', borderBottom: '1px solid #182030' }}>
                    <td className="p-3 font-medium" style={{ color: '#E2E8F0' }}>{s.standard_name}</td>
                    <td className="p-3" style={{ color: '#94A3B8' }}>{s.standard_domain || ''}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded-full text-[0.6rem] font-medium" style={{ background: s.compliance_level === 'certified' ? 'rgba(0,204,136,0.15)' : 'rgba(0,102,255,0.15)', color: s.compliance_level === 'certified' ? '#33FFAA' : '#66BBFF' }}>{s.compliance_level || ''}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center"><p className="typo-body" style={{color:'#283848'}}>No standards data yet</p></div>
          )}
        </div>
      )}

      {/* Remaining empty tabs */}
      {/* DOCUMENTS TAB */}
      {activeTab === 'Documents' && <DocumentsTab companyId={company.id} />}

      {['Visual Assets', 'Device Footprint'].includes(activeTab) && (
        <div className="card p-8 text-center">
          <p className="typo-body" style={{color:'#283848'}}>{activeTab} — coming soon</p>
        </div>
      )}
    </div>
  );
}
