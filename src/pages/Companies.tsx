import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { companies as mockCompanies } from '../lib/mockData';
import api from '../lib/api';

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 80 ? 'score-high' : score >= 60 ? 'score-mid' : score >= 40 ? 'score-low' : 'score-danger';
  return <span className={`score-badge score-badge-sm ${cls}`}>{score}</span>;
}

export default function Companies() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [companies, setCompanies] = useState(mockCompanies);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any[]>('/companies')
      .then((data) => {
        const mapped = data.map((c: any) => ({
          id: c.id,
          name: c.company_name || c.short_name || 'Unknown',
          url: c.website_url || '',
          tier: c.tier ?? 3,
          is_competitor: c.is_competitor ?? false,
          is_lead: c.is_lead ?? false,
          is_omnitrust: c.is_omnitrust ?? false,
          overlap_zone: c.description || '',
          markets: [],
          status: c.status || 'active',
          score: c.confidence_score ?? 50,
          last_signal_at: c.last_verified_date || c.created_at || '',
          created_at: c.created_at || '',
          logo_url: c.logo_url || '',
        }));
        setCompanies(mapped);
        setLoading(false);
      })
      .catch(() => {
        setCompanies(mockCompanies);
        setLoading(false);
      });
  }, []);

  const filtered = companies.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter === 'competitor' && !c.is_competitor) return false;
    if (typeFilter === 'lead' && !c.is_lead) return false;
    if (typeFilter === 'omnitrust' && !c.is_omnitrust) return false;
    if (tierFilter !== 'all' && c.tier !== parseInt(tierFilter)) return false;
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Companies</h1>
          <p className="typo-caption mt-1">{companies.length} companies tracked</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#64748B' }} />
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-8 pr-3 py-1.5 w-full"
          />
        </div>
        <Filter className="w-3.5 h-3.5" style={{ color: '#64748B' }} />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="filter-select">
          <option value="all">All Types</option>
          <option value="competitor">Competitors</option>
          <option value="lead">Leads</option>
          <option value="omnitrust">OmniTrust</option>
        </select>
        <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)} className="filter-select">
          <option value="all">All Tiers</option>
          <option value="0">Tier 0 (Us)</option>
          <option value="1">Tier 1</option>
          <option value="2">Tier 2</option>
          <option value="3">Tier 3</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="monitoring">Monitoring</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Company Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((company) => {
          const tierColor = company.tier === 0 ? '#0066FF' : company.tier === 1 ? '#FF3366' : company.tier === 2 ? '#FFAA33' : '#506880';
          return (
            <Link
              key={company.id}
              to={`/companies/${company.id}`}
              className="card p-5 transition-all hover:scale-[1.02]"
              style={{ borderTop: `3px solid ${tierColor}`, cursor: 'pointer' }}
            >
              <div className="flex items-center gap-3 mb-3">
                {(company as any).logo_url ? (
                  <img src={(company as any).logo_url} alt="" className="flex-shrink-0 rounded-xl bg-white" style={{ width: 48, height: 48, objectFit: 'contain', padding: 6 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                ) : (
                  <div className="flex-shrink-0 rounded-xl flex items-center justify-center text-[0.85rem] font-bold" style={{ width: 48, height: 48, background: `linear-gradient(135deg, ${tierColor}, #AA44FF)`, color: '#fff' }}>
                    {company.name.split(/[\s/]/).filter(Boolean).slice(0,2).map((w: string) => w[0]).join('').toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-[1.1rem] font-bold truncate" style={{ color: company.is_omnitrust ? '#66BBFF' : '#E2E8F0' }}>{company.name}</h3>
                  <span className="text-[0.9rem]" style={{ color: company.is_omnitrust ? '#3399FF' : company.is_competitor ? '#FF5577' : '#33FFAA' }}>
                    {company.is_omnitrust ? 'OmniTrust' : company.is_competitor ? `Tier ${company.tier} Competitor` : 'Lead'}
                  </span>
                </div>
                <ScoreBadge score={company.score} />
              </div>
              {company.overlap_zone && (
                <p className="text-[0.9rem] line-clamp-2 mb-3" style={{ color: '#8098B0' }}>{company.overlap_zone}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={company.status} />
                {company.markets.slice(0, 2).map((m: string) => (
                  <span key={m} className="text-[0.8rem] px-2 py-0.5 rounded" style={{ background: '#080C14', color: '#506880', border: '1px solid #182030' }}>{m}</span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
