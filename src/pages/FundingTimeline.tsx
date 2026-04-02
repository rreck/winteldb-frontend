import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../lib/api';

const tierColors: Record<number, string> = { 1: '#FF3366', 2: '#FFAA33', 3: '#506880' };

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
  is_competitor: boolean;
  is_omnitrust: boolean;
  funding_total: string;
  last_funding_round: string;
  last_funding_date: string;
  estimated_revenue: string;
}

function parseFunding(val: string): number {
  if (!val) return 0;
  const m = val.match(/\$?([\d.]+)\s*(B|M|K)?/i);
  if (!m) return 0;
  const num = parseFloat(m[1]);
  const unit = (m[2] || 'M').toUpperCase();
  if (unit === 'B') return num * 1000;
  if (unit === 'K') return num / 1000;
  return num;
}

function parseDate(dateStr: string): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.getTime();
}

function formatDate(dateStr: string): string {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatFunding(val: number): string {
  if (val >= 1000) return `$${(val / 1000).toFixed(1)}B`;
  if (val > 0) return `$${val.toFixed(1)}M`;
  return 'N/A';
}

interface ChartEntry {
  name: string;
  fullName: string;
  funding: number;
  date: number;
  dateLabel: string;
  round: string;
  revenue: string;
  tier: number;
}

export default function FundingTimeline() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<'funding' | 'date' | 'name'>('funding');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    api.get<Company[]>('/companies')
      .then(setCompanies)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fundingData: ChartEntry[] = companies
    .filter(c => c.is_competitor && c.company_name && (c.funding_total || c.last_funding_date))
    .map(c => {
      const funding = parseFunding(c.funding_total);
      const dateMs = parseDate(c.last_funding_date);
      return {
        name: c.company_name.length > 18 ? c.company_name.substring(0, 16) + '..' : c.company_name,
        fullName: c.company_name,
        funding,
        date: dateMs || 0,
        dateLabel: formatDate(c.last_funding_date),
        round: c.last_funding_round || 'Unknown',
        revenue: c.estimated_revenue || 'N/A',
        tier: c.tier,
      };
    })
    .filter(c => c.funding > 0)
    .sort((a, b) => b.funding - a.funding);

  // Chart data sorted by date for timeline view
  const chartData = [...fundingData].sort((a, b) => a.date - b.date);

  // Table data with sortable columns
  const tableData = [...fundingData].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'funding') cmp = a.funding - b.funding;
    else if (sortField === 'date') cmp = a.date - b.date;
    else cmp = a.fullName.localeCompare(b.fullName);
    return sortAsc ? cmp : -cmp;
  });

  const handleSort = (field: 'funding' | 'date' | 'name') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const sortIndicator = (field: string) => {
    if (sortField !== field) return '';
    return sortAsc ? ' \u25B2' : ' \u25BC';
  };

  const maxFunding = Math.max(...fundingData.map(d => d.funding), 1);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Competitor Funding Timeline</h1>
          <p className="typo-caption mt-1">
            Who raised when, how much — {fundingData.length} competitors with funding data
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center" style={{ color: '#506880', fontSize: '1.1rem' }}>
          Loading funding data...
        </div>
      ) : fundingData.length === 0 ? (
        <div className="card p-8 text-center" style={{ color: '#506880', fontSize: '1.1rem' }}>
          No competitor funding data available.
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5" style={{ borderTop: '3px solid #FF3366' }}>
              <div style={{ color: '#506880', fontSize: '1rem', marginBottom: 4 }}>Total Tracked Funding</div>
              <div style={{ color: '#E2E8F0', fontSize: '1.6rem', fontWeight: 700 }}>
                {formatFunding(fundingData.reduce((sum, d) => sum + d.funding, 0))}
              </div>
            </div>
            <div className="card p-5" style={{ borderTop: '3px solid #FFAA33' }}>
              <div style={{ color: '#506880', fontSize: '1rem', marginBottom: 4 }}>Largest Round</div>
              <div style={{ color: '#E2E8F0', fontSize: '1.6rem', fontWeight: 700 }}>
                {formatFunding(maxFunding)}
              </div>
              <div style={{ color: '#8098B0', fontSize: '0.9rem', marginTop: 2 }}>
                {fundingData[0]?.fullName}
              </div>
            </div>
            <div className="card p-5" style={{ borderTop: '3px solid #0066FF' }}>
              <div style={{ color: '#506880', fontSize: '1rem', marginBottom: 4 }}>Companies with Funding</div>
              <div style={{ color: '#E2E8F0', fontSize: '1.6rem', fontWeight: 700 }}>
                {fundingData.length}
              </div>
            </div>
          </div>

          {/* Horizontal Bar Chart — Funding by Company */}
          <div className="card p-6">
            <h2 style={{ color: '#E2E8F0', fontSize: '1.3rem', fontWeight: 700, marginBottom: 4 }}>
              Funding by Company
            </h2>
            <p style={{ color: '#506880', fontSize: '1rem', marginBottom: 16 }}>
              Bar width = total funding raised. Color = competitor tier.
            </p>
            <ResponsiveContainer width="100%" height={Math.max(400, chartData.length * 44)}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
                <XAxis
                  type="number"
                  stroke="#506880"
                  fontSize={13}
                  tickFormatter={(v: number) => `$${v}M`}
                  label={{ value: 'Total Funding ($M)', position: 'bottom', fill: '#506880', fontSize: 13, dy: 10 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#506880"
                  fontSize={13}
                  width={160}
                  tick={{ fill: '#E2E8F0' }}
                />
                <Tooltip
                  content={({ payload }: any) => {
                    if (!payload || !payload.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div style={tooltipStyle}>
                        <div style={{ fontWeight: 700, color: '#E2E8F0', marginBottom: 6 }}>{d?.fullName}</div>
                        <div style={{ color: '#00CC88' }}>Total Raised: {formatFunding(d?.funding)}</div>
                        <div style={{ color: '#66BBFF' }}>Last Round: {d?.round}</div>
                        <div style={{ color: '#FFAA33' }}>Date: {d?.dateLabel}</div>
                        <div style={{ color: '#8098B0' }}>Revenue: {d?.revenue}</div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="funding" radius={[0, 6, 6, 0]} barSize={24}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={tierColors[entry.tier] || '#506880'} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="flex gap-6 mt-4 justify-center" style={{ fontSize: '1rem', color: '#8098B0' }}>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: '#FF3366' }} /> Tier 1
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: '#FFAA33' }} /> Tier 2
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: '#506880' }} /> Tier 3
              </span>
            </div>
          </div>

          {/* Funding Table */}
          <div className="card p-6">
            <h2 style={{ color: '#E2E8F0', fontSize: '1.3rem', fontWeight: 700, marginBottom: 16 }}>
              Funding Details
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #182030' }}>
                    <th
                      onClick={() => handleSort('name')}
                      style={{
                        textAlign: 'left', padding: '12px 16px', color: '#506880',
                        fontWeight: 600, cursor: 'pointer', userSelect: 'none', fontSize: '1rem',
                      }}
                    >
                      Company{sortIndicator('name')}
                    </th>
                    <th
                      onClick={() => handleSort('funding')}
                      style={{
                        textAlign: 'right', padding: '12px 16px', color: '#506880',
                        fontWeight: 600, cursor: 'pointer', userSelect: 'none', fontSize: '1rem',
                      }}
                    >
                      Total Raised{sortIndicator('funding')}
                    </th>
                    <th style={{ textAlign: 'left', padding: '12px 16px', color: '#506880', fontWeight: 600, fontSize: '1rem' }}>
                      Last Round
                    </th>
                    <th
                      onClick={() => handleSort('date')}
                      style={{
                        textAlign: 'left', padding: '12px 16px', color: '#506880',
                        fontWeight: 600, cursor: 'pointer', userSelect: 'none', fontSize: '1rem',
                      }}
                    >
                      Date{sortIndicator('date')}
                    </th>
                    <th style={{ textAlign: 'right', padding: '12px 16px', color: '#506880', fontWeight: 600, fontSize: '1rem' }}>
                      Revenue
                    </th>
                    <th style={{ textAlign: 'center', padding: '12px 16px', color: '#506880', fontWeight: 600, fontSize: '1rem' }}>
                      Tier
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: '1px solid #182030',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#141C2A')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '12px 16px', color: '#E2E8F0', fontWeight: 600, fontSize: '1rem' }}>
                        <span className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ background: tierColors[row.tier] || '#506880', flexShrink: 0 }}
                          />
                          {row.fullName}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#00CC88', fontWeight: 700, textAlign: 'right', fontSize: '1rem' }}>
                        {formatFunding(row.funding)}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#8098B0', fontSize: '1rem' }}>
                        {row.round}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#8098B0', fontSize: '1rem' }}>
                        {row.dateLabel}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#66BBFF', textAlign: 'right', fontSize: '1rem' }}>
                        {row.revenue}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 12px',
                            borderRadius: '12px',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            color: '#fff',
                            background: tierColors[row.tier] || '#506880',
                          }}
                        >
                          T{row.tier}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
