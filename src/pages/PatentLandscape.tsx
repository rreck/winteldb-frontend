import { useState, useEffect } from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, Legend,
} from 'recharts';
import api from '../lib/api';

/* ── Tier colors (matches rest of CINTELdb) ── */
const TIER_COLORS: Record<string, string> = {
  'Tier 1': '#FF3366',   // major threat — red
  'Tier 2': '#FFAA33',   // moderate threat — amber
  'Tier 3': '#33CCFF',   // emerging — cyan
  'Tier 0': '#0066FF',   // OmniTrust — blue
};

const THREAT_BADGE: Record<string, { bg: string; fg: string }> = {
  Critical:  { bg: 'rgba(255,51,102,0.18)', fg: '#FF3366' },
  High:      { bg: 'rgba(255,170,51,0.18)', fg: '#FFAA33' },
  Medium:    { bg: 'rgba(51,204,255,0.18)', fg: '#33CCFF' },
  Low:       { bg: 'rgba(80,104,128,0.18)', fg: '#8899AA' },
  None:      { bg: 'rgba(80,104,128,0.10)', fg: '#506880' },
};

const STATUS_BADGE: Record<string, { bg: string; fg: string }> = {
  Active:  { bg: 'rgba(39,174,96,0.18)', fg: '#27AE60' },
  Mixed:   { bg: 'rgba(255,170,51,0.18)', fg: '#FFAA33' },
  Expired: { bg: 'rgba(255,51,102,0.12)', fg: '#FF5577' },
  None:    { bg: 'rgba(80,104,128,0.10)', fg: '#506880' },
};

/* ── Hardcoded patent data (verified numbers) — FALLBACK ── */
interface PatentEntry {
  company: string;
  patents: number;
  patentLabel: string;
  domain: string;
  status: 'Active' | 'Mixed' | 'Expired' | 'None';
  threat: 'Critical' | 'High' | 'Medium' | 'Low' | 'None';
  tier: string;
  revenueMM: number;       // estimated revenue in $M
  confidence: number;      // 0-100
  notes: string;
}

const FALLBACK_DATA: PatentEntry[] = [
  {
    company: 'BlackBerry Certicom',
    patents: 425,
    patentLabel: '350-500 (ECC)',
    domain: 'Elliptic Curve Cryptography',
    status: 'Mixed',
    threat: 'High',
    tier: 'Tier 1',
    revenueMM: 600,
    confidence: 65,
    notes: 'Many ECC patents expired; residual portfolio still enforced',
  },
  {
    company: 'DigiCert',
    patents: 197,
    patentLabel: '197 (119 active)',
    domain: 'OCSP/CRL/Code Signing/PQC',
    status: 'Active',
    threat: 'Critical',
    tier: 'Tier 1',
    revenueMM: 550,
    confidence: 90,
    notes: '119 active patents; strong PQC pipeline',
  },
  {
    company: 'PlaxidityX',
    patents: 70,
    patentLabel: '70+',
    domain: 'Automotive IDPS / V2X',
    status: 'Active',
    threat: 'High',
    tier: 'Tier 1',
    revenueMM: 80,
    confidence: 75,
    notes: 'Post-Argus rebrand; deep automotive security IP',
  },
  {
    company: 'Venafi (CyberArk)',
    patents: 55,
    patentLabel: '55+',
    domain: 'Certificate Lifecycle Mgmt',
    status: 'Active',
    threat: 'High',
    tier: 'Tier 1',
    revenueMM: 400,
    confidence: 80,
    notes: 'Acquired by CyberArk; machine identity leader',
  },
  {
    company: 'Green Hills / ISS',
    patents: 43,
    patentLabel: '35 (ISS) + 8 (GHS)',
    domain: 'SCMS / RTOS Security',
    status: 'Active',
    threat: 'Medium',
    tier: 'Tier 0',
    revenueMM: 120,
    confidence: 70,
    notes: 'OmniTrust stack — ISS V2X SCMS + GHS INTEGRITY RTOS',
  },
  {
    company: 'Entrust',
    patents: 23,
    patentLabel: '~23',
    domain: 'PKI / Certificate Management',
    status: 'Active',
    threat: 'Medium',
    tier: 'Tier 2',
    revenueMM: 300,
    confidence: 60,
    notes: 'Large revenue relative to patent count; acquisition-driven',
  },
  {
    company: 'Device Authority',
    patents: 13,
    patentLabel: '13',
    domain: 'DDKG Device-bound PKI',
    status: 'Active',
    threat: 'Medium',
    tier: 'Tier 2',
    revenueMM: 15,
    confidence: 72,
    notes: 'Niche but defensible DDKG technology',
  },
  {
    company: 'AUTOCRYPT',
    patents: 10,
    patentLabel: '~10',
    domain: 'V2X SCMS Enrollment',
    status: 'Active',
    threat: 'Low',
    tier: 'Tier 3',
    revenueMM: 20,
    confidence: 55,
    notes: 'Korean V2X focus; limited outside APAC',
  },
  {
    company: 'Commsignia',
    patents: 4,
    patentLabel: '4',
    domain: 'Cooperative Vehicle Comm',
    status: 'Active',
    threat: 'Low',
    tier: 'Tier 3',
    revenueMM: 12,
    confidence: 60,
    notes: 'RSU/OBU hardware + V2X stack patents',
  },
  {
    company: 'Keyfactor',
    patents: 2,
    patentLabel: '2 (InfoSec Global)',
    domain: 'Cryptographic Agility',
    status: 'Active',
    threat: 'Low',
    tier: 'Tier 2',
    revenueMM: 150,
    confidence: 50,
    notes: 'Revenue from SaaS; minimal patent moat',
  },
  {
    company: 'wolfSSL',
    patents: 0,
    patentLabel: '0 confirmed',
    domain: 'Open-Source TLS (no patent moat)',
    status: 'None',
    threat: 'None',
    tier: 'Tier 3',
    revenueMM: 8,
    confidence: 40,
    notes: 'Community-driven; competes on speed, not IP',
  },
];

