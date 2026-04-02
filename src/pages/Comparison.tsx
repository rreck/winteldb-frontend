import { useState } from 'react';
import { GitCompare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { companies, capabilityScores, capabilities } from '../lib/mockData';

const tooltipStyle = {
  backgroundColor: '#0F1520',
  border: '1px solid #283848',
  borderRadius: '6px',
  fontSize: '14px',
};

export default function Comparison() {
  const competitors = companies.filter((c) => c.is_competitor);
  const [competitorId, setCompetitorId] = useState(competitors[0]?.id || '');

  const omniScores = capabilityScores.find((c) => c.company_id === 'omnitrust');
  const compScores = capabilityScores.find((c) => c.company_id === competitorId);
  const competitor = companies.find((c) => c.id === competitorId);

  const chartData = capabilities.map((cap) => ({
    capability: cap.length > 22 ? cap.substring(0, 20) + '..' : cap,
    OmniTrust: omniScores?.scores[cap] || 0,
    [competitor?.name || 'Competitor']: compScores?.scores[cap] || 0,
  }));

  const products = [
    { omnitrust: 'DLM Trust', capability: 'Secure Boot / Device Identity', competitor: '' },
    { omnitrust: 'DLM Update', capability: 'OTA / Firmware Update', competitor: '' },
    { omnitrust: 'DLM Flex', capability: 'Runtime Protection', competitor: '' },
    { omnitrust: 'DLM Cumulus', capability: 'Fleet / Trust Analytics', competitor: '' },
    { omnitrust: 'ISS-SCMS', capability: 'V2X / SCMS', competitor: '' },
    { omnitrust: 'ILM Certificates', capability: 'Certificate Lifecycle (CLM)', competitor: '' },
    { omnitrust: 'ILM Keys', capability: 'Key Management (HSM/KMS)', competitor: '' },
    { omnitrust: 'ILM Secrets', capability: 'Secrets Management', competitor: '' },
    { omnitrust: 'ILM Signatures', capability: 'Code/Firmware Signing', competitor: '' },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="section-header">
        <div>
          <h1 className="typo-h1">Head-to-Head Comparison</h1>
          <p className="typo-caption mt-1">OmniTrust vs competitor capability comparison</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="flex items-center gap-2">
          <span className="text-[1rem] font-bold" style={{ color: '#3399FF' }}>OmniTrust</span>
          <GitCompare className="w-4 h-4" style={{ color: '#64748B' }} />
        </div>
        <select
          value={competitorId}
          onChange={(e) => setCompetitorId(e.target.value)}
          className="filter-select flex-1 max-w-xs"
        >
          {competitors.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Dual Bar Chart */}
      <div className="card p-5">
        <h3 className="typo-h3 mb-4">Capability Scores</h3>
        <ResponsiveContainer width="100%" height={450}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#182030" />
            <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={10} />
            <YAxis type="category" dataKey="capability" stroke="#64748B" fontSize={9} width={160} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '14px' }} />
            <Bar dataKey="OmniTrust" fill="#3399FF" radius={[0, 2, 2, 0]} barSize={12} />
            <Bar dataKey={competitor?.name || 'Competitor'} fill="#FF3366" radius={[0, 2, 2, 0]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Product Mapping */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3" style={{ borderBottom: '1px solid #182030' }}>
          <h3 className="typo-h3">Product Mapping</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header" style={{ color: '#3399FF' }}>OmniTrust Product</th>
              <th className="table-header">Capability Area</th>
              <th className="table-header" style={{ color: '#FF3366' }}>{competitor?.name} Equivalent</th>
              <th className="table-header text-center" style={{ color: '#3399FF' }}>Our Score</th>
              <th className="table-header text-center" style={{ color: '#FF3366' }}>Their Score</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => {
              const ourScore = omniScores?.scores[p.capability] || 0;
              const theirScore = compScores?.scores[p.capability] || 0;
              const weWin = ourScore >= theirScore;
              return (
                <tr key={i} className="table-row">
                  <td className="table-cell font-semibold" style={{ color: '#66BBFF' }}>{p.omnitrust}</td>
                  <td className="table-cell" style={{ color: '#94A3B8' }}>{p.capability}</td>
                  <td className="table-cell italic" style={{ color: '#64748B' }}>
                    {theirScore > 30 ? 'Partial coverage' : 'No equivalent'}
                  </td>
                  <td className="table-cell text-center">
                    <span className="font-bold" style={{ color: weWin ? '#33FFAA' : '#3399FF' }}>{ourScore}</span>
                  </td>
                  <td className="table-cell text-center">
                    <span className="font-bold" style={{ color: !weWin ? '#FF5577' : '#64748B' }}>{theirScore}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Standards Coverage */}
      <div className="card p-5">
        <h3 className="typo-h3 mb-3">Standards & Compliance Coverage</h3>
        <div className="grid grid-cols-4 gap-2">
          {['FIPS 140-3', 'ISO 21434', 'UNECE R155', 'IEC 62443', 'EU CRA', 'NIS2', 'eIDAS2', 'FDA 524B'].map((std) => (
            <div
              key={std}
              className="flex items-center justify-between rounded p-2.5"
              style={{ background: '#080C14', border: '1px solid #182030' }}
            >
              <span className="text-[1.1rem]" style={{ color: '#94A3B8' }}>{std}</span>
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#00CC88' }} title="OmniTrust" />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#283848' }} title={competitor?.name} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
