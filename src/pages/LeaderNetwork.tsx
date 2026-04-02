import { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Users, Building2, Linkedin, LayoutGrid, List, Network, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../lib/api';

interface Company {
  id: string;
  company_name: string;
  short_name: string;
  tier: number;
  is_competitor: boolean;
  logo_url: string;
}

interface Leader {
  id: string;
  person_name: string;
  title: string;
  linkedin_url: string;
  company_id: string;
  company_name: string;
  company_logo_url: string;
  company_tier: number;
}

const TIER_COLORS: Record<number, string> = {
  0: '#0066FF',
  1: '#FF3366',
  2: '#FFAA33',
  3: '#506880',
};

const GRADIENT_PAIRS = [
  ['#0066FF', '#AA44FF'],
  ['#FF3366', '#FFAA33'],
  ['#00CC88', '#0066FF'],
  ['#AA44FF', '#FF3366'],
  ['#FFAA33', '#00CC88'],
  ['#66BBFF', '#AA44FF'],
  ['#FF5577', '#FFD700'],
  ['#3399FF', '#33FFAA'],
];

function getInitials(name: string): string {
  return name
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function getGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % GRADIENT_PAIRS.length;
  return `linear-gradient(135deg, ${GRADIENT_PAIRS[idx][0]}, ${GRADIENT_PAIRS[idx][1]})`;
}

function LeaderCard({ leader }: { leader: Leader }) {
  const tierColor = TIER_COLORS[leader.company_tier] || TIER_COLORS[3];

  return (
    <div
      className="card p-5 transition-all hover:scale-[1.01]"
      style={{ borderLeft: `4px solid ${tierColor}` }}
    >
      <div className="flex items-start gap-4">
        {/* Initials Avatar */}
        <div
          className="flex-shrink-0 rounded-full flex items-center justify-center text-[1rem] font-bold"
          style={{
            width: 52,
            height: 52,
            background: getGradient(leader.person_name),
            color: '#fff',
            letterSpacing: '0.05em',
          }}
        >
          {getInitials(leader.person_name)}
        </div>

        <div className="flex-1 min-w-0">
          {/* Name */}
          <h3
            className="text-[1.15rem] font-bold truncate"
            style={{ color: '#E2E8F0' }}
          >
            {leader.person_name}
          </h3>

          {/* Title */}
          <p
            className="text-[1rem] mt-0.5 truncate"
            style={{ color: '#66BBFF' }}
          >
            {leader.title || 'Executive'}
          </p>

          {/* Company */}
          <div className="flex items-center gap-2 mt-2">
            {leader.company_logo_url ? (
              <img
                src={leader.company_logo_url}
                alt=""
                className="rounded bg-white flex-shrink-0"
                style={{
                  width: 22,
                  height: 22,
                  objectFit: 'contain',
                  padding: 2,
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <Building2
                className="w-4 h-4 flex-shrink-0"
                style={{ color: '#506880' }}
              />
            )}
            <span
              className="text-[0.95rem] font-medium truncate"
              style={{ color: '#94A3B8' }}
            >
              {leader.company_name}
            </span>
          </div>

          {/* LinkedIn */}
          {leader.linkedin_url && (
            <a
              href={leader.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 mt-2.5 text-[0.9rem] font-medium transition-colors"
              style={{ color: '#3399FF' }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = '#66BBFF')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = '#3399FF')
              }
            >
              <Linkedin className="w-3.5 h-3.5" />
              LinkedIn Profile
            </a>
          )}
        </div>
      </div>
    </div>
  );
}


/* ─── Partnership type ─── */
interface Partnership {
  partner_name: string;
  partnership_type: string;
  description: string;
}

/* ─── Signal type ─── */
interface Signal {
  day: string;
  signal_type: string;
  count: number;
}

const SIGNAL_COLORS: Record<string, string> = {
  market_move: '#3399FF',
  acquisition: '#FF3366',
  partnership: '#00CC88',
  product_launch: '#AA44FF',
  funding: '#FFAA33',
  certification: '#66BBFF',
  regulatory: '#FF5577',
  executive_change: '#FFD700',
};

/* ════════════════════════════════════════════════════════════
   NetworkGraph — SVG force-directed layout (no external lib)
   ════════════════════════════════════════════════════════════ */
function NetworkGraph({
  companies,
  leaders,
}: {
  companies: Company[];
  leaders: Leader[];
}) {
  const [partnerships, setPartnerships] = useState<
    Record<string, Partnership[]>
  >({});
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    text: string[];
  } | null>(null);
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});

  // Fetch partnerships for every company once
  useEffect(() => {
    let cancelled = false;
    async function fetchPartnerships() {
      const results: Record<string, Partnership[]> = {};
      await Promise.allSettled(
        companies.map((c) =>
          api
            .get<Partnership[]>(`/companies/${c.id}/partnerships`)
            .then((p) => {
              results[c.id] = Array.isArray(p) ? p : [];
            })
            .catch(() => {
              results[c.id] = [];
            })
        )
      );
      if (!cancelled) setPartnerships(results);
    }
    if (companies.length) fetchPartnerships();
    return () => {
      cancelled = true;
    };
  }, [companies]);

  // Compute layout positions once companies/leaders are ready
  useEffect(() => {
    if (!companies.length) return;
    const cx = 500;
    const cy = 400;
    const companyRadius = 280;
    const personOffset = 80;
    const pos: Record<string, { x: number; y: number }> = {};

    // Place companies in a circle
    companies.forEach((comp, i) => {
      const angle = (2 * Math.PI * i) / companies.length - Math.PI / 2;
      pos[`company-${comp.id}`] = {
        x: cx + companyRadius * Math.cos(angle),
        y: cy + companyRadius * Math.sin(angle),
      };
    });

    // Place people around their company
    const byCompany: Record<string, Leader[]> = {};
    leaders.forEach((l) => {
      if (!byCompany[l.company_id]) byCompany[l.company_id] = [];
      byCompany[l.company_id].push(l);
    });

    Object.entries(byCompany).forEach(([compId, ppl]) => {
      const parent = pos[`company-${compId}`];
      if (!parent) return;
      ppl.forEach((p, j) => {
        const angle = (2 * Math.PI * j) / ppl.length;
        pos[`person-${p.id}`] = {
          x: parent.x + personOffset * Math.cos(angle),
          y: parent.y + personOffset * Math.sin(angle),
        };
      });
    });

    setPositions(pos);
  }, [companies, leaders]);

  // Build partnership edges between companies
  const partnershipEdges = useMemo(() => {
    const edges: { from: string; to: string }[] = [];
    const nameToId: Record<string, string> = {};
    companies.forEach((c) => {
      nameToId[c.company_name.toLowerCase()] = c.id;
      if (c.short_name) nameToId[c.short_name.toLowerCase()] = c.id;
    });

    const seen = new Set<string>();
    companies.forEach((c) => {
      (partnerships[c.id] || []).forEach((p) => {
        const partnerKey = p.partner_name.toLowerCase();
        // check if partner_name matches any company name/short_name
        const matchId =
          nameToId[partnerKey] ||
          Object.entries(nameToId).find(([k]) =>
            partnerKey.includes(k) || k.includes(partnerKey)
          )?.[1];
        if (matchId && matchId !== c.id) {
          const edgeKey = [c.id, matchId].sort().join('-');
          if (!seen.has(edgeKey)) {
            seen.add(edgeKey);
            edges.push({ from: c.id, to: matchId });
          }
        }
      });
    });
    return edges;
  }, [companies, partnerships]);

  if (!Object.keys(positions).length) {
    return (
      <div className="card p-8 text-center" style={{ color: '#506880' }}>
        Computing network layout...
      </div>
    );
  }

  return (
    <div className="card p-4 relative" style={{ background: '#0B1018' }}>
      <svg
        viewBox="0 0 1000 800"
        className="w-full"
        style={{ maxHeight: '70vh' }}
        onMouseLeave={() => setTooltip(null)}
      >
        {/* Partnership edges (dashed) */}
        {partnershipEdges.map((e, i) => {
          const from = positions[`company-${e.from}`];
          const to = positions[`company-${e.to}`];
          if (!from || !to) return null;
          return (
            <line
              key={`pe-${i}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="#00CC88"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              opacity={0.5}
            />
          );
        })}

        {/* Person → Company edges */}
        {leaders.map((l) => {
          const pPos = positions[`person-${l.id}`];
          const cPos = positions[`company-${l.company_id}`];
          if (!pPos || !cPos) return null;
          return (
            <line
              key={`edge-${l.id}`}
              x1={pPos.x}
              y1={pPos.y}
              x2={cPos.x}
              y2={cPos.y}
              stroke="#283848"
              strokeWidth={1}
              opacity={0.6}
            />
          );
        })}

        {/* Company nodes */}
        {companies.map((c) => {
          const p = positions[`company-${c.id}`];
          if (!p) return null;
          const color = TIER_COLORS[c.tier] || TIER_COLORS[3];
          return (
            <g
              key={`cnode-${c.id}`}
              onMouseEnter={(ev) => {
                const svg = ev.currentTarget.closest('svg');
                if (!svg) return;
                setTooltip({
                  x: p.x,
                  y: p.y - 40,
                  text: [c.company_name, `Tier ${c.tier}`, `${(leaders.filter((l) => l.company_id === c.id)).length} leaders`],
                });
              }}
              onMouseLeave={() => setTooltip(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={p.x} cy={p.y} r={30} fill={color} opacity={0.85} />
              <text
                x={p.x}
                y={p.y + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#fff"
                fontSize={9}
                fontWeight={700}
              >
                {(c.short_name || c.company_name).slice(0, 8)}
              </text>
            </g>
          );
        })}

        {/* Person nodes */}
        {leaders.map((l) => {
          const p = positions[`person-${l.id}`];
          if (!p) return null;
          const color = TIER_COLORS[l.company_tier] || TIER_COLORS[3];
          return (
            <circle
              key={`pnode-${l.id}`}
              cx={p.x}
              cy={p.y}
              r={12}
              fill={color}
              opacity={0.6}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() =>
                setTooltip({
                  x: p.x,
                  y: p.y - 22,
                  text: [l.person_name, l.title || 'Executive', l.company_name],
                })
              }
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}

        {/* Tooltip */}
        {tooltip && (
          <g>
            <rect
              x={tooltip.x - 90}
              y={tooltip.y - tooltip.text.length * 16 - 8}
              width={180}
              height={tooltip.text.length * 16 + 12}
              rx={6}
              fill="#1A2332"
              stroke="#283848"
              strokeWidth={1}
            />
            {tooltip.text.map((line, i) => (
              <text
                key={i}
                x={tooltip.x}
                y={tooltip.y - (tooltip.text.length - 1 - i) * 16 - 6}
                textAnchor="middle"
                fill={i === 0 ? '#E2E8F0' : '#66BBFF'}
                fontSize={i === 0 ? 11 : 10}
                fontWeight={i === 0 ? 700 : 400}
              >
                {line}
              </text>
            ))}
          </g>
        )}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-3 px-2" style={{ color: '#506880', fontSize: '0.85rem' }}>
        <span className="flex items-center gap-1.5">
          <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: TIER_COLORS[0] }} />
          Tier 0
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: TIER_COLORS[1] }} />
          Tier 1
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: TIER_COLORS[2] }} />
          Tier 2
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: TIER_COLORS[3] }} />
          Tier 3
        </span>
        <span className="flex items-center gap-1.5">
          <span style={{ display: 'inline-block', width: 20, height: 0, borderTop: '2px dashed #00CC88' }} />
          Partnership
        </span>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SignalTimeline — recharts stacked bar + scrollable list
   ════════════════════════════════════════════════════════════ */
function SignalTimeline() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Signal[]>('/dashboard/signal-timeline')
      .then((data) => {
        if (!cancelled) setSignals(Array.isArray(data) ? data : []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Pivot: one row per day, keys = signal_types
  const chartData = useMemo(() => {
    const byDay: Record<string, Record<string, number>> = {};
    signals.forEach((s) => {
      if (!byDay[s.day]) byDay[s.day] = { day: 0 } as any;
      (byDay[s.day] as any).day = s.day;
      byDay[s.day][s.signal_type] = (byDay[s.day][s.signal_type] || 0) + s.count;
    });
    return Object.values(byDay).sort((a: any, b: any) =>
      (a.day as string).localeCompare(b.day as string)
    );
  }, [signals]);

  const signalTypes = useMemo(() => {
    const types = new Set<string>();
    signals.forEach((s) => types.add(s.signal_type));
    return Array.from(types);
  }, [signals]);

  if (loading) {
    return (
      <div className="card p-8 text-center" style={{ color: '#506880' }}>
        Loading signal timeline...
      </div>
    );
  }

  if (!signals.length) {
    return (
      <div className="card p-12 text-center">
        <Clock className="w-12 h-12 mx-auto mb-4" style={{ color: '#283848' }} />
        <p className="text-[1.1rem]" style={{ color: '#506880' }}>
          No signal timeline data available
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stacked Bar Chart */}
      <div className="card p-4" style={{ background: '#0B1018' }}>
        <h3
          className="text-[1.05rem] font-semibold mb-3"
          style={{ color: '#E2E8F0' }}
        >
          Signal Activity Over Time
        </h3>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A2332" />
            <XAxis
              dataKey="day"
              tick={{ fill: '#506880', fontSize: 11 }}
              tickFormatter={(v: string) => v.slice(5)}
              stroke="#283848"
            />
            <YAxis
              tick={{ fill: '#506880', fontSize: 11 }}
              stroke="#283848"
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: '#1A2332',
                border: '1px solid #283848',
                borderRadius: 8,
                color: '#E2E8F0',
                fontSize: '0.85rem',
              }}
            />
            <Legend
              wrapperStyle={{ color: '#506880', fontSize: '0.8rem' }}
            />
            {signalTypes.map((st) => (
              <Bar
                key={st}
                dataKey={st}
                stackId="signals"
                fill={SIGNAL_COLORS[st] || '#506880'}
                name={st.replace(/_/g, ' ')}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent signals list */}
      <div className="card p-4" style={{ background: '#0B1018' }}>
        <h3
          className="text-[1.05rem] font-semibold mb-3"
          style={{ color: '#E2E8F0' }}
        >
          Recent Signals
        </h3>
        <div
          className="space-y-2 overflow-y-auto"
          style={{ maxHeight: 320 }}
        >
          {[...signals]
            .sort((a, b) => b.day.localeCompare(a.day))
            .slice(0, 50)
            .map((s, i) => (
              <div
                key={`${s.day}-${s.signal_type}-${i}`}
                className="flex items-center gap-3 p-2 rounded"
                style={{
                  background: '#0F1520',
                  border: '1px solid #1A2332',
                }}
              >
                <span
                  className="flex-shrink-0 rounded-full"
                  style={{
                    width: 10,
                    height: 10,
                    background: SIGNAL_COLORS[s.signal_type] || '#506880',
                  }}
                />
                <span
                  className="text-[0.85rem] font-medium"
                  style={{ color: '#E2E8F0', minWidth: 80 }}
                >
                  {s.day}
                </span>
                <span
                  className="text-[0.85rem] px-2 py-0.5 rounded"
                  style={{
                    background: (SIGNAL_COLORS[s.signal_type] || '#506880') + '22',
                    color: SIGNAL_COLORS[s.signal_type] || '#506880',
                    fontWeight: 600,
                  }}
                >
                  {s.signal_type.replace(/_/g, ' ')}
                </span>
                <span
                  className="text-[0.85rem] ml-auto"
                  style={{ color: '#506880' }}
                >
                  x{s.count}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}


export default function LeaderNetwork() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'all' | 'byCompany' | 'network' | 'timeline'>('all');

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      try {
        const allCompanies = await api.get<any[]>('/companies');
        if (cancelled) return;

        const competitors = allCompanies
          .filter((c: any) => c.is_competitor)
          .map((c: any) => ({
            id: c.id,
            company_name: c.company_name || c.short_name || 'Unknown',
            short_name: c.short_name || c.company_name || '',
            tier: c.tier ?? 3,
            is_competitor: c.is_competitor ?? false,
            logo_url: c.logo_url || '',
          }));

        setCompanies(competitors);

        // Fetch leadership for each competitor in parallel
        const leadershipResults = await Promise.allSettled(
          competitors.map((comp) =>
            api
              .get<any[]>(`/companies/${comp.id}/leadership`)
              .then((leaders) =>
                leaders.map((l: any) => ({
                  id: l.id || `${comp.id}-${l.person_name}`,
                  person_name: l.person_name || 'Unknown',
                  title: l.title || '',
                  linkedin_url: l.linkedin_url || '',
                  company_id: comp.id,
                  company_name: comp.company_name,
                  company_logo_url: comp.logo_url,
                  company_tier: comp.tier,
                }))
              )
          )
        );

        if (cancelled) return;

        const allLeaders: Leader[] = [];
        for (const result of leadershipResults) {
          if (result.status === 'fulfilled' && Array.isArray(result.value)) {
            allLeaders.push(...result.value);
          }
        }

        setLeaders(allLeaders);
      } catch {
        // API failure — show empty state
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  // Filtering
  const filtered = useMemo(() => {
    return leaders.filter((l) => {
      if (
        search &&
        !l.person_name.toLowerCase().includes(search.toLowerCase()) &&
        !l.title.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (companyFilter !== 'all' && l.company_id !== companyFilter) {
        return false;
      }
      return true;
    });
  }, [leaders, search, companyFilter]);

  // Sorted for A-Z view
  const sortedAZ = useMemo(() => {
    return [...filtered].sort((a, b) =>
      a.person_name.localeCompare(b.person_name)
    );
  }, [filtered]);

  // Grouped by company
  const groupedByCompany = useMemo(() => {
    const groups: Record<
      string,
      { company: Company; leaders: Leader[] }
    > = {};
    for (const l of filtered) {
      if (!groups[l.company_id]) {
        const comp = companies.find((c) => c.id === l.company_id);
        groups[l.company_id] = {
          company: comp || {
            id: l.company_id,
            company_name: l.company_name,
            short_name: '',
            tier: l.company_tier,
            is_competitor: true,
            logo_url: l.company_logo_url,
          },
          leaders: [],
        };
      }
      groups[l.company_id].leaders.push(l);
    }
    // Sort groups by company name
    return Object.values(groups).sort((a, b) =>
      a.company.company_name.localeCompare(b.company.company_name)
    );
  }, [filtered, companies]);

  const companiesWithLeaders = useMemo(() => {
    const ids = new Set(leaders.map((l) => l.company_id));
    return companies.filter((c) => ids.has(c.id));
  }, [leaders, companies]);

  if (loading) {
    return (
      <div className="p-8 text-center" style={{ color: '#64748B' }}>
        <div className="text-[1.1rem]">Loading leader network...</div>
        <div className="text-[0.95rem] mt-2" style={{ color: '#506880' }}>
          Fetching leadership data across all competitors
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Leader Network</h1>
          <p className="typo-caption mt-1">
            Competitor executives and their connections
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          className="card p-4 text-center"
          style={{ borderTop: '3px solid #0066FF' }}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Users className="w-4 h-4" style={{ color: '#0066FF' }} />
            <span className="typo-label">Total Leaders</span>
          </div>
          <div
            className="text-[1.8rem] font-bold"
            style={{ color: '#66BBFF' }}
          >
            {leaders.length}
          </div>
        </div>
        <div
          className="card p-4 text-center"
          style={{ borderTop: '3px solid #AA44FF' }}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Building2 className="w-4 h-4" style={{ color: '#AA44FF' }} />
            <span className="typo-label">Companies Covered</span>
          </div>
          <div
            className="text-[1.8rem] font-bold"
            style={{ color: '#CC88FF' }}
          >
            {companiesWithLeaders.length}
          </div>
        </div>
        <div
          className="card p-4 text-center"
          style={{ borderTop: '3px solid #FF3366' }}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Linkedin className="w-4 h-4" style={{ color: '#FF3366' }} />
            <span className="typo-label">LinkedIn Profiles</span>
          </div>
          <div
            className="text-[1.8rem] font-bold"
            style={{ color: '#FF5577' }}
          >
            {leaders.filter((l) => l.linkedin_url).length}
          </div>
        </div>
        <div
          className="card p-4 text-center"
          style={{ borderTop: '3px solid #00CC88' }}
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Users className="w-4 h-4" style={{ color: '#00CC88' }} />
            <span className="typo-label">Avg per Company</span>
          </div>
          <div
            className="text-[1.8rem] font-bold"
            style={{ color: '#33FFAA' }}
          >
            {companiesWithLeaders.length > 0
              ? Math.round(leaders.length / companiesWithLeaders.length)
              : 0}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="relative flex-1 max-w-xs">
          <Search
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2"
            style={{ color: '#64748B' }}
          />
          <input
            type="text"
            placeholder="Search by name or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-8 pr-3 py-1.5 w-full"
          />
        </div>
        <Filter className="w-3.5 h-3.5" style={{ color: '#64748B' }} />
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name}
            </option>
          ))}
        </select>

        {/* View Toggle */}
        <div className="flex gap-1 ml-auto">
          <button
            onClick={() => setViewMode('all')}
            className="flex items-center gap-1.5 transition-all"
            style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              fontWeight: viewMode === 'all' ? 700 : 500,
              color: viewMode === 'all' ? '#fff' : '#506880',
              background: viewMode === 'all' ? '#0066FF' : '#0F1520',
              border: '1px solid #283848',
              borderRadius: '6px',
            }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            All Leaders A-Z
          </button>
          <button
            onClick={() => setViewMode('byCompany')}
            className="flex items-center gap-1.5 transition-all"
            style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              fontWeight: viewMode === 'byCompany' ? 700 : 500,
              color: viewMode === 'byCompany' ? '#fff' : '#506880',
              background: viewMode === 'byCompany' ? '#AA44FF' : '#0F1520',
              border: '1px solid #283848',
              borderRadius: '6px',
            }}
          >
            <List className="w-3.5 h-3.5" />
            By Company
          </button>
          <button
            onClick={() => setViewMode('network')}
            className="flex items-center gap-1.5 transition-all"
            style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              fontWeight: viewMode === 'network' ? 700 : 500,
              color: viewMode === 'network' ? '#fff' : '#506880',
              background: viewMode === 'network' ? '#00CC88' : '#0F1520',
              border: '1px solid #283848',
              borderRadius: '6px',
            }}
          >
            <Network className="w-3.5 h-3.5" />
            Network
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className="flex items-center gap-1.5 transition-all"
            style={{
              padding: '8px 16px',
              fontSize: '0.9rem',
              fontWeight: viewMode === 'timeline' ? 700 : 500,
              color: viewMode === 'timeline' ? '#fff' : '#506880',
              background: viewMode === 'timeline' ? '#FF3366' : '#0F1520',
              border: '1px solid #283848',
              borderRadius: '6px',
            }}
          >
            <Clock className="w-3.5 h-3.5" />
            Timeline
          </button>
        </div>
      </div>

      {/* Results count */}
      <div className="text-[0.95rem]" style={{ color: '#506880' }}>
        Showing {filtered.length} of {leaders.length} leaders
        {companyFilter !== 'all' && (
          <span>
            {' '}
            at{' '}
            <span style={{ color: '#66BBFF', fontWeight: 600 }}>
              {companies.find((c) => c.id === companyFilter)?.company_name}
            </span>
          </span>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Users
            className="w-12 h-12 mx-auto mb-4"
            style={{ color: '#283848' }}
          />
          <p className="text-[1.1rem]" style={{ color: '#506880' }}>
            {leaders.length === 0
              ? 'No leadership data available yet'
              : 'No leaders match your current filters'}
          </p>
        </div>
      ) : viewMode === 'all' ? (
        /* All Leaders A-Z Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedAZ.map((leader) => (
            <LeaderCard key={leader.id} leader={leader} />
          ))}
        </div>
      ) : viewMode === 'network' ? (
        /* Force-directed Network Graph */
        <NetworkGraph companies={companies} leaders={filtered} />
      ) : viewMode === 'timeline' ? (
        /* Signal Timeline */
        <SignalTimeline />
      ) : (
        /* Grouped by Company */
        <div className="space-y-6">
          {groupedByCompany.map((group) => {
            const tierColor =
              TIER_COLORS[group.company.tier] || TIER_COLORS[3];
            return (
              <div key={group.company.id}>
                {/* Company Header */}
                <div
                  className="flex items-center gap-3 mb-3 pb-2"
                  style={{ borderBottom: `2px solid ${tierColor}` }}
                >
                  {group.company.logo_url ? (
                    <img
                      src={group.company.logo_url}
                      alt=""
                      className="rounded-lg bg-white flex-shrink-0"
                      style={{
                        width: 36,
                        height: 36,
                        objectFit: 'contain',
                        padding: 4,
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div
                      className="flex-shrink-0 rounded-lg flex items-center justify-center text-[0.85rem] font-bold"
                      style={{
                        width: 36,
                        height: 36,
                        background: `linear-gradient(135deg, ${tierColor}, #AA44FF)`,
                        color: '#fff',
                      }}
                    >
                      {getInitials(group.company.company_name)}
                    </div>
                  )}
                  <div>
                    <h2
                      className="text-[1.2rem] font-bold"
                      style={{ color: '#E2E8F0' }}
                    >
                      {group.company.company_name}
                    </h2>
                    <span
                      className="text-[0.9rem]"
                      style={{ color: '#506880' }}
                    >
                      {group.leaders.length} leader
                      {group.leaders.length !== 1 ? 's' : ''} | Tier{' '}
                      {group.company.tier}
                    </span>
                  </div>
                </div>

                {/* Leaders Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.leaders
                    .sort((a, b) =>
                      a.person_name.localeCompare(b.person_name)
                    )
                    .map((leader) => (
                      <LeaderCard key={leader.id} leader={leader} />
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
