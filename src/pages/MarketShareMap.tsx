import { useState, useEffect, useCallback } from 'react';
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../lib/api';

/* ── Segment colors (Luscher semiotics) ─────────────────────────── */
const SEGMENT_COLORS: Record<string, string> = {
  DLM:       '#0066FF',
  ILM:       '#AA44FF',
  'DLM+ILM': '#FF3366',
};

const SEGMENT_BG: Record<string, string> = {
  DLM:       'rgba(0,102,255,0.12)',
  ILM:       'rgba(170,68,255,0.12)',
  'DLM+ILM': 'rgba(255,51,102,0.12)',
};

type ViewMode = 'revenue' | 'employees' | 'score';

/* ── API company shape ──────────────────────────────────────────── */
interface RawCompany {
  id: string;
  company_name: string;
  short_name?: string;
  estimated_revenue: string;
  employee_count: number | null;
  confidence_score: number;
  notes: string;
  is_competitor: boolean;
  is_omnitrust: boolean;
  tier: number;
}

interface Competitor {
  id: string;
  name: string;
  segment: string;
  revenue: number;       // in $M
  revenueLabel: string;
  employees: number;
  score: number;
}

/* ── Parse "$12.5M" / "$1.2B" / "$850K" to millions ────────────── */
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

/* ── Classify segment from notes field ──────────────────────────── */
function classifySegment(notes: string): string {
  if (!notes) return 'DLM';
  const lower = notes.toLowerCase();
  if (lower.includes('dlm+ilm') || lower.includes('dlm and ilm') || (lower.includes('dlm') && lower.includes('ilm'))) return 'DLM+ILM';
  if (lower.includes('ilm')) return 'ILM';
  return 'DLM';
}

/* ── Format revenue for display ─────────────────────────────────── */
function fmtRevenue(mils: number): string {
  if (mils >= 1000) return `$${(mils / 1000).toFixed(1)}B`;
  if (mils >= 1)    return `$${mils.toFixed(1)}M`;
  if (mils > 0)     return `$${(mils * 1000).toFixed(0)}K`;
  return '$0';
}

/* ── Custom Treemap content renderer ────────────────────────────── */
function TreemapContent(props: any) {
  const { x, y, width, height, name, segment, revenueLabel, value } = props;

  if (width < 30 || height < 24) return null;

  const fill = SEGMENT_COLORS[segment] || '#506880';
  const showLabel = width > 60 && height > 40;
  const showValue = width > 80 && height > 55;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={4}
        ry={4}
        fill={fill}
        opacity={0.75}
        stroke="#0A0F18"
        strokeWidth={2}
      />
      {showLabel && (
        <text
          x={x + width / 2}
          y={y + height / 2 - (showValue ? 8 : 0)}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFFFFF"
          fontSize={Math.min(14, Math.max(10, width / 8))}
          fontWeight={700}
        >
          {name.length > width / 8 ? name.slice(0, Math.floor(width / 8)) + '...' : name}
        </text>
      )}
      {showValue && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 14}
          textAnchor="middle"
          dominantBaseline="central"
          fill="rgba(255,255,255,0.7)"
          fontSize={Math.min(12, Math.max(9, width / 10))}
          fontWeight={500}
        >
          {revenueLabel || value}
        </text>
      )}
    </g>
  );
}

