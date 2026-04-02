import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../lib/api';

interface Company {
  id: string; company_name: string; short_name?: string; hq_country?: string;
  tier?: number; confidence_score?: number; status?: string;
  is_competitor: boolean; website_url?: string;
}

const TIER_LABELS: Record<number,string> = { 1:'Tier 1', 2:'Tier 2', 3:'Tier 3' };
const TIER_COLORS: Record<number,string> = { 1:'#B8952A', 2:'#7A6018', 3:'#3A3A3A' };

function ScoreRing({ score }: { score: number }) {
  const r = 14; const circ = 2*Math.PI*r;
  const pct = (score/100)*circ;
  const color = score >= 80 ? '#B8952A' : score >= 60 ? '#3A6B8C' : '#888';
  return (
    <svg width="36" height="36" style={{transform:'rotate(-90deg)'}}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="#2A2A2A" strokeWidth="3"/>
      <circle cx="18" cy="18" r={r} fill="none" stroke={color} strokeWidth="3"
        strokeDasharray={`${pct} ${circ-pct}`} strokeLinecap="round"/>
      <text x="18" y="18" textAnchor="middle" dominantBaseline="central"
        style={{fill:color,fontSize:'9px',fontWeight:'700',transform:'rotate(90deg)',transformOrigin:'18px 18px'}}>
        {score}
      </text>
    </svg>
  );
}

export default function Competitors() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [sortBy, setSortBy] = useState<'name'|'tier'|'confidence'>('tier');

  useEffect(() => {
    api.get<{data:Company[]}>('/companies?is_competitor=true')
      .then(r => setCompanies(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const countries = [...new Set(companies.map(c => c.hq_country).filter(Boolean))].sort();

  const filtered = companies
    .filter(c => {
      if (tierFilter && String(c.tier) !== tierFilter) return false;
      if (countryFilter && c.hq_country !== countryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return c.company_name.toLowerCase().includes(q) || (c.hq_country||'').toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a,b) => {
      if (sortBy === 'tier') return (a.tier||9) - (b.tier||9);
      if (sortBy === 'confidence') return (b.confidence_score||0) - (a.confidence_score||0);
      return a.company_name.localeCompare(b.company_name);
    });

  return (
    <div className="animate-fade-in space-y-6">
      <div className="section-header">
        <div>
          <h1 className="typo-h1" style={{color:'#E8E8E8'}}>Competitor Grid</h1>
          <p className="typo-caption mt-1">{companies.length} competitors tracked</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="filter-bar flex-wrap">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2" style={{color:'#666'}}/>
          <input className="input-base pl-8 pr-3 py-1.5 text-xs w-48" placeholder="Search…"
            value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <select className="filter-select text-xs" value={tierFilter} onChange={e=>setTierFilter(e.target.value)}>
          <option value="">All Tiers</option>
          <option value="1">Tier 1</option><option value="2">Tier 2</option><option value="3">Tier 3</option>
        </select>
        <select className="filter-select text-xs" value={countryFilter} onChange={e=>setCountryFilter(e.target.value)}>
          <option value="">All Countries</option>
          {countries.map(c => <option key={c} value={c!}>{c}</option>)}
        </select>
        <select className="filter-select text-xs" value={sortBy} onChange={e=>setSortBy(e.target.value as any)}>
          <option value="tier">Sort: Tier</option>
          <option value="name">Sort: Name</option>
          <option value="confidence">Sort: Confidence</option>
        </select>
      </div>

      {loading ? (
        <div className="text-xs text-center py-16" style={{color:'#666'}}>Loading competitors...</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map(c => (
            <Link key={c.id} to={`/competitors/${c.id}`}
              className="card p-4 flex flex-col gap-3 hover:border-[#B8952A] transition-colors"
              style={{borderColor:'#2A2A2A'}}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-semibold" style={{color:'#E8E8E8'}}>{c.company_name}</div>
                  <div className="text-[10px] mt-0.5" style={{color:'#888'}}>{c.hq_country || 'Unknown'}</div>
                </div>
                {c.confidence_score != null && <ScoreRing score={c.confidence_score} />}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {c.tier && (
                  <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                    style={{background:`${TIER_COLORS[c.tier]}22`,color:TIER_COLORS[c.tier]}}>
                    {TIER_LABELS[c.tier] || `Tier ${c.tier}`}
                  </span>
                )}
                {c.status && (
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded"
                    style={{background:'rgba(74,140,92,0.12)',color:'#4A8C5C'}}>
                    {c.status}
                  </span>
                )}
              </div>
              {c.website_url && (
                <div className="text-[10px] truncate" style={{color:'#666'}}>{c.website_url}</div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
