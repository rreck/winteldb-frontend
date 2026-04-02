import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell, ScatterChart, Scatter, ZAxis } from 'recharts';
import api from '../lib/api';

const tierColors: Record<number, string> = { 0: '#0066FF', 1: '#FF3366', 2: '#FFAA33', 3: '#506880' };

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '8px',
  fontSize: '13px',
  padding: '10px 14px',
};

interface Company {
  id: string;
  company_name: string;
  tier: number;
  employee_count: number | null;
  estimated_revenue: string;
  confidence_score: number;
  is_competitor: boolean;
  is_omnitrust: boolean;
  description: string;
}

function parseRevenue(rev: string): number {
  if (!rev) return 0;
  const m = rev.match(/\$?([\d.]+)\s*(B|M|K)?/i);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  const unit = (m[2] || 'M').toUpperCase();
  if (unit === 'B') return val * 1000;
  if (unit === 'K') return val / 1000;
  return val;
}

function TimelineView({ data }: { data: { name: string; moves: string; weak: string; beat: string; overview: string }[] }) {
  const [selected, setSelected] = useState(data[0]?.name || '');
  const comp = data.find(d => d.name === selected);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <h2 className="text-[1.3rem] font-bold" style={{ color: '#E2E8F0' }}>Competitive Deep Dive</h2>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="filter-select"
          style={{ minWidth: 280, fontSize: '1rem', padding: '10px 16px' }}
        >
          {data.map(d => (
            <option key={d.name} value={d.name}>{d.name}</option>
          ))}
        </select>
      </div>

      {comp && (
        <div className="space-y-4">
          {/* Overview */}
          {comp.overview && (
            <div className="card p-6" style={{ borderLeft: '4px solid #0066FF' }}>
              <h3 className="text-[1.1rem] font-bold mb-2" style={{ color: '#66BBFF' }}>Company Overview</h3>
              <p className="text-[1rem] leading-relaxed" style={{ color: '#D0E0F0', whiteSpace: 'pre-wrap' }}>{comp.overview}</p>
            </div>
          )}

          {/* 3-column intel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card p-5" style={{ borderTop: '3px solid #FFAA33' }}>
              <h3 className="text-[1.05rem] font-bold mb-3" style={{ color: '#FFAA33' }}>Recent Moves</h3>
              <p className="text-[0.95rem] leading-relaxed" style={{ color: '#D0E0F0', whiteSpace: 'pre-wrap' }}>{comp.moves || 'No data yet'}</p>
            </div>
            <div className="card p-5" style={{ borderTop: '3px solid #00CC88' }}>
              <h3 className="text-[1.05rem] font-bold mb-3" style={{ color: '#00CC88' }}>Weaknesses</h3>
              <p className="text-[0.95rem] leading-relaxed" style={{ color: '#D0E0F0', whiteSpace: 'pre-wrap' }}>{comp.weak || 'No data yet'}</p>
            </div>
            <div className="card p-5" style={{ borderTop: '3px solid #FF3366' }}>
              <h3 className="text-[1.05rem] font-bold mb-3" style={{ color: '#FF3366' }}>How To Beat Them</h3>
              <p className="text-[0.95rem] leading-relaxed" style={{ color: '#D0E0F0', whiteSpace: 'pre-wrap' }}>{comp.beat || 'No data yet'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompetitiveRoadmap() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [battlecards, setBattlecards] = useState<any[]>([]);
  const [view, setView] = useState<'synthesis' | 'landscape' | 'revenue' | 'timeline'>('synthesis');

  useEffect(() => {
    api.get<Company[]>('/companies').then(setCompanies).catch(() => {});
    api.get<any[]>('/battlecards').then(setBattlecards).catch(() => {});
  }, []);

  const competitors = companies.filter(c => c.is_competitor && c.company_name);
  const omnitrust = companies.find(c => c.is_omnitrust);

  // Revenue comparison data
  const revenueData = competitors
    .map(c => ({
      name: c.company_name.length > 15 ? c.company_name.substring(0, 13) + '..' : c.company_name,
      fullName: c.company_name,
      revenue: parseRevenue(c.estimated_revenue),
      employees: c.employee_count || 0,
      tier: c.tier,
      score: c.confidence_score || 50,
    }))
    .filter(c => c.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);

  // Scatter plot: employees vs revenue
  const scatterData = competitors
    .filter(c => c.employee_count && parseRevenue(c.estimated_revenue) > 0)
    .map(c => ({
      name: c.company_name,
      x: c.employee_count || 0,
      y: parseRevenue(c.estimated_revenue),
      z: c.confidence_score || 50,
      tier: c.tier,
    }));

  if (omnitrust) {
    scatterData.push({
      name: 'OmniTrust',
      x: 265,
      y: parseRevenue(omnitrust.estimated_revenue || '$58.5M'),
      z: 95,
      tier: 0,
    });
  }

  // Timeline: recent moves
  const timelineData = battlecards
    .filter(b => (b.recent_moves && b.recent_moves.length > 10) || (b.overview && b.overview.length > 10))
    .map(b => ({
      name: b.company_name || companies.find(c => c.id === b.competitor_id)?.company_name || '?',
      moves: b.recent_moves || '',
      weak: b.where_they_weak || '',
      beat: b.how_to_beat || '',
      overview: b.overview || '',
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Competitive Roadmap</h1>
          <p className="typo-caption mt-1">Head-to-head landscape, revenue comparison, and competitive timeline</p>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['synthesis', 'landscape', 'revenue', 'timeline'] as const).map(v => (
          <button
            key={v}
            onClick={() => setView(v)}
            className="transition-all"
            style={{
              padding: '12px 28px',
              fontSize: '1rem',
              fontWeight: view === v ? 700 : 500,
              color: view === v ? '#fff' : '#506880',
              background: view === v ? (v === 'synthesis' ? '#00CC88' : '#0066FF') : '#0F1520',
              border: view === v ? `1px solid ${v === 'synthesis' ? '#33FFAA' : '#3399FF'}` : '1px solid #283848',
              borderRadius: '8px',
            }}
          >
            {v === 'synthesis' ? 'Win Themes' : v === 'landscape' ? 'Market Landscape' : v === 'revenue' ? 'Revenue & Scale' : 'Competitive Timeline'}
          </button>
        ))}
      </div>

      {/* SYNTHESIS — Common Themes to Win */}
      {view === 'synthesis' && (
        <div className="space-y-6">
          <div className="card p-6" style={{ borderTop: '4px solid #00CC88' }}>
            <h2 className="text-[1.5rem] font-bold mb-2" style={{ color: '#33FFAA' }}>Winning Themes Across All Competitors</h2>
            <p className="text-[1rem]" style={{ color: '#8098B0' }}>Synthesized from {battlecards.length} battlecards and {competitors.length} competitor profiles</p>
          </div>

          {/* Theme Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card p-6" style={{ borderLeft: '4px solid #0066FF' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#66BBFF' }}>1. Silicon-to-Cloud Vertical Integration</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>No competitor spans hardware root-of-trust provisioning at chip manufacturing through enterprise certificate lifecycle management. CyberArk/Venafi starts at servers. Keyfactor starts at enterprise. Device Authority starts at device. ESCRYPT only does automotive. OmniTrust is the only vendor that starts at silicon.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: All competitors. Universal differentiator.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #FF3366' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#FF5577' }}>2. V2X Monopoly Position</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>OmniTrust operates the only globally certified production SCMS Root CA with WebTrust accreditation. $60M+ in FHWA V2X grants require SCMS certificates. AUTOCRYPT claims tri-standard but has no production Root CA. No enterprise vendor (CyberArk, Keyfactor, DigiCert, Entrust) has any V2X capability.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: AUTOCRYPT, Commsignia, and any enterprise vendor entering automotive.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #AA44FF' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#CC88FF' }}>3. Defense Heritage as Trust Signal</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>INTEGRITY-178B is the only OS with EAL6+ Common Criteria. DO-178B Level A for avionics. Deployed in F-22, F-35, B-2, 787, A380, Orion, GPS III. No competitor has this heritage. $15B Pentagon cyber budget. DISA Thunderdome. CMMC Phase 2. This is an insurmountable moat in defense/government.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: CyberArk (Israeli IT), Device Authority (no FIPS), Keyfactor (no CC), all non-defense vendors.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #FFAA33' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#FFD700' }}>4. Competitor Disruption Exploitation</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>Three major disruptions to exploit NOW: (1) Entrust Chrome distrust — every Entrust customer evaluating alternatives. (2) CyberArk/Venafi double acquisition — Keyfactor poaching customers, ABI downgraded to Mainstream. (3) HashiCorp BSL license change — OpenBao fork, IBM acquisition uncertainty.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: Entrust (Chrome crisis), CyberArk/Venafi (acquisition fear), HashiCorp (license/IBM).</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #0066FF' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#66BBFF' }}>5. PQC First-Mover with Production Credentials</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>OmniTrust supports FIPS 203/204/205. CNSA 2.0 mandates PQC by Jan 2027 for NSS. wolfSSL claims first CNSA 2.0 but is a library, not a platform. AUTOCRYPT launched ML-DSA PKI but has no FIPS validation. Keyfactor acquired InfoSec Global for crypto-agility but only 2 patents. DigiCert has 10 PQC patent apps but no device-level PQC.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: Everyone. PQC readiness is table stakes — but PQC at device level with FIPS is rare.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #FF3366' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#FF5577' }}>6. Regulatory Wave Creates Urgency</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>Every sector now mandates cybersecurity: FDA 524B (medical), EU CRA (all products), NIS2 (critical infra), UNECE R155 (automotive), TSA pipeline directives, NERC CIP-003-9 (utilities). Competitors are specialists — ESCRYPT only auto, MedCrypt only medical, Keyfactor only enterprise. OmniTrust DLM+ILM serves ALL regulated sectors.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: Every specialist. Multi-sector compliance is OmniTrust's cross-sell superpower.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #AA44FF' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#CC88FF' }}>7. Financial Stability vs Startup Risk</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>Green Hills Software profitable since 1982 (44 years). AUTOCRYPT burning KRW 13B/yr with KRW 5.25B cash. Device Authority: 31 employees, $4M revenue. Crypto Quantique: 45 people, pre-revenue. Commsignia: $35M/$27M raised. Akeyless: burning VC. OmniTrust's parent stability is a procurement differentiator for enterprise buyers who need 10+ year vendor commitment.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: AUTOCRYPT, Device Authority, Crypto Quantique, Akeyless, Commsignia.</div>
            </div>

            <div className="card p-6" style={{ borderLeft: '4px solid #FFAA33' }}>
              <h3 className="text-[1.2rem] font-bold mb-3" style={{ color: '#FFD700' }}>8. EV Charging PKI — Break the Duopoly</h3>
              <p className="text-[1rem] mb-3" style={{ color: '#D0E0F0' }}>Hubject is the dominant Plug&Charge ecosystem. Nexus IN Groupe is the only productive V2G Root CA. DigiCert leads SAE EVPKI. EU AFIR mandates ISO 15118 Plug&Charge by 2027. US NEVI requires cybersecurity. ChargePoint ships all hardware ISO 15118 capable. OmniTrust SCMS + CharIN membership = ready-made alternative. The market explicitly wants a third PKI provider.</p>
              <div className="text-[0.9rem] font-semibold" style={{ color: '#00CC88' }}>Use against: DigiCert (EV PKI incumbent), Hubject/Nexus (duopoly).</div>
            </div>
          </div>
        </div>
      )}

      {/* LANDSCAPE VIEW — Scatter Plot */}
      {view === 'landscape' && (
        <div className="card p-6">
          <h2 className="text-[1.3rem] font-bold mb-2" style={{ color: '#E2E8F0' }}>Market Landscape — Employees vs Revenue</h2>
          <p className="text-[0.95rem] mb-4" style={{ color: '#506880' }}>Bubble size = confidence score. Color = tier. OmniTrust in blue.</p>
          <ResponsiveContainer width="100%" height={500}>
            <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis type="number" dataKey="x" name="Employees" stroke="#506880" fontSize={12} label={{ value: 'Employees', position: 'bottom', fill: '#506880', fontSize: 13 }} />
              <YAxis type="number" dataKey="y" name="Revenue ($M)" stroke="#506880" fontSize={12} label={{ value: 'Revenue ($M)', angle: -90, position: 'insideLeft', fill: '#506880', fontSize: 13 }} />
              <ZAxis type="number" dataKey="z" range={[100, 800]} />
              <Tooltip
                content={({ payload }: any) => {
                  if (!payload || !payload.length) return null;
                  const d = payload[0]?.payload;
                  return (
                    <div style={tooltipStyle}>
                      <div style={{ fontWeight: 700, color: '#E2E8F0', marginBottom: 4 }}>{d?.name}</div>
                      <div style={{ color: '#8098B0' }}>Employees: {d?.x?.toLocaleString()}</div>
                      <div style={{ color: '#8098B0' }}>Revenue: ${d?.y}M</div>
                      <div style={{ color: '#8098B0' }}>Score: {d?.z}</div>
                    </div>
                  );
                }}
              />
              <Scatter data={scatterData} shape="circle">
                {scatterData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.name === 'OmniTrust' ? '#0066FF' : tierColors[entry.tier] || '#506880'} fillOpacity={0.8} stroke={entry.name === 'OmniTrust' ? '#66BBFF' : 'none'} strokeWidth={entry.name === 'OmniTrust' ? 3 : 0} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="flex gap-6 mt-4 justify-center">
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: '#0066FF' }} /> OmniTrust</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: '#FF3366' }} /> Tier 1</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: '#FFAA33' }} /> Tier 2</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ background: '#506880' }} /> Tier 3</span>
          </div>
        </div>
      )}

      {/* REVENUE VIEW — Bar Chart */}
      {view === 'revenue' && (
        <div className="card p-6">
          <h2 className="text-[1.3rem] font-bold mb-2" style={{ color: '#E2E8F0' }}>Revenue Comparison ($M)</h2>
          <p className="text-[0.95rem] mb-4" style={{ color: '#506880' }}>Estimated annual revenue. Color = tier.</p>
          <ResponsiveContainer width="100%" height={Math.max(400, revenueData.length * 40)}>
            <BarChart data={revenueData} layout="vertical" margin={{ left: 10, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis type="number" stroke="#506880" fontSize={12} />
              <YAxis type="category" dataKey="name" stroke="#506880" fontSize={12} width={140} />
              <Tooltip
                contentStyle={tooltipStyle}
                content={({ payload }) => {
                  if (!payload || !payload.length) return null;
                  const d = payload[0]?.payload;
                  return (
                    <div style={tooltipStyle}>
                      <div style={{ fontWeight: 700, color: '#E2E8F0', marginBottom: 4 }}>{d?.fullName}</div>
                      <div style={{ color: '#00CC88' }}>Revenue: ${d?.revenue}M</div>
                      <div style={{ color: '#66BBFF' }}>Employees: {d?.employees?.toLocaleString()}</div>
                      <div style={{ color: '#FFAA33' }}>Score: {d?.score}</div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={20}>
                {revenueData.map((entry, idx) => (
                  <Cell key={idx} fill={tierColors[entry.tier] || '#506880'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* TIMELINE VIEW — Single Company Selector */}
      {view === 'timeline' && <TimelineView data={timelineData} />}
    </div>
  );
}
