import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, FunnelChart, Funnel, LabelList } from 'recharts';
import { DollarSign, TrendingUp, Users, Flame } from 'lucide-react';
import api from '../lib/api';

/* ── colour palette ── */
const TYPE_COLORS: Record<string, string> = {
  rfp: '#0066FF',
  compliance_signal: '#FF3366',
  press_signal: '#FFAA33',
  technology_signal: '#00CC88',
};

const REGION_COLORS: Record<string, string> = {
  north_america: '#0066FF',
  emea: '#FF3366',
  apac: '#FFAA33',
  latam: '#AA44FF',
};

const FIT_COLORS: Record<string, string> = {
  dlm: '#0066FF',
  ilm: '#FF3366',
  both: '#00CC88',
};

/* Luscher funnel palette */
const STAGE_COLORS: Record<string, string> = {
  new: '#FFD700',
  qualified: '#3399FF',
  contacted: '#66BBFF',
  pursuing: '#AA44FF',
  won: '#00CC88',
};

const STAGE_ORDER = ['new', 'qualified', 'contacted', 'pursuing', 'won'] as const;

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '6px',
  fontSize: '14px',
};

/* ── Parse deal_size_estimate strings to numeric (millions) ── */
function parseDealSize(raw: string | null | undefined): number {
  if (!raw) return 0;
  const s = raw.toLowerCase().replace(/,/g, '');

  // Skip strings that are clearly not numeric values
  if (/^varies$/i.test(s.trim()) || /^tbd$/i.test(s.trim()) || /^unknown$/i.test(s.trim())) return 0;

  // Match patterns like $19.6M, $250M, $50M+, $1.2B, $500K
  const match = s.match(/\$?\s*([\d.]+)\s*(b|m|k|billion|million|thousand)?/i);
  if (!match) return 0;

  const num = parseFloat(match[1]);
  if (isNaN(num)) return 0;

  const unit = (match[2] || '').toLowerCase();
  if (unit === 'b' || unit === 'billion') return num * 1000;
  if (unit === 'k' || unit === 'thousand') return num / 1000;
  // Default: treat as millions (most common in enterprise pipeline)
  if (unit === 'm' || unit === 'million' || unit === '') {
    // If no unit and number > 1000, likely raw dollars in millions already? No — treat bare numbers > 100 as raw dollars in M
    // If no unit at all, check magnitude: $250 alone likely means $250M in context of deal_size_estimate
    if (unit === '' && num < 1) return num; // e.g. "0.5" -> 0.5M
    if (unit === '') return num; // bare number, assume M
    return num;
  }
  return num;
}

function fmtDollars(millions: number): string {
  if (millions >= 1000) return `$${(millions / 1000).toFixed(1)}B`;
  if (millions >= 1) return `$${millions.toFixed(1)}M`;
  if (millions > 0) return `$${(millions * 1000).toFixed(0)}K`;
  return '$0';
}

function fmtLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ── Custom Tooltip for dollar charts ── */
function DollarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ ...tooltipStyle, padding: '8px 12px' }}>
      <p style={{ color: '#E2E8F0', margin: 0, fontSize: '1rem' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color || '#94A3B8', margin: '4px 0 0', fontSize: '1rem' }}>
          {fmtDollars(p.value)} ({p.payload.count ?? ''} leads)
        </p>
      ))}
    </div>
  );
}

