import { useState, useEffect } from 'react';
import { Swords, RefreshCw, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { battlecards as mockBattlecards, companies as mockCompanies } from '../lib/mockData';
import api from '../lib/api';

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '6px',
  fontSize: '14px',
};

/* Section accent colors using Luscher semiotics */
const sectionConfig: Record<string, { border: string; title: string }> = {
  overview: { border: '#3399FF', title: '#66BBFF' },
  sell: { border: '#AA44FF', title: '#CC88FF' },
  win: { border: '#FF3366', title: '#FF5577' },
  weak: { border: '#00CC88', title: '#33FFAA' },
  beat: { border: '#0066FF', title: '#66BBFF' },
  moves: { border: '#FFAA33', title: '#FFD700' },
};

export default function Battlecards() {
  const [battlecards, setBattlecards] = useState(mockBattlecards);
  const [companies, setCompanies] = useState(mockCompanies);
  const [selectedId, setSelectedId] = useState(mockBattlecards[0]?.competitor_id || '');

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/battlecards').catch(() => null),
      api.get<any[]>('/companies').catch(() => null),
    ]).then(([bc, co]) => {
      if (bc && bc.length > 0) {
        const mapped = bc.map((b: any) => ({
          id: b.id,
          competitor_id: b.competitor_id,
          competitor_name: b.company_name || '',
          version: b.version || 1,
          overview: b.overview || '',
          what_they_sell: b.what_they_sell || '',
          where_they_win: b.where_they_win || '',
          where_they_weak: b.where_they_weak || '',
          how_to_beat: b.how_to_beat || '',
          recent_moves: b.recent_moves || '',
          head_to_head: b.head_to_head || {},
          generated_at: b.generated_at || '',
        }));
        setBattlecards(mapped);
        if (mapped.length > 0) setSelectedId(mapped[0].competitor_id);
      }
      if (co && co.length > 0) {
        const mapped = co.map((c: any) => ({
          id: c.id, name: c.company_name || '', url: c.website_url || '',
          tier: c.tier ?? 3, is_competitor: c.is_competitor ?? false,
          is_lead: c.is_lead ?? false, is_omnitrust: c.is_omnitrust ?? false,
          overlap_zone: c.description || '', markets: [], status: c.status || 'active',
          score: c.confidence_score ?? 50, last_signal_at: '', created_at: '',
        }));
        setCompanies(mapped);
      }
    });
  }, []);

  const competitors = companies.filter((c) => c.is_competitor);
  const card = battlecards.find((b) => b.competitor_id === selectedId);

  const h2hData = card ? Object.entries(card.head_to_head).map(([cap, scores]) => ({
    capability: cap.length > 18 ? cap.substring(0, 16) + '..' : cap,
    OmniTrust: scores.omnitrust,
    Competitor: scores.competitor,
  })) : [];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Battlecards</h1>
          <p className="typo-caption mt-1">Competitive intelligence kill sheets</p>
        </div>
      </div>

      {/* Selector */}
      <div className="filter-bar">
        <Swords className="w-4 h-4" style={{ color: '#3399FF' }} />
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="filter-select flex-1 max-w-xs"
        >
          {competitors.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {card && (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[1rem] font-mono" style={{ color: '#64748B' }}>v{card.version}</span>
            <span className="flex items-center gap-1 text-[1rem]" style={{ color: '#64748B' }}>
              <Clock className="w-3 h-3" />{new Date(card.generated_at).toLocaleDateString()}
            </span>
            <button className="btn-primary">
              <RefreshCw className="w-3 h-3" />Refresh
            </button>
          </div>
        )}
      </div>

      {card ? (
        <div className="space-y-4">
          {/* Sections Grid */}
          <div className="grid grid-cols-2 gap-4">
            <Section title="Company Overview" content={card.overview} accent="overview" />
            <Section title="What They Sell" content={card.what_they_sell} accent="sell" />
            <Section title="Where They Win" content={card.where_they_win} accent="win" />
            <Section title="Where They're Weak" content={card.where_they_weak} accent="weak" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Section title="How to Beat Them" content={card.how_to_beat} accent="beat" large />
            <Section title="Recent Moves" content={card.recent_moves} accent="moves" large />
          </div>

          {/* Head to Head Chart */}
          <div className="card p-5">
            <h3 className="typo-h3 mb-4">Head-to-Head Comparison</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={h2hData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
                <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={10} />
                <YAxis type="category" dataKey="capability" stroke="#64748B" fontSize={9} width={130} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '14px' }} />
                <Bar dataKey="OmniTrust" fill="#3399FF" radius={[0, 2, 2, 0]} barSize={12} />
                <Bar dataKey="Competitor" fill="#FF3366" radius={[0, 2, 2, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Swords className="w-8 h-8 mx-auto mb-3" style={{ color: '#283848' }} />
          <p className="typo-body">No battlecard generated for this competitor yet.</p>
          <p className="typo-caption mt-1">Battlecards are auto-generated by the SLM after the competitor crawler collects enough signals.</p>
        </div>
      )}
    </div>
  );
}

function Section({ title, content, accent, large }: { title: string; content: string; accent: string; large?: boolean }) {
  const cfg = sectionConfig[accent] || sectionConfig.overview;

  return (
    <div
      className="card p-4"
      style={{ borderLeft: `4px solid ${cfg.border}` }}
    >
      <h3 className="text-[1.05rem] font-semibold mb-2" style={{ color: cfg.title }}>{title}</h3>
      <p className={`text-[0.95rem] leading-relaxed ${large ? '' : 'line-clamp-6'}`} style={{ color: '#94A3B8' }}>
        {content}
      </p>
    </div>
  );
}