/* ── Revenue lookup (not yet in API) ── */
const REVENUE_LOOKUP: Record<string, number> = {
  'BlackBerry Certicom': 600,
  'DigiCert': 550,
  'PlaxidityX': 80,
  'PlaxidityX (Continental)': 80,
  'Venafi (CyberArk)': 400,
  'CyberArk/Venafi': 400,
  'Green Hills / ISS': 120,
  'OmniTrust': 120,
  'Entrust': 300,
  'Device Authority': 15,
  'AUTOCRYPT': 20,
  'Commsignia': 12,
  'Keyfactor': 150,
  'wolfSSL': 8,
};

/* ── Map API response to PatentEntry ── */
function capitalize(s: string | null | undefined): string {
  if (!s) return 'None';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function inferStatus(active: number, expired: number, total: number): 'Active' | 'Mixed' | 'Expired' | 'None' {
  if (total === 0) return 'None';
  if (active > 0 && expired > 0) return 'Mixed';
  if (expired > 0 && active === 0) return 'Expired';
  return 'Active';
}

interface LandscapeRow {
  company_id: string;
  company_name: string;
  tier: number | null;
  is_competitor: boolean;
  is_omnitrust: boolean;
  total_patents: number;
  active_patents: number;
  expired_patents: number;
  pending_patents: number;
  max_threat_level: string | null;
  domains: string[] | null;
  avg_confidence: number | null;
  last_updated: string | null;
}

interface PatentStats {
  total_patents: number;
  active_patents: number;
  top_holder: string | null;
  top_holder_count: number;
  top_active_holder: string | null;
  top_active_count: number;
}

function mapToPatentEntry(row: LandscapeRow): PatentEntry {
  const threat = capitalize(row.max_threat_level) as PatentEntry['threat'];
  const status = inferStatus(row.active_patents, row.expired_patents, row.total_patents);
  const tier = row.is_omnitrust ? 'Tier 0' : (row.tier != null ? `Tier ${row.tier}` : 'Tier 3');
  const domains = row.domains ? row.domains.join(' / ') : '';
  const patentLabel = row.active_patents > 0 && row.active_patents < row.total_patents
    ? `${row.active_patents} active / ${row.total_patents} total`
    : `${row.total_patents}`;

  return {
    company: row.company_name,
    patents: row.total_patents,
    patentLabel,
    domain: domains,
    status,
    threat,
    tier,
    revenueMM: REVENUE_LOOKUP[row.company_name] ?? 0,
    confidence: Math.round(row.avg_confidence ?? 50),
    notes: `${row.active_patents} active, ${row.expired_patents} expired`,
  };
}

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '8px',
  fontSize: '1rem',
  padding: '10px 14px',
};