/* ── Component ── */
export default function LeadWaterfall() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<any[]>('/leads')
      .then((data) => {
        setLeads(data || []);
      })
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  /* ── Derived data ── */
  const parsed = useMemo(() => {
    return leads.map((l) => ({
      ...l,
      valueMM: parseDealSize(l.deal_size_estimate),
      stage: l.status || 'new',
      type: l.lead_type || 'technology_signal',
      region: l.region || 'north_america',
      fit: l.solution_fit || 'dlm',
      score: l.score ?? 0,
    }));
  }, [leads]);

  /* Summary metrics */
  const totalLeads = parsed.length;
  const totalValue = parsed.reduce((s, l) => s + l.valueMM, 0);
  const avgScore = totalLeads > 0 ? Math.round(parsed.reduce((s, l) => s + l.score, 0) / totalLeads) : 0;
  const hotLeads = parsed.filter((l) => l.score >= 90).length;

  /* Stage waterfall */
  const stageData = useMemo(() => {
    return STAGE_ORDER.map((stage) => {
      const group = parsed.filter((l) => l.stage === stage);
      return {
        name: fmtLabel(stage),
        value: Math.round(group.reduce((s, l) => s + l.valueMM, 0) * 10) / 10,
        count: group.length,
        fill: STAGE_COLORS[stage],
      };
    });
  }, [parsed]);

  /* By type */
  const typeData = useMemo(() => {
    const map: Record<string, { value: number; count: number }> = {};
    parsed.forEach((l) => {
      if (!map[l.type]) map[l.type] = { value: 0, count: 0 };
      map[l.type].value += l.valueMM;
      map[l.type].count += 1;
    });
    return Object.entries(map).map(([k, v]) => ({
      name: fmtLabel(k),
      value: Math.round(v.value * 10) / 10,
      count: v.count,
      fill: TYPE_COLORS[k] || '#64748B',
    }));
  }, [parsed]);

  /* By region */
  const regionData = useMemo(() => {
    const map: Record<string, { value: number; count: number }> = {};
    parsed.forEach((l) => {
      if (!map[l.region]) map[l.region] = { value: 0, count: 0 };
      map[l.region].value += l.valueMM;
      map[l.region].count += 1;
    });
    return Object.entries(map).map(([k, v]) => ({
      name: fmtLabel(k),
      value: Math.round(v.value * 10) / 10,
      count: v.count,
      fill: REGION_COLORS[k] || '#64748B',
    }));
  }, [parsed]);

  /* By solution fit */
  const fitData = useMemo(() => {
    const map: Record<string, { value: number; count: number }> = {};
    parsed.forEach((l) => {
      if (!map[l.fit]) map[l.fit] = { value: 0, count: 0 };
      map[l.fit].value += l.valueMM;
      map[l.fit].count += 1;
    });
    return Object.entries(map).map(([k, v]) => ({
      name: k.toUpperCase(),
      value: Math.round(v.value * 10) / 10,
      count: v.count,
      fill: FIT_COLORS[k] || '#64748B',
    }));
  }, [parsed]);

  /* Funnel data for FunnelChart (descending by stage order) */
  const funnelData = useMemo(() => {
    return STAGE_ORDER.map((stage) => {
      const group = parsed.filter((l) => l.stage === stage);
      return {
        name: fmtLabel(stage),
        value: group.length,
        dollarValue: Math.round(group.reduce((s, l) => s + l.valueMM, 0) * 10) / 10,
        fill: STAGE_COLORS[stage],
      };
    });
  }, [parsed]);

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <p style={{ color: '#64748B', fontSize: '1.1rem' }}>Loading pipeline data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Lead Pipeline Value Waterfall</h1>
          <p className="typo-caption mt-1">Total estimated pipeline value by stage, type, region, and solution fit</p>
        </div>
        <span className="text-[1.1rem] font-mono" style={{ color: '#283848' }}>
          {totalLeads} leads tracked
        </span>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-4 gap-4">
        <SummaryCard icon={Users} label="Total Leads" value={String(totalLeads)} accent="#3399FF" />
        <SummaryCard icon={DollarSign} label="Total Pipeline Value" value={fmtDollars(totalValue)} accent="#00CC88" />
        <SummaryCard icon={TrendingUp} label="Avg Score" value={String(avgScore)} accent="#FFAA33" />
        <SummaryCard icon={Flame} label="Hot Leads (90+)" value={String(hotLeads)} accent="#FF3366" />
      </div>

      {/* Row 1: Stage Waterfall + Funnel */}
      <div className="grid grid-cols-2 gap-4">
        {/* Stage Value Waterfall Bar Chart */}
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Pipeline Value by Stage
          </h2>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={stageData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: '1rem' }} axisLine={{ stroke: '#283848' }} />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                axisLine={{ stroke: '#283848' }}
                tickFormatter={(v: number) => fmtDollars(v)}
              />
              <Tooltip content={<DollarTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={64}>
                {stageData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Funnel Chart - lead count by stage */}
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Lead Funnel by Stage (Count)
          </h2>
          <ResponsiveContainer width="100%" height={320}>
            <FunnelChart>
              <Tooltip contentStyle={tooltipStyle} />
              <Funnel dataKey="value" data={funnelData} isAnimationActive>
                <LabelList
                  position="right"
                  fill="#E2E8F0"
                  stroke="none"
                  fontSize="1rem"
                  dataKey="name"
                />
                {funnelData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: By Type + By Region */}
      <div className="grid grid-cols-2 gap-4">
        {/* Value by Lead Type */}
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Pipeline Value by Lead Type
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={typeData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: '1rem' }} axisLine={{ stroke: '#283848' }} />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                axisLine={{ stroke: '#283848' }}
                tickFormatter={(v: number) => fmtDollars(v)}
              />
              <Tooltip content={<DollarTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={64}>
                {typeData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Value by Region */}
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Pipeline Value by Region
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regionData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: '1rem' }} axisLine={{ stroke: '#283848' }} />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                axisLine={{ stroke: '#283848' }}
                tickFormatter={(v: number) => fmtDollars(v)}
              />
              <Tooltip content={<DollarTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={64}>
                {regionData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: By Solution Fit */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Pipeline Value by Solution Fit
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fitData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: '1rem' }} axisLine={{ stroke: '#283848' }} />
              <YAxis
                tick={{ fill: '#94A3B8', fontSize: '1rem' }}
                axisLine={{ stroke: '#283848' }}
                tickFormatter={(v: number) => fmtDollars(v)}
              />
              <Tooltip content={<DollarTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={64}>
                {fitData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Leads by Value table */}
        <div className="card p-4" style={{ background: '#0F1520' }}>
          <h2 style={{ color: '#E2E8F0', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>
            Top Leads by Estimated Value
          </h2>
          <div style={{ overflowY: 'auto', maxHeight: 280 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #283848' }}>
                  <th style={{ textAlign: 'left', padding: '8px 4px', color: '#64748B', fontSize: '1rem', fontWeight: 500 }}>Company</th>
                  <th style={{ textAlign: 'left', padding: '8px 4px', color: '#64748B', fontSize: '1rem', fontWeight: 500 }}>Stage</th>
                  <th style={{ textAlign: 'right', padding: '8px 4px', color: '#64748B', fontSize: '1rem', fontWeight: 500 }}>Value</th>
                  <th style={{ textAlign: 'right', padding: '8px 4px', color: '#64748B', fontSize: '1rem', fontWeight: 500 }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {[...parsed]
                  .sort((a, b) => b.valueMM - a.valueMM)
                  .slice(0, 10)
                  .map((l, i) => (
                    <tr key={l.id || i} style={{ borderBottom: '1px solid #182030' }}>
                      <td style={{ padding: '6px 4px', color: '#E2E8F0', fontSize: '1rem' }}>
                        {l.company_name || l.title || 'Unknown'}
                      </td>
                      <td style={{ padding: '6px 4px' }}>
                        <span
                          style={{
                            color: STAGE_COLORS[l.stage] || '#94A3B8',
                            fontSize: '1rem',
                            fontWeight: 500,
                            textTransform: 'capitalize',
                          }}
                        >
                          {l.stage}
                        </span>
                      </td>
                      <td style={{ padding: '6px 4px', color: '#00CC88', fontSize: '1rem', textAlign: 'right', fontFamily: 'monospace' }}>
                        {fmtDollars(l.valueMM)}
                      </td>
                      <td style={{ padding: '6px 4px', textAlign: 'right' }}>
                        <span
                          style={{
                            color: l.score >= 80 ? '#00CC88' : l.score >= 60 ? '#FFAA33' : '#FF3366',
                            fontSize: '1rem',
                            fontWeight: 600,
                            fontFamily: 'monospace',
                          }}
                        >
                          {l.score}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Summary Card ── */
function SummaryCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent: string }) {
  return (
    <div
      className="card p-4 flex items-center gap-4"
      style={{ background: '#0F1520', borderLeft: `3px solid ${accent}` }}
    >
      <div
        className="rounded-lg p-2.5 flex items-center justify-center"
        style={{ background: `${accent}18`, width: 44, height: 44 }}
      >
        <Icon style={{ color: accent, width: 22, height: 22 }} />
      </div>
      <div>
        <p style={{ color: '#64748B', fontSize: '1rem', margin: 0 }}>{label}</p>
        <p style={{ color: '#E2E8F0', fontSize: '1.4rem', fontWeight: 700, margin: '2px 0 0', fontFamily: 'monospace' }}>
          {value}
        </p>
      </div>
    </div>
  );
}
