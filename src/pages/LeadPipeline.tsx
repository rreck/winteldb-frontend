import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Clock } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { leads as mockLeads } from '../lib/mockData';
import api from '../lib/api';

const stages = ['new', 'qualified', 'contacted', 'pursuing', 'won', 'lost'] as const;
const stageLabels: Record<string, string> = { new: 'New', qualified: 'Qualified', contacted: 'Contacted', pursuing: 'Pursuing', won: 'Won', lost: 'Lost' };

/* Luscher stage colors: yellow(new) > blue(qualified) > omni(contacted) > violet(pursuing) > green(won) > red(lost) */
const stageBorderColors: Record<string, string> = {
  new: '#FFD700',
  qualified: '#3399FF',
  contacted: '#66BBFF',
  pursuing: '#AA44FF',
  won: '#00CC88',
  lost: '#FF3366',
};

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 80 ? 'score-high' : score >= 60 ? 'score-mid' : 'score-low';
  return <span className={`score-badge score-badge-sm ${cls}`}>{score}</span>;
}

export default function LeadPipeline() {
  const [fitFilter, setFitFilter] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [leads, setLeads] = useState(mockLeads);

  useEffect(() => {
    api.get<any[]>('/leads')
      .then((data) => {
        const mapped = data.map((l: any) => ({
          id: l.id,
          company_id: l.company_id || '',
          company_name: l.company_name || 'OmniTrust',
          lead_type: l.lead_type || 'technology_signal',
          solution_fit: l.solution_fit || 'dlm',
          title: l.title || '',
          description: l.description || '',
          source_url: l.source_url || '',
          source_name: l.source_name || '',
          score: l.score ?? 50,
          score_breakdown: l.score_breakdown || { regulatory_fit: 50, solution_match: 50, deal_size: 50, timeline_urgency: 50, competitive_advantage: 50, relationship_strength: 50 },
          status: l.status || 'new',
          deal_size_estimate: l.deal_size_estimate || '',
          incumbent_competitor_id: l.incumbent_competitor_id || null,
          deadline: l.deadline || null,
          region: l.region || 'north_america',
          detected_at: l.detected_at || new Date().toISOString(),
          qualified_at: l.qualified_at || null,
          notes: l.notes || '',
        }));
        if (mapped.length > 0) setLeads(mapped);
      })
      .catch(() => {});
  }, []);

  const filtered = leads.filter((l) => {
    if (fitFilter !== 'all' && l.solution_fit !== fitFilter) return false;
    if (regionFilter !== 'all' && l.region !== regionFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Lead Pipeline</h1>
          <p className="typo-caption mt-1">Kanban view of active leads by stage</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5" style={{ color: '#64748B' }} />
          <select value={fitFilter} onChange={(e) => setFitFilter(e.target.value)} className="filter-select">
            <option value="all">All Solutions</option>
            <option value="dlm">DLM</option>
            <option value="ilm">ILM</option>
            <option value="both">Both</option>
          </select>
          <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="filter-select">
            <option value="all">All Regions</option>
            <option value="north_america">North America</option>
            <option value="emea">EMEA</option>
            <option value="apac">APAC</option>
            <option value="latam">LATAM</option>
          </select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 180px)' }}>
        {stages.map((stage) => {
          const stageLeads = filtered.filter((l) => l.status === stage);
          return (
            <div key={stage} className="flex-shrink-0 w-72">
              {/* Column header */}
              <div
                className="rounded-t-lg p-3"
                style={{
                  background: '#0F1520',
                  borderTop: `3px solid ${stageBorderColors[stage]}`,
                  borderLeft: '1px solid #182030',
                  borderRight: '1px solid #182030',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.95rem] font-semibold uppercase tracking-[0.08em]" style={{ color: stageBorderColors[stage] }}>
                    {stageLabels[stage]}
                  </span>
                  <span
                    className="text-[1rem] font-mono px-1.5 py-0.5 rounded"
                    style={{ background: '#080C14', color: '#94A3B8' }}
                  >
                    {stageLeads.length}
                  </span>
                </div>
              </div>
              {/* Cards */}
              <div className="space-y-2 mt-2">
                {stageLeads.map((lead) => (
                  <Link
                    key={lead.id}
                    to={`/leads/${lead.id}`}
                    className="block card p-3"
                    style={{ borderLeft: `3px solid ${stageBorderColors[stage]}` }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[1rem] font-semibold" style={{ color: '#E2E8F0' }}>{lead.company_name}</span>
                      <ScoreBadge score={lead.score} />
                    </div>
                    <p className="text-[1.1rem] mb-2 line-clamp-2" style={{ color: '#94A3B8' }}>{lead.title}</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <StatusBadge status={lead.solution_fit} variant="solution" />
                      <StatusBadge status={lead.region} variant="region" />
                      <StatusBadge status={lead.lead_type} variant="signal" />
                    </div>
                    {lead.deadline && (
                      <div className="flex items-center gap-1 mt-2">
                        <Clock className="w-3 h-3" style={{ color: '#FFAA33' }} />
                        <span className="text-[1rem] font-medium" style={{ color: '#FFAA33' }}>
                          Due {new Date(lead.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </Link>
                ))}
                {stageLeads.length === 0 && (
                  <div className="text-center py-8 text-[1.1rem]" style={{ color: '#283848' }}>No leads</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
