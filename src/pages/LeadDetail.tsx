import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Clock, Building2, Swords } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { leads, battlecards, companies } from '../lib/mockData';

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '6px',
  fontSize: '14px',
};

export default function LeadDetail() {
  const { id } = useParams();
  const lead = leads.find((l) => l.id === id) || leads[0];
  const incumbent = lead.incumbent_competitor_id ? companies.find((c) => c.id === lead.incumbent_competitor_id) : null;
  const battlecard = incumbent ? battlecards.find((b) => b.competitor_id === incumbent.id) : null;

  const radarData = Object.entries(lead.score_breakdown).map(([key, value]) => ({
    dimension: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    score: value,
    fullMark: 100,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/leads" className="transition-colors" style={{ color: '#64748B' }}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="typo-h1">{lead.company_name}</h1>
          <p className="typo-caption mt-0.5">{lead.title}</p>
        </div>
      </div>

      {/* Status bar */}
      <div className="card p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={lead.status} />
          <StatusBadge status={lead.solution_fit} variant="solution" />
          <StatusBadge status={lead.region} variant="region" />
          <StatusBadge status={lead.lead_type} variant="signal" />
          <div className="ml-auto flex items-center gap-4 text-[0.95rem]" style={{ color: '#94A3B8' }}>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />Detected: {new Date(lead.detected_at).toLocaleDateString()}
            </span>
            {lead.deadline && (
              <span className="flex items-center gap-1" style={{ color: '#FFAA33' }}>
                <Clock className="w-3 h-3" />Deadline: {new Date(lead.deadline).toLocaleDateString()}
              </span>
            )}
            <span>Deal Size: <strong style={{ color: '#F1F5F9' }}>{lead.deal_size_estimate}</strong></span>
            <span>Score: <strong style={{ color: '#33FFAA' }}>{lead.score}</strong></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Description & Pitch */}
        <div className="col-span-2 space-y-4">
          <div className="card p-5" style={{ borderLeft: '4px solid #3399FF' }}>
            <h3 className="typo-h3 mb-2">Opportunity Description</h3>
            <p className="text-[1rem] leading-relaxed" style={{ color: '#94A3B8' }}>{lead.description}</p>
            {lead.source_url && (
              <a
                href={lead.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[1.1rem] mt-3 font-medium transition-colors"
                style={{ color: '#3399FF' }}
              >
                <ExternalLink className="w-3 h-3" />{lead.source_name}
              </a>
            )}
          </div>

          <div className="card p-5" style={{ borderLeft: '4px solid #00CC88' }}>
            <h3 className="typo-h3 mb-3">Matched OmniTrust Products</h3>
            <div className="grid grid-cols-2 gap-2">
              {(lead.solution_fit === 'dlm' || lead.solution_fit === 'both') && (
                <>
                  <div className="rounded-lg p-3" style={{ background: 'rgba(27, 79, 114, 0.06)', border: '1px solid rgba(46, 134, 193, 0.2)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#66BBFF' }}>DLM Trust</span>
                    <p className="text-[1rem] mt-0.5" style={{ color: '#64748B' }}>Hardware root of trust, secure provisioning</p>
                  </div>
                  <div className="rounded-lg p-3" style={{ background: 'rgba(27, 79, 114, 0.06)', border: '1px solid rgba(46, 134, 193, 0.2)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#66BBFF' }}>DLM Update</span>
                    <p className="text-[1rem] mt-0.5" style={{ color: '#64748B' }}>Authenticated OTA, firmware signing</p>
                  </div>
                </>
              )}
              {(lead.solution_fit === 'ilm' || lead.solution_fit === 'both') && (
                <>
                  <div className="rounded-lg p-3" style={{ background: 'rgba(142, 68, 173, 0.06)', border: '1px solid rgba(142, 68, 173, 0.2)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#CC88FF' }}>ILM Certificates</span>
                    <p className="text-[1rem] mt-0.5" style={{ color: '#64748B' }}>Certificate lifecycle, PKI, CLM</p>
                  </div>
                  <div className="rounded-lg p-3" style={{ background: 'rgba(142, 68, 173, 0.06)', border: '1px solid rgba(142, 68, 173, 0.2)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#CC88FF' }}>ILM Keys</span>
                    <p className="text-[1rem] mt-0.5" style={{ color: '#64748B' }}>Key management, HSM/KMS, rotation</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Competitive Context */}
          {incumbent && (
            <div className="card p-5" style={{ borderLeft: '4px solid #FF3366' }}>
              <h3 className="typo-h3 mb-3">Competitive Context</h3>
              <div className="flex items-center gap-3 mb-3">
                <Building2 className="w-4 h-4" style={{ color: '#FF3366' }} />
                <span className="text-[1rem]" style={{ color: '#E2E8F0' }}>
                  Incumbent: <strong style={{ color: '#FF5577' }}>{incumbent.name}</strong>
                </span>
                {battlecard && (
                  <Link to="/battlecards" className="flex items-center gap-1 text-[1.1rem] font-medium ml-auto" style={{ color: '#3399FF' }}>
                    <Swords className="w-3 h-3" />View Battlecard
                  </Link>
                )}
              </div>
              {battlecard && (
                <div className="space-y-2">
                  <div className="rounded-lg p-3" style={{ background: 'rgba(192, 57, 43, 0.05)', border: '1px solid rgba(192, 57, 43, 0.15)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#FF5577' }}>Where They Win</span>
                    <p className="text-[1rem] mt-0.5 line-clamp-2" style={{ color: '#94A3B8' }}>{battlecard.where_they_win}</p>
                  </div>
                  <div className="rounded-lg p-3" style={{ background: 'rgba(39, 174, 96, 0.05)', border: '1px solid rgba(39, 174, 96, 0.15)' }}>
                    <span className="text-[1.1rem] font-bold" style={{ color: '#33FFAA' }}>How to Beat Them</span>
                    <p className="text-[1rem] mt-0.5 line-clamp-3" style={{ color: '#94A3B8' }}>{battlecard.how_to_beat}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {lead.notes && (
            <div className="card p-5">
              <h3 className="typo-h3 mb-2">Notes</h3>
              <p className="text-[1rem]" style={{ color: '#94A3B8' }}>{lead.notes}</p>
            </div>
          )}
        </div>

        {/* Scoring Radar */}
        <div>
          <div className="card p-5">
            <h3 className="typo-h3 mb-3">Scoring Breakdown</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#182030" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Radar name="Score" dataKey="score" stroke="#3399FF" fill="#3399FF" fillOpacity={0.2} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-3">
              {Object.entries(lead.score_breakdown).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-[1rem] w-36 truncate" style={{ color: '#64748B' }}>{key.replace(/_/g, ' ')}</span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: '#080C14' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${val}%`,
                        background: val >= 80 ? '#00CC88' : val >= 60 ? '#3399FF' : val >= 40 ? '#FFAA33' : '#FF3366',
                      }}
                    />
                  </div>
                  <span className="text-[1rem] font-mono w-6 text-right" style={{ color: '#94A3B8' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