/* ── Custom tooltip ─────────────────────────────────────────────── */
function TreemapTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const seg = d.segment || 'DLM';
  return (
    <div style={{
      background: '#0F1520',
      border: `1px solid ${SEGMENT_COLORS[seg] || '#283848'}`,
      borderRadius: 8,
      padding: '12px 16px',
      minWidth: 180,
    }}>
      <p style={{ color: '#E2E8F0', fontSize: '1rem', fontWeight: 700, margin: 0 }}>{d.name}</p>
      <p style={{ color: SEGMENT_COLORS[seg], fontSize: '1rem', fontWeight: 600, margin: '4px 0 0' }}>{seg}</p>
      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={{ color: '#94A3B8', fontSize: '1rem' }}>Revenue: <b style={{ color: '#00CC88' }}>{d.revenueLabel}</b></span>
        <span style={{ color: '#94A3B8', fontSize: '1rem' }}>Employees: <b style={{ color: '#66BBFF' }}>{d.employees?.toLocaleString() || 'N/A'}</b></span>
        <span style={{ color: '#94A3B8', fontSize: '1rem' }}>Score: <b style={{ color: '#FFAA33' }}>{d.score}</b></span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════ */
export default function MarketShareMap() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('revenue');

  useEffect(() => {
    api.get<RawCompany[]>('/companies')
      .then((data) => {
        const mapped: Competitor[] = data
          .filter((c) => c.is_competitor || c.is_omnitrust)
          .map((c) => {
            const rev = parseRevenue(c.estimated_revenue);
            return {
              id: c.id,
              name: c.company_name || c.short_name || 'Unknown',
              segment: classifySegment(c.notes || ''),
              revenue: rev,
              revenueLabel: fmtRevenue(rev),
              employees: c.employee_count || 0,
              score: c.confidence_score ?? 50,
            };
          });
        setCompetitors(mapped);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load companies');
        setLoading(false);
      });
  }, []);

  /* ── Build treemap data ─────────────────────────────────────── */
  const getValue = useCallback((c: Competitor): number => {
    if (viewMode === 'revenue')   return Math.max(c.revenue, 1);
    if (viewMode === 'employees') return Math.max(c.employees, 1);
    return Math.max(c.score, 1);
  }, [viewMode]);

  const treemapData = competitors.map((c) => ({
    name: c.name,
    size: getValue(c),
    segment: c.segment,
    revenueLabel: c.revenueLabel,
    employees: c.employees,
    score: c.score,
    revenue: c.revenue,
  }));

  /* ── Segment summary stats ──────────────────────────────────── */
  const segments = ['DLM', 'ILM', 'DLM+ILM'];
  const segmentStats = segments.map((seg) => {
    const members = competitors.filter((c) => c.segment === seg);
    const totalRevenue = members.reduce((s, c) => s + c.revenue, 0);
    const avgScore = members.length > 0
      ? Math.round(members.reduce((s, c) => s + c.score, 0) / members.length)
      : 0;
    return { segment: seg, count: members.length, totalRevenue, avgScore };
  });

  /* ── View toggle buttons ────────────────────────────────────── */
  const viewOptions: { key: ViewMode; label: string; color: string }[] = [
    { key: 'revenue',   label: 'Revenue',   color: '#00CC88' },
    { key: 'employees', label: 'Employees', color: '#66BBFF' },
    { key: 'score',     label: 'Score',     color: '#FFAA33' },
  ];

  if (loading) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="typo-h1">Market Share Treemap</h1>
        <div className="card p-12 text-center">
          <p style={{ color: '#506880', fontSize: '1rem' }}>Loading companies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="typo-h1">Market Share Treemap</h1>
        <div className="card p-12 text-center">
          <p style={{ color: '#FF3366', fontSize: '1rem' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Market Share Treemap by Segment</h1>
          <p className="typo-caption mt-1">
            {competitors.length} competitors across DLM, ILM, and DLM+ILM segments
          </p>
        </div>
      </div>

      {/* Legend + View Toggle */}
      <div className="filter-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        {/* Segment legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {segments.map((seg) => (
            <div key={seg} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 14,
                height: 14,
                borderRadius: 3,
                background: SEGMENT_COLORS[seg],
                opacity: 0.85,
              }} />
              <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 600 }}>{seg}</span>
            </div>
          ))}
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 6 }}>
          {viewOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setViewMode(opt.key)}
              style={{
                padding: '8px 18px',
                fontSize: '1rem',
                fontWeight: viewMode === opt.key ? 700 : 500,
                color: viewMode === opt.key ? '#FFFFFF' : '#506880',
                background: viewMode === opt.key ? opt.color : '#0F1520',
                border: `1px solid ${viewMode === opt.key ? opt.color : '#283848'}`,
                borderRadius: 6,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Treemap */}
      <div className="card" style={{ padding: 16 }}>
        {treemapData.length > 0 ? (
          <ResponsiveContainer width="100%" height={520}>
            <Treemap
              data={treemapData}
              dataKey="size"
              aspectRatio={4 / 3}
              stroke="#0A0F18"
              content={<TreemapContent />}
            >
              <Tooltip content={<TreemapTooltip />} />
            </Treemap>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#506880', fontSize: '1rem' }}>No competitor data available</p>
          </div>
        )}
      </div>

      {/* Summary Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1A2535' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
            Segment Summary
          </h2>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1A2535' }}>
              <th style={{ textAlign: 'left', padding: '12px 20px', color: '#506880', fontSize: '1rem', fontWeight: 600 }}>Segment</th>
              <th style={{ textAlign: 'right', padding: '12px 20px', color: '#506880', fontSize: '1rem', fontWeight: 600 }}>Competitors</th>
              <th style={{ textAlign: 'right', padding: '12px 20px', color: '#506880', fontSize: '1rem', fontWeight: 600 }}>Total Revenue</th>
              <th style={{ textAlign: 'right', padding: '12px 20px', color: '#506880', fontSize: '1rem', fontWeight: 600 }}>Avg Score</th>
            </tr>
          </thead>
          <tbody>
            {segmentStats.map((row) => (
              <tr key={row.segment} style={{ borderBottom: '1px solid #111A28' }}>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      background: SEGMENT_COLORS[row.segment],
                    }} />
                    <span style={{
                      color: SEGMENT_COLORS[row.segment],
                      fontSize: '1rem',
                      fontWeight: 700,
                    }}>
                      {row.segment}
                    </span>
                  </div>
                </td>
                <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                  <span style={{
                    color: '#E2E8F0',
                    fontSize: '1rem',
                    fontWeight: 600,
                    background: SEGMENT_BG[row.segment],
                    padding: '4px 12px',
                    borderRadius: 4,
                  }}>
                    {row.count}
                  </span>
                </td>
                <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                  <span style={{ color: '#00CC88', fontSize: '1rem', fontWeight: 700 }}>
                    {fmtRevenue(row.totalRevenue)}
                  </span>
                </td>
                <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                  <span style={{
                    color: row.avgScore >= 70 ? '#00CC88' : row.avgScore >= 50 ? '#FFAA33' : '#FF3366',
                    fontSize: '1rem',
                    fontWeight: 700,
                  }}>
                    {row.avgScore}
                  </span>
                </td>
              </tr>
            ))}
            {/* Totals row */}
            <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
              <td style={{ padding: '14px 20px' }}>
                <span style={{ color: '#94A3B8', fontSize: '1rem', fontWeight: 700 }}>TOTAL</span>
              </td>
              <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                <span style={{ color: '#E2E8F0', fontSize: '1rem', fontWeight: 700 }}>
                  {segmentStats.reduce((s, r) => s + r.count, 0)}
                </span>
              </td>
              <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                <span style={{ color: '#00CC88', fontSize: '1rem', fontWeight: 700 }}>
                  {fmtRevenue(segmentStats.reduce((s, r) => s + r.totalRevenue, 0))}
                </span>
              </td>
              <td style={{ textAlign: 'right', padding: '14px 20px' }}>
                <span style={{ color: '#FFAA33', fontSize: '1rem', fontWeight: 700 }}>
                  {competitors.length > 0
                    ? Math.round(competitors.reduce((s, c) => s + c.score, 0) / competitors.length)
                    : 0}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