/* ── Custom scatter tooltip ── */
function ScatterTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as PatentEntry;
  return (
    <div style={tooltipStyle}>
      <p style={{ color: TIER_COLORS[d.tier] || '#E2E8F0', fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>
        {d.company}
      </p>
      <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Patents: {d.patentLabel}</p>
      <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Revenue: ${d.revenueMM}M</p>
      <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Confidence: {d.confidence}%</p>
      <p style={{ color: '#64748B', fontSize: '0.95rem', marginTop: 4 }}>{d.notes}</p>
    </div>
  );
}

/* ── Custom bar tooltip ── */
function BarTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as PatentEntry;
  return (
    <div style={tooltipStyle}>
      <p style={{ color: TIER_COLORS[d.tier] || '#E2E8F0', fontWeight: 700, fontSize: '1.05rem' }}>
        {d.company}
      </p>
      <p style={{ color: '#94A3B8', fontSize: '1rem' }}>Patents: {d.patentLabel}</p>
      <p style={{ color: '#64748B', fontSize: '0.95rem' }}>{d.domain}</p>
    </div>
  );
}

/* ── Pill badge helper ── */
function Badge({ label, palette }: { label: string; palette: { bg: string; fg: string } }) {
  return (
    <span
      style={{
        background: palette.bg,
        color: palette.fg,
        padding: '3px 10px',
        borderRadius: '6px',
        fontWeight: 600,
        fontSize: '1rem',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════ */
export default function PatentLandscape() {
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [data, setData] = useState<PatentEntry[]>(FALLBACK_DATA);
  const [stats, setStats] = useState<PatentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const [landscapeRows, patentStats] = await Promise.all([
          api.get<LandscapeRow[]>('/patents/landscape'),
          api.get<PatentStats>('/patents/stats'),
        ]);
        if (!cancelled && landscapeRows && landscapeRows.length > 0) {
          setData(landscapeRows.map(mapToPatentEntry));
          setStats(patentStats);
        }
      } catch (err) {
        console.warn('Patent landscape API unavailable, using fallback data', err);
        // Keep FALLBACK_DATA (already set as default)
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, []);

  const tiers = ['All', 'Tier 0', 'Tier 1', 'Tier 2', 'Tier 3'];
  const filtered = tierFilter === 'All' ? data : data.filter(d => d.tier === tierFilter);
  const barData = [...data].sort((a, b) => b.patents - a.patents);
  const filteredBar = tierFilter === 'All' ? barData : barData.filter(d => d.tier === tierFilter);

  const totalPatents = data.reduce((s, d) => s + d.patents, 0);
  const avgPatents = Math.round(totalPatents / data.length);
  const topHolder = stats?.top_holder ?? 'BlackBerry Certicom';
  const strongestActive = stats
    ? `${stats.top_active_holder} (${stats.top_active_count})`
    : 'DigiCert (119)';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="typo-h1">Patent Landscape</h1>
        <p className="typo-caption mt-1">
          IP strength across {data.length} competitors -- {totalPatents} total patents tracked
          {loading && ' (loading...)'}
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Patents', value: totalPatents.toLocaleString(), color: '#0066FF' },
          { label: 'Avg / Company', value: avgPatents.toString(), color: '#33CCFF' },
          { label: 'Top Holder', value: topHolder, color: '#FF3366' },
          { label: 'Strongest Active', value: strongestActive, color: '#27AE60' },
        ].map(kpi => (
          <div key={kpi.label} className="card p-5" style={{ borderTop: `3px solid ${kpi.color}` }}>
            <p className="typo-label" style={{ fontSize: '1rem' }}>{kpi.label}</p>
            <p style={{ color: kpi.color, fontSize: '1.5rem', fontWeight: 700, marginTop: 4 }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="filter-bar">
        <span className="typo-label" style={{ fontSize: '1rem' }}>Filter by Tier:</span>
        {tiers.map(t => (
          <button
            key={t}
            onClick={() => setTierFilter(t)}
            style={{
              background: tierFilter === t ? (TIER_COLORS[t] || '#0066FF') : 'rgba(30,41,59,0.5)',
              color: tierFilter === t ? '#FFFFFF' : '#94A3B8',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 14px',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {t}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
          {Object.entries(TIER_COLORS).map(([tier, color]) => (
            <span key={tier} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '1rem', color: '#94A3B8' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block' }} />
              {tier}
            </span>
          ))}
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Scatter Chart — Patents vs Revenue */}
        <div className="card p-5">
          <h2 style={{ color: '#E2E8F0', fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>
            Patent Count vs Revenue (bubble = confidence)
          </h2>
          <ResponsiveContainer width="100%" height={380}>
            <ScatterChart margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis
                dataKey="patents"
                name="Patents"
                type="number"
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                label={{ value: 'Patent Count', position: 'insideBottom', offset: -4, fill: '#64748B', fontSize: '1rem' }}
              />
              <YAxis
                dataKey="revenueMM"
                name="Revenue ($M)"
                type="number"
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                label={{ value: 'Revenue ($M)', angle: -90, position: 'insideLeft', fill: '#64748B', fontSize: '1rem' }}
              />
              <ZAxis dataKey="confidence" range={[120, 900]} name="Confidence" />
              <Tooltip content={<ScatterTooltip />} />
              <Scatter data={filtered} name="Companies">
                {filtered.map((entry, i) => (
                  <Cell key={i} fill={TIER_COLORS[entry.tier] || '#506880'} fillOpacity={0.75} stroke={TIER_COLORS[entry.tier] || '#506880'} strokeWidth={1} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Horizontal Bar — Patent Ranking */}
        <div className="card p-5">
          <h2 style={{ color: '#E2E8F0', fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>
            Patent Count Ranking
          </h2>
          <ResponsiveContainer width="100%" height={380}>
            <BarChart
              data={filteredBar}
              layout="vertical"
              margin={{ top: 5, right: 30, bottom: 5, left: 120 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis
                type="number"
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                label={{ value: 'Patents', position: 'insideBottom', offset: -4, fill: '#64748B', fontSize: '1rem' }}
              />
              <YAxis
                dataKey="company"
                type="category"
                width={115}
                tick={{ fill: '#CBD5E1', fontSize: '1rem' }}
              />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="patents" radius={[0, 4, 4, 0]}>
                {filteredBar.map((entry, i) => (
                  <Cell key={i} fill={TIER_COLORS[entry.tier] || '#506880'} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Data Table ── */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr>
              {['Company', 'Patents', 'Domain', 'Status', 'Threat Level', 'Tier', 'Revenue', 'Confidence', 'Notes'].map(h => (
                <th
                  key={h}
                  className="text-left text-[1rem] uppercase tracking-[0.06em] font-semibold px-4 py-3"
                  style={{ color: '#64748B', borderBottom: '1px solid #182030' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr
                key={d.company}
                style={{ borderBottom: '1px solid #182030' }}
                className="hover:bg-[rgba(30,41,59,0.3)] transition-colors"
              >
                <td className="px-4 py-3" style={{ fontSize: '1rem', fontWeight: 600, color: TIER_COLORS[d.tier] || '#E2E8F0' }}>
                  {d.company}
                </td>
                <td className="px-4 py-3" style={{ fontSize: '1rem', color: '#E2E8F0', fontWeight: 700 }}>
                  {d.patentLabel}
                </td>
                <td className="px-4 py-3" style={{ fontSize: '1rem', color: '#94A3B8' }}>
                  {d.domain}
                </td>
                <td className="px-4 py-3">
                  <Badge label={d.status} palette={STATUS_BADGE[d.status]} />
                </td>
                <td className="px-4 py-3">
                  <Badge label={d.threat} palette={THREAT_BADGE[d.threat]} />
                </td>
                <td className="px-4 py-3" style={{ fontSize: '1rem' }}>
                  <span style={{ color: TIER_COLORS[d.tier], fontWeight: 600 }}>{d.tier}</span>
                </td>
                <td className="px-4 py-3" style={{ fontSize: '1rem', color: '#CBD5E1' }}>
                  ${d.revenueMM}M
                </td>
                <td className="px-4 py-3" style={{ fontSize: '1rem', color: '#CBD5E1' }}>
                  {d.confidence}%
                </td>
                <td className="px-4 py-3" style={{ fontSize: '0.95rem', color: '#64748B', maxWidth: 260 }}>
                  {d.notes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Methodology Note ── */}
      <div className="card p-5" style={{ borderLeft: '4px solid #506880' }}>
        <h3 style={{ color: '#94A3B8', fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>
          Methodology and Data Sources
        </h3>
        <p style={{ color: '#64748B', fontSize: '1rem', lineHeight: 1.6 }}>
          Patent counts sourced from USPTO, EPO, and WIPO public databases (as of Q1 2026). Revenue
          estimates from annual reports, Crunchbase, and analyst coverage. Confidence scores reflect
          data completeness and recency. BlackBerry Certicom range reflects expired + active ECC portfolio.
          DigiCert active count (119) from PatSnap analysis. Data is now loaded from the CINTELdb
          patent database with hardcoded fallback values for resilience.
        </p>
      </div>
    </div>
  );
}
