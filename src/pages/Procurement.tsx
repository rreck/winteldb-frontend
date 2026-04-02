import { Clock, Globe, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { procurementSources, leads } from '../lib/mockData';

export default function Procurement() {
  const tenderLeads = leads.filter((l) => ['rfp', 'rfi', 'tender'].includes(l.lead_type) && l.deadline);
  const sortedTenders = [...tenderLeads].sort((a, b) => {
    if (!a.deadline || !b.deadline) return 0;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  function daysUntil(dateStr: string): number {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="typo-h1">Procurement Tracker</h1>
        <p className="typo-caption mt-1">RFP/Tender tracking and procurement portal status</p>
      </div>

      {/* Portal Status Cards */}
      <div className="grid grid-cols-5 gap-3">
        {procurementSources.map((portal) => {
          const StatusIcon = portal.last_status === 'success' ? CheckCircle : portal.last_status === 'failed' ? XCircle : AlertTriangle;
          const statusColor = portal.last_status === 'success' ? '#00CC88' : portal.last_status === 'failed' ? '#FF3366' : '#FFAA33';
          const borderColor = portal.last_status === 'success' ? '#00CC88' : portal.last_status === 'failed' ? '#FF3366' : '#FFAA33';
          return (
            <div
              key={portal.id}
              className="card p-3.5"
              style={{ borderTop: `3px solid ${borderColor}` }}
            >
              <div className="flex items-center justify-between mb-2">
                <Globe className="w-3.5 h-3.5" style={{ color: '#64748B' }} />
                <StatusIcon className="w-3.5 h-3.5" style={{ color: statusColor }} />
              </div>
              <h4 className="text-[1rem] font-semibold mb-2" style={{ color: '#E2E8F0' }}>{portal.portal_name}</h4>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[1.1rem]">
                  <span style={{ color: '#64748B' }}>Region</span>
                  <StatusBadge status={portal.region} variant="region" />
                </div>
                <div className="flex justify-between text-[1.1rem]">
                  <span style={{ color: '#64748B' }}>Frequency</span>
                  <span style={{ color: '#94A3B8' }}>{portal.crawl_frequency}</span>
                </div>
                <div className="flex justify-between text-[1.1rem]">
                  <span style={{ color: '#64748B' }}>Leads Found</span>
                  <span className="font-bold" style={{ color: '#F1F5F9' }}>{portal.leads_found}</span>
                </div>
                <div className="flex justify-between text-[1.1rem]">
                  <span style={{ color: '#64748B' }}>Last Crawl</span>
                  <span className="font-mono" style={{ color: '#94A3B8' }}>
                    {portal.last_crawled_at ? new Date(portal.last_crawled_at).toLocaleDateString() : 'Never'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Tenders Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3" style={{ borderBottom: '1px solid #182030' }}>
          <h3 className="typo-h3">Active Tenders & RFPs</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Opportunity</th>
              <th className="table-header">Company</th>
              <th className="table-header">Type</th>
              <th className="table-header">Region</th>
              <th className="table-header">Solution</th>
              <th className="table-header">Deadline</th>
              <th className="table-header">Countdown</th>
              <th className="table-header">Score</th>
              <th className="table-header">Status</th>
            </tr>
          </thead>
          <tbody>
            {sortedTenders.map((lead) => {
              const days = lead.deadline ? daysUntil(lead.deadline) : null;
              return (
                <tr key={lead.id} className="table-row">
                  <td className="table-cell">
                    <span className="text-[1rem] font-medium" style={{ color: '#E2E8F0' }}>{lead.title}</span>
                  </td>
                  <td className="table-cell">{lead.company_name}</td>
                  <td className="table-cell"><StatusBadge status={lead.lead_type} variant="signal" /></td>
                  <td className="table-cell"><StatusBadge status={lead.region} variant="region" /></td>
                  <td className="table-cell"><StatusBadge status={lead.solution_fit} variant="solution" /></td>
                  <td className="table-cell">
                    <span className="font-mono" style={{ color: '#94A3B8' }}>
                      {lead.deadline ? new Date(lead.deadline).toLocaleDateString() : '--'}
                    </span>
                  </td>
                  <td className="table-cell">
                    {days !== null && (
                      <div className="flex items-center gap-1 font-bold text-[0.95rem]" style={{
                        color: days <= 14 ? '#FF3366' : days <= 30 ? '#FFAA33' : '#94A3B8'
                      }}>
                        <Clock className="w-3 h-3" />
                        {days}d
                      </div>
                    )}
                  </td>
                  <td className="table-cell">
                    <span className={`score-badge score-badge-sm ${lead.score >= 80 ? 'score-high' : lead.score >= 60 ? 'score-mid' : 'score-low'}`}>
                      {lead.score}
                    </span>
                  </td>
                  <td className="table-cell"><StatusBadge status={lead.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Matched Leads */}
      <div className="card p-5">
        <h3 className="typo-h3 mb-3">Matched Leads from Procurement Sources</h3>
        <div className="grid grid-cols-3 gap-3">
          {tenderLeads.slice(0, 6).map((lead) => (
            <div
              key={lead.id}
              className="rounded-lg p-3"
              style={{ background: '#080C14', border: '1px solid #182030' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={lead.solution_fit} variant="solution" />
                <span className="text-[1rem]" style={{ color: '#64748B' }}>{lead.source_name}</span>
              </div>
              <p className="text-[1.1rem] font-semibold" style={{ color: '#E2E8F0' }}>{lead.company_name}</p>
              <p className="text-[1rem] mt-0.5 line-clamp-2" style={{ color: '#64748B' }}>{lead.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
